import { projects } from './data.js';

const node=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el;};
const present=value=>typeof value==='string'&&value.trim().length>0;
const publicURL=value=>{if(!present(value))return null;try{const url=new URL(value,location.href);return /^https?:$/.test(url.protocol)&&!url.username&&!url.password?url.href:null;}catch{return null;}};

export class ProjectDialog {
  constructor(items=projects){
    this.projects=new Map(items.map(project=>[project.id,project]));this.controls=new AbortController();this.frame=0;this.closeTimer=0;
    this.dialog=node('dialog','project-dialog');this.dialog.id='project-detail-modal';this.dialog.setAttribute('aria-labelledby','project-detail-title');
    const header=node('header','project-dialog__header');this.title=node('h2','project-dialog__title');this.title.id='project-detail-title';this.title.tabIndex=-1;
    this.closeButton=node('button','project-dialog__close','×');this.closeButton.type='button';this.closeButton.setAttribute('aria-label','Đóng chi tiết dự án');
    header.append(this.title,this.closeButton);this.content=node('div','project-dialog__scroll');this.dialog.append(header,this.content);document.body.append(this.dialog);
    const signal=this.controls.signal;
    this.closeButton.addEventListener('click',()=>this.close(),{signal});
    this.dialog.addEventListener('cancel',e=>{e.preventDefault();this.close();},{signal});
    const outside=e=>{const r=this.dialog.getBoundingClientRect();return e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom;};
    this.dialog.addEventListener('pointerdown',e=>{this.outsideStart=e.target===this.dialog&&outside(e);},{signal});
    this.dialog.addEventListener('click',e=>{if(this.outsideStart&&e.target===this.dialog&&outside(e))this.close();this.outsideStart=false;},{signal});
    this.dialog.addEventListener('keydown',e=>this.keyboard(e),{signal});
    document.addEventListener('click',e=>{
      const card=e.target.closest('.project-card[data-project-id]');if(!card||e.defaultPrevented||e.button!==0)return;
      if(window.getSelection()?.toString())return;
      e.preventDefault();this.open(card.dataset.projectId,e.target.closest('button,a')||card.querySelector('.project-card__name'));
    },{signal});
    window.addEventListener('pagehide',e=>{if(!e.persisted)this.dispose();},{once:true});
  }
  open(id,trigger=document.activeElement){
    const project=this.projects.get(id);if(!project)return;
    if(this.dialog.open)this.finishClose(false);
    this.project=project;this.trigger=trigger;this.title.textContent=project.title;this.content.replaceChildren();this.dialog.classList.remove('is-closing');
    this.render(project);this.saved={x:scrollX,y:scrollY,bodyStyle:document.body.getAttribute('style'),scrollBehavior:document.documentElement.style.scrollBehavior};
    const gap=innerWidth-document.documentElement.clientWidth,padding=parseFloat(getComputedStyle(document.body).paddingRight)||0;
    Object.assign(document.body.style,{position:'fixed',top:-this.saved.y+'px',left:-this.saved.x+'px',width:'100%',paddingRight:padding+gap+'px'});
    this.dialog.showModal();this.content.scrollTop=0;this.title.focus({preventScroll:true});
  }
  render(project){
    if(present(project.subtitle))this.content.append(node('p','project-dialog__subtitle',project.subtitle));
    const tags=node('div','project-dialog__tags');
    for(const label of [project.category,...(project.technologies||[])].filter(present))tags.append(node('span','',label));
    if(tags.children.length)this.content.append(tags);
    this.images=(project.gallery||[]).filter(image=>image?.public===true&&present(image.src)&&publicURL(image.src));this.index=0;
    if(this.images.length)this.gallery();
    const facts=node('dl','project-dialog__facts');
    for(const[label,value]of [['Lĩnh vực',project.industry||project.category],['Vai trò',project.role],['Phạm vi',project.scope],['Thời gian',project.timeline],['Trạng thái',project.status]]){
      if(!present(value))continue;const group=node('div');group.append(node('dt','',label),node('dd','',value));facts.append(group);
    }
    if(facts.children.length)this.content.append(facts);
    const titles=project.sectionTitles||{};
    for(const[key,label,value]of [['overview','Tổng quan dự án',project.overview||project.shortDescription],['objectives','Bài toán & mục tiêu',project.objectives],['features','Tính năng nổi bật',project.features],['responsibilities','Vai trò & đóng góp',project.responsibilities]]){
      const section=this.section(titles[key]||label,value);
      if(key==='features'&&section&&present(project.featuresNote))section.append(node('p','project-dialog__note',project.featuresNote));
    }
    this.section('Technology Stack',project.technologyStack);
    if(project.architecture&&typeof project.architecture==='object'&&!Array.isArray(project.architecture))this.architecture(project.architecture,titles.architecture||'Công nghệ & kiến trúc');
    else this.section(titles.architecture||'Công nghệ & kiến trúc',project.architecture);
    this.section(titles.achievements||'Kết quả',project.achievements);
    const links=node('div','project-dialog__links');
    for(const link of project.links||[]){
      const href=link?.public===true&&publicURL(link.url);if(!href||!present(link.label))continue;
      const anchor=node('a','',link.label+' ↗');anchor.href=href;anchor.target='_blank';anchor.rel='noopener noreferrer';links.append(anchor);
    }
    if(links.children.length){const section=node('section','project-dialog__section');section.append(node('h3','','Liên kết công khai'),links);this.content.append(section);}
  }
  section(label,value){
    const valid=entry=>present(entry)||(entry&&typeof entry==='object'&&(present(entry.title)||present(entry.description)));
    const entries=Array.isArray(value)?value.filter(valid):present(value)?[value]:[];if(!entries.length)return;
    const section=node('section','project-dialog__section');section.append(node('h3','',label));
    if(Array.isArray(value)){
      const list=node('ul',entries.some(entry=>typeof entry==='object')?'project-dialog__details-list':'');
      for(const entry of entries){const item=node('li');if(present(entry))item.textContent=entry;else{if(present(entry.title))item.append(node('h4','',entry.title));if(present(entry.description))item.append(node('p','',entry.description));}list.append(item);}
      section.append(list);
    }else section.append(node('p','',value));this.content.append(section);return section;
  }
  architecture(value,label){
    const layers=(value.layers||[]).filter(present),modules=(value.modules||[]).filter(present),infrastructure=(value.infrastructure||[]).filter(present);
    if(!layers.length&&!modules.length&&!infrastructure.length)return;
    const section=node('section','project-dialog__section'),heading=node('h3','',label);heading.id='project-architecture-title';section.append(heading);
    const figure=node('figure','project-architecture');figure.setAttribute('aria-labelledby',heading.id);
    const flow=node('ol','project-architecture__flow');
    for(const layer of layers)flow.append(node('li','',layer));
    if(modules.length){const item=node('li');item.append(node('strong','','Business Modules'));const list=node('ul');for(const label of modules)list.append(node('li','',label));item.append(list);flow.append(item);}
    if(flow.children.length){flow.style.setProperty('--architecture-columns',flow.children.length);figure.append(flow);}
    if(infrastructure.length){const footer=node('div','project-architecture__infrastructure');footer.append(node('strong','','Infrastructure'));for(const label of infrastructure)footer.append(node('span','',label));figure.append(footer);}
    section.append(figure);this.content.append(section);
  }
  gallery(){
    const figure=node('figure','project-gallery');this.stage=node('div','project-gallery__stage');this.image=node('img');this.image.decoding='async';this.image.draggable=false;
    this.loading=node('p','project-gallery__status','Đang tải ảnh…');this.loading.setAttribute('role','status');
    this.retry=node('button','project-gallery__retry','Thử tải lại ảnh');this.retry.type='button';this.retry.hidden=true;this.retry.addEventListener('click',()=>this.showImage(this.index));
    this.stage.append(this.image,this.loading,this.retry);figure.append(this.stage);
    const controls=node('div','project-gallery__controls');controls.hidden=this.images.length<2;
    this.prev=node('button','','←');this.prev.type='button';this.prev.setAttribute('aria-label','Ảnh dự án trước');this.prev.addEventListener('click',()=>this.showImage(this.index-1));
    this.next=node('button','','→');this.next.type='button';this.next.setAttribute('aria-label','Ảnh dự án tiếp theo');this.next.addEventListener('click',()=>this.showImage(this.index+1));
    this.dots=node('div','project-gallery__dots');this.dots.setAttribute('aria-label','Chọn ảnh dự án');
    this.images.forEach((_,index)=>{const dot=node('button');dot.type='button';dot.setAttribute('aria-label',`Xem ảnh ${index+1}`);dot.addEventListener('click',()=>this.showImage(index));this.dots.append(dot);});
    this.counter=node('span','project-gallery__counter');this.counter.setAttribute('aria-live','polite');
    controls.append(this.prev,this.dots,this.counter,this.next);figure.append(controls);this.content.append(figure);
    let start=null;
    this.stage.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')start={x:e.clientX,y:e.clientY,id:e.pointerId};});
    this.stage.addEventListener('pointerup',e=>{if(!start||start.id!==e.pointerId)return;const dx=e.clientX-start.x,dy=e.clientY-start.y;start=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.4&&this.images.length>1)this.showImage(this.index+(dx<0?1:-1));});
    this.stage.addEventListener('pointercancel',()=>{start=null;});this.showImage(0);
  }
  async showImage(index){
    const ticket=++this.frame;this.index=(index+this.images.length)%this.images.length;const image=this.images[this.index];
    this.image.alt=image.alt||this.project.title;this.image.classList.remove('is-loaded');this.image.hidden=false;this.loading.hidden=false;this.loading.textContent='Đang tải ảnh…';this.retry.hidden=true;
    this.counter.textContent=`${this.index+1} / ${this.images.length}`;
    [...this.dots.children].forEach((dot,i)=>{dot.classList.toggle('active',i===this.index);dot.setAttribute('aria-current',i===this.index?'true':'false');});
    this.image.src=image.src;
    try{await this.image.decode();if(ticket!==this.frame)return;this.image.classList.add('is-loaded');this.loading.hidden=true;}
    catch{if(ticket!==this.frame)return;this.image.hidden=true;this.loading.textContent='Ảnh chưa tải được.';this.retry.hidden=false;}
  }
  keyboard(e){
    if(e.key==='Tab'){
      const list=[...this.dialog.querySelectorAll('button:not(:disabled),a[href]')].filter(el=>el.getClientRects().length&&!el.hidden);
      const first=list[0],last=list.at(-1),active=document.activeElement;
      if(e.shiftKey&&(active===first||active===this.title)){e.preventDefault();last?.focus();}
      else if(!e.shiftKey&&active===last){e.preventDefault();first?.focus();}
    }
    if(this.images?.length>1&&!e.target.matches('input,textarea,[contenteditable]')&&['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){
      e.preventDefault();this.showImage(e.key==='Home'?0:e.key==='End'?this.images.length-1:this.index+(e.key==='ArrowLeft'?-1:1));
    }
  }
  close(){
    if(!this.dialog.open||this.dialog.classList.contains('is-closing'))return;
    this.dialog.classList.add('is-closing');this.closeTimer=setTimeout(()=>this.finishClose(),matchMedia('(prefers-reduced-motion: reduce)').matches?0:180);
  }
  finishClose(restoreFocus=true){
    clearTimeout(this.closeTimer);this.frame++;this.dialog.close();this.dialog.classList.remove('is-closing');
    if(this.saved){
      const saved=this.saved;this.saved=null;
      if(saved.bodyStyle===null)document.body.removeAttribute('style');else document.body.setAttribute('style',saved.bodyStyle);
      document.documentElement.style.scrollBehavior='auto';window.scrollTo(saved.x,saved.y);
      if(restoreFocus){const fallback=[...document.querySelectorAll('.project-card')].find(card=>card.dataset.projectId===this.project?.id)?.querySelector('.project-card__name');(this.trigger?.isConnected?this.trigger:fallback)?.focus({preventScroll:true});}
      document.documentElement.style.scrollBehavior=saved.scrollBehavior;
    }
  }
  dispose(){this.finishClose(false);this.controls.abort();this.dialog.remove();}
}
if(document.querySelector('.project-card[data-project-id]'))new ProjectDialog();
