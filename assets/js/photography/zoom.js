// Lightweight image-only zoom/pan. It never changes page zoom or page scroll.
export function clampPan(value, imageSize, viewportSize, scale) {
  const edge=Math.max(0,(imageSize*scale-viewportSize)/2);
  return Math.max(-edge,Math.min(edge,value));
}
export class ImageZoom {
  constructor(stage,image,{plus,minus,reset,onSwipe=()=>{},onZoom=()=>{}}) {
    this.stage=stage;this.image=image;this.plus=plus;this.minus=minus;this.resetButton=reset;
    this.onSwipe=onSwipe;this.onZoom=onZoom;this.scale=1;this.x=0;this.y=0;this.ready=false;
    this.pointers=new Map();this.gesture=null;this.frame=0;this.suppressUntil=0;this.lastTap=null;this.startedOnImage=false;
    this.controls=new AbortController();const options={signal:this.controls.signal};
    plus.addEventListener('click',()=>this.step(1),options);minus.addEventListener('click',()=>this.step(-1),options);reset.addEventListener('click',()=>this.reset(),options);
    stage.addEventListener('wheel',e=>{if(!this.ready)return;e.preventDefault();const p=this.point(e);this.setScale(this.scale*Math.exp(-e.deltaY*.0015),p.x,p.y);},{...options,passive:false});
    stage.addEventListener('dblclick',e=>{if(!this.ready||!(e.target===image||this.startedOnImage))return;e.preventDefault();const p=this.point(e);this.setScale(this.scale>1?1:2,p.x,p.y);this.suppressUntil=performance.now()+400;},options);
    stage.addEventListener('pointerdown',e=>this.down(e),options);
    stage.addEventListener('pointermove',e=>this.move(e),options);
    stage.addEventListener('pointerup',e=>this.up(e),options);
    stage.addEventListener('pointercancel',e=>{this.pointers.delete(e.pointerId);this.gesture=null;this.suppressUntil=performance.now()+400;this.paint();},options);
    this.resize=new ResizeObserver(()=>{this.bound();this.paint();});this.resize.observe(stage);
    this.paint();
  }
  point(e){const b=this.stage.getBoundingClientRect();return{x:e.clientX-b.left-b.width/2,y:e.clientY-b.top-b.height/2};}
  bound(){this.x=clampPan(this.x,this.image.offsetWidth,this.stage.clientWidth,this.scale);this.y=clampPan(this.y,this.image.offsetHeight,this.stage.clientHeight,this.scale);}
  paint(){
    if(this.frame)return;
    this.frame=requestAnimationFrame(()=>{
      this.frame=0;this.bound();
      this.image.style.transform=`translate3d(${this.x}px,${this.y}px,0) scale(${this.scale})`;
      this.stage.classList.toggle('is-zoomed',this.scale>1.01);this.stage.classList.toggle('is-panning',this.scale>1.01&&this.pointers.size>0);
      this.stage.dataset.zoom=this.scale.toFixed(2);
      this.resetButton.textContent=`${Math.round(this.scale*100)}%`;
      this.resetButton.setAttribute('aria-label',`Mức phóng ${Math.round(this.scale*100)}%. Đặt lại ảnh.`);
      this.plus.disabled=!this.ready||this.scale>=4;this.minus.disabled=!this.ready||this.scale<=1;this.resetButton.disabled=!this.ready||this.scale<=1;
    });
  }
  setReady(ready){this.ready=ready;if(!ready)this.reset();this.paint();}
  reset(){this.scale=1;this.x=0;this.y=0;this.pointers.clear();this.gesture=null;this.lastTap=null;this.paint();}
  setScale(next,anchorX=0,anchorY=0){
    if(!this.ready)return;
    next=Math.max(1,Math.min(4,next));const ratio=next/this.scale;
    this.x=anchorX-(anchorX-this.x)*ratio;this.y=anchorY-(anchorY-this.y)*ratio;this.scale=next;
    if(next===1){this.x=0;this.y=0;}
    this.bound();this.paint();this.onZoom(next);
  }
  step(direction){const levels=[1,1.5,2,3,4];const value=direction>0?levels.find(s=>s>this.scale+.01):[...levels].reverse().find(s=>s<this.scale-.01);if(value)this.setScale(value);}
  down(e){
    if(!this.ready||(e.pointerType==='mouse'&&e.button!==0))return;
    const point=this.point(e);this.pointers.set(e.pointerId,point);this.startedOnImage=e.target===this.image;
    this.stage.setPointerCapture(e.pointerId);
    if(this.pointers.size===2){
      const[a,b]=[...this.pointers.values()];this.gesture={pinch:true,distance:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)),scale:this.scale,anchor:{x:(a.x+b.x)/2,y:(a.y+b.y)/2},x:this.x,y:this.y};this.suppressUntil=performance.now()+500;
    }else if(this.pointers.size===1)this.gesture={pinch:false,start:point,x:this.x,y:this.y,moved:false,at:performance.now()};
    this.paint();
  }
  move(e){
    if(!this.pointers.has(e.pointerId)||!this.gesture)return;
    const p=this.point(e);this.pointers.set(e.pointerId,p);
    if(this.pointers.size>=2&&this.gesture.pinch){
      const[a,b]=[...this.pointers.values()],g=this.gesture;
      const next=Math.max(1,Math.min(4,g.scale*Math.hypot(a.x-b.x,a.y-b.y)/g.distance)),ratio=next/g.scale;
      this.scale=next;this.x=(a.x+b.x)/2-(g.anchor.x-g.x)*ratio;this.y=(a.y+b.y)/2-(g.anchor.y-g.y)*ratio;
      this.bound();this.paint();this.onZoom(next);return;
    }
    if(this.gesture.pinch)return;
    const dx=p.x-this.gesture.start.x,dy=p.y-this.gesture.start.y;
    if(Math.hypot(dx,dy)>8)this.gesture.moved=true;
    if(this.scale>1.01){this.x=this.gesture.x+dx;this.y=this.gesture.y+dy;this.bound();this.paint();}
  }
  up(e){
    if(!this.pointers.has(e.pointerId))return;
    const p=this.point(e),g=this.gesture;this.pointers.delete(e.pointerId);
    if(g?.pinch){this.suppressUntil=performance.now()+450;if(this.pointers.size===1){const start=[...this.pointers.values()][0];this.gesture={pinch:false,start,x:this.x,y:this.y,moved:true,at:performance.now()};}else this.gesture=null;this.paint();return;}
    this.gesture=null;
    if(!g)return;
    const dx=p.x-g.start.x,dy=p.y-g.start.y;
    if(g.moved||this.startedOnImage)this.suppressUntil=performance.now()+400;
    if(this.scale<=1.01&&Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.4){this.lastTap=null;this.suppressUntil=performance.now()+500;this.onSwipe(dx<0?1:-1);}
    else if(e.pointerType==='touch'&&!g.moved&&this.startedOnImage){
      const now=performance.now();if(this.lastTap&&now-this.lastTap.at<320&&Math.hypot(p.x-this.lastTap.x,p.y-this.lastTap.y)<25){this.setScale(this.scale>1.01?1:2,p.x,p.y);this.lastTap=null;}else this.lastTap={...p,at:now};
    }
    this.paint();
  }
  allowBackdropClose(){return performance.now()>this.suppressUntil&&this.scale<=1.01&&!this.startedOnImage;}
  dispose(){this.controls.abort();this.resize.disconnect();cancelAnimationFrame(this.frame);}
}
