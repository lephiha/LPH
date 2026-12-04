import { ImageZoom } from './zoom.js';
export class PhotoLightbox {
  constructor(dialog,service){
    this.dialog=dialog;this.service=service;this.photos=[];this.index=0;this.sequence=0;this.trigger=null;this.lockedOverflow='';this.prefetchTimer=0;this.highResolution=false;
    this.image=dialog.querySelector('#lightbox-image');this.image.draggable=false;
    this.loading=dialog.querySelector('.lightbox-loading');this.retry=dialog.querySelector('.lightbox-retry');
    this.controls=new AbortController();const options={signal:this.controls.signal};
    const stage=dialog.querySelector('.lightbox-image-wrap');
    this.zoom=new ImageZoom(stage,this.image,{plus:dialog.querySelector('.zoom-in'),minus:dialog.querySelector('.zoom-out'),reset:dialog.querySelector('.zoom-reset'),onSwipe:delta=>this.move(delta),onZoom:scale=>{if(scale>1.5)this.upgrade();}});
    dialog.querySelector('.lightbox-close').addEventListener('click',()=>this.close(),options);
    dialog.querySelector('.lightbox-prev').addEventListener('click',()=>this.move(-1),options);
    dialog.querySelector('.lightbox-next').addEventListener('click',()=>this.move(1),options);
    this.retry.addEventListener('click',()=>this.show(this.index,true),options);
    dialog.addEventListener('close',()=>{
      this.sequence++;clearTimeout(this.prefetchTimer);this.zoom.setReady(false);document.documentElement.style.overflow=this.lockedOverflow;
      this.image.removeAttribute('src');this.image.classList.remove('is-loaded');
      if(this.trigger?.isConnected)this.trigger.focus({preventScroll:true});
      dialog.dispatchEvent(new CustomEvent('lph:lightbox-close'));
    },options);
    dialog.addEventListener('keydown',e=>{
      if(e.key==='Tab'){
        const items=[...dialog.querySelectorAll('button:not(:disabled),a[href],[tabindex="0"]')].filter(node=>!node.hidden&&node.getClientRects().length);
        if(items.length){e.preventDefault();const i=items.indexOf(document.activeElement);items[i<0?(e.shiftKey?items.length-1:0):(i+(e.shiftKey?-1:1)+items.length)%items.length].focus();}
      }
      if(e.key==='ArrowLeft'){e.preventDefault();this.move(-1);}
      if(e.key==='ArrowRight'){e.preventDefault();this.move(1);}
      if(e.key==='Home'){e.preventDefault();this.show(0);}
      if(e.key==='End'){e.preventDefault();this.show(this.photos.length-1);}
      if(e.key==='+'||e.key==='='){e.preventDefault();this.zoom.step(1);}
      if(e.key==='-'){e.preventDefault();this.zoom.step(-1);}
      if(e.key==='0'){e.preventDefault();this.zoom.reset();}
    },options);
    dialog.addEventListener('click',e=>{if(e.target===dialog||(e.target===stage&&this.zoom.allowBackdropClose()))this.close();},options);
  }
  get open(){return this.dialog.open;}
  openPhoto(photos,index,trigger){
    if(!photos.length)return;
    this.photos=photos;this.trigger=trigger;this.lockedOverflow=document.documentElement.style.overflow;
    this.dialog.showModal();document.documentElement.style.overflow='hidden';this.show(index);
    this.dialog.querySelector('.lightbox-close').focus({preventScroll:true});
  }
  move(delta){if(this.dialog.open)this.show((this.index+delta+this.photos.length)%this.photos.length);}
  async show(index,refresh=false){
    if(!this.dialog.open||!this.photos.length)return;
    this.index=Math.max(0,Math.min(index,this.photos.length-1));const photo=this.photos[this.index],ticket=++this.sequence;
    clearTimeout(this.prefetchTimer);this.highResolution=false;this.zoom.setReady(false);
    this.image.classList.remove('is-loaded');this.image.removeAttribute('src');this.image.alt=photo.name;
    this.loading.textContent='Đang tải ảnh…';this.loading.hidden=false;this.retry.hidden=true;
    this.dialog.querySelector('#lightbox-title').textContent=photo.name;this.dialog.querySelector('#lightbox-name').textContent=photo.name;
    this.dialog.querySelector('#lightbox-counter').textContent=`${this.index+1} / ${this.photos.length}`;
    this.dialog.querySelector('.lightbox-prev').disabled=this.photos.length<2;this.dialog.querySelector('.lightbox-next').disabled=this.photos.length<2;
    try{
      await this.loadImage(photo,2400,ticket,refresh);
      if(ticket!==this.sequence||!this.dialog.open)return;
      this.image.classList.add('is-loaded');this.loading.hidden=true;this.zoom.setReady(true);this.prefetch(ticket);
    }catch{
      if(ticket!==this.sequence||!this.dialog.open)return;
      this.loading.textContent='Ảnh chưa tải được.';this.loading.hidden=false;this.retry.hidden=false;
    }
  }
  async loadImage(photo,width,ticket,refresh){
    let lastError;
    for(const mode of [{refresh},{refresh:true},{original:true}]){
      try{
        const url=await this.service.image(photo,width,mode);if(ticket!==this.sequence||!this.dialog.open)return;
        this.image.src=url;await this.image.decode();return;
      }catch(error){lastError=error;if(['permission','not-found','cancelled'].includes(error.code))break;}
    }
    throw lastError;
  }
  async upgrade(){
    if(this.highResolution||!this.image.classList.contains('is-loaded'))return;
    this.highResolution=true;const ticket=this.sequence,photo=this.photos[this.index];
    try{const image=new Image();image.src=await this.service.image(photo,4096);await image.decode();if(ticket===this.sequence&&this.dialog.open){this.image.src=image.src;this.zoom.bound();this.zoom.paint();}}catch{}
  }
  prefetch(ticket){
    if(this.photos.length<2||navigator.connection?.saveData)return;
    this.prefetchTimer=setTimeout(async()=>{if(ticket!==this.sequence||!this.dialog.open)return;try{const image=new Image();image.src=await this.service.image(this.photos[(this.index+1)%this.photos.length],2400);await image.decode();}catch{}},250);
  }
  close(){if(this.dialog.open)this.dialog.close();}
  dispose(){this.close();clearTimeout(this.prefetchTimer);this.zoom.dispose();this.controls.abort();}
}
