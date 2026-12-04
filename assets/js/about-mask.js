import { SPIDER_PORTRAIT_SRC } from './about-portrait-config.js';

const frame = document.querySelector('.about-portrait-reveal');
if (frame && SPIDER_PORTRAIT_SRC) setup(frame);

async function setup(frame) {
  if (!CSS.supports('mask-image', 'radial-gradient(black, transparent)') && !CSS.supports('-webkit-mask-image', 'radial-gradient(black, transparent)')) return;
  const base = frame.querySelector('.about-portrait-base');
  const layer = frame.querySelector('.about-mask-layer');
  const variant = new Image();
  variant.decoding = 'async';
  base.loading = 'eager'; base.draggable = false;
  variant.src = SPIDER_PORTRAIT_SRC;
  async function decoded(image){try{await image.decode();}catch(error){if(!image.complete||!image.naturalWidth)throw error;}}
  try { await Promise.all([decoded(base), decoded(variant)]); } catch { frame.dataset.maskState='unavailable';return; }
  if (base.naturalWidth !== variant.naturalWidth || base.naturalHeight !== variant.naturalHeight) return;
  // Prepare one registered bitmap. Only the head is taken from the generated
  // variant; the body is copied from the base. No work is done per animation frame.
  const headRegion=[[.28,0],[.73,0],[.73,.24],[.62,.29],[.52,.335],[.40,.28],[.28,.24]];
  const surface=document.createElement('canvas');surface.width=base.naturalWidth;surface.height=base.naturalHeight;
  const ctx=surface.getContext('2d');if(!ctx)return;
  ctx.drawImage(base,0,0);ctx.save();ctx.beginPath();
  headRegion.forEach(([x,y],i)=>ctx[i?'lineTo':'moveTo'](x*surface.width,y*surface.height));ctx.closePath();ctx.clip();
  ctx.translate(508,215);ctx.scale(1.15,1.15);ctx.translate(-500,-215);ctx.drawImage(variant,0,0);ctx.restore();
  const mask=new Image();mask.alt='';mask.draggable=false;mask.decoding='async';
  let bitmapURL;
  try { const blob=await new Promise(resolve=>surface.toBlob(resolve,'image/png'));if(!blob)return;bitmapURL=URL.createObjectURL(blob);mask.src=bitmapURL;await decoded(mask); } catch { if(bitmapURL)URL.revokeObjectURL(bitmapURL);return; }
  const head=document.createElement('div');head.className='about-mask-head';head.append(mask);
  layer.append(head); layer.hidden = false;
  frame.dataset.maskState = 'ready';
  frame.tabIndex = 0; frame.setAttribute('role', 'button');
  frame.setAttribute('aria-label', 'Hiện hoặc ẩn mặt nạ Spider-Man');
  frame.setAttribute('aria-pressed', 'false');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const controls = new AbortController();
  let raf = 0, last = 0, active = false, toggled = false, visible = true, touch = null;
  let x = frame.clientWidth/2, y = frame.clientHeight*.2, tx = x, ty = y, radius = 0, targetRadius = 0;
  let exitAt = null, exitRadius = 0;
  const write = () => {
    frame.style.setProperty('--reveal-x', `${x}px`);
    frame.style.setProperty('--reveal-y', `${y}px`);
    frame.style.setProperty('--reveal-radius', `${radius}px`);
    frame.style.setProperty('--reveal-inner', `${Math.max(0,radius-24)}px`);
  };
  function wake() { if (!raf && visible && !document.hidden) raf=requestAnimationFrame(render); }
  function render(now) {
    raf=0;
    if (!visible || document.hidden) return;
    const elapsed=last?Math.min(now-last,64):16;last=now;
    const blend = reduced.matches ? 1 : 1-Math.exp(-elapsed/65);
    x+=(tx-x)*blend;y+=(ty-y)*blend;
    if (!active && exitAt !== null) {
      const t = reduced.matches ? 1 : Math.min(1,(now-exitAt)/600);
      radius=exitRadius*(1-t)*(1-t);
      if(t===1)exitAt=null;
    } else radius+=(targetRadius-radius)*(reduced.matches?1:1-Math.exp(-elapsed/95));
    write();
    if (Math.abs(x-tx)>.15 || Math.abs(y-ty)>.15 || Math.abs(radius-targetRadius)>.15 || exitAt!==null) wake();
    else last=0;
  }
  function position(event) {
    const b=frame.getBoundingClientRect();
    tx=Math.max(0,Math.min(frame.clientWidth,(event.clientX-b.left)*frame.clientWidth/b.width));
    ty=Math.max(0,Math.min(frame.clientHeight,(event.clientY-b.top)*frame.clientHeight/b.height));
    wake();
  }
  function setActive(next, full=false) {
    active=next;
    targetRadius=next?(full?Math.hypot(frame.clientWidth,frame.clientHeight):Math.min(180,frame.clientWidth*.4)):0;
    if(next)exitAt=null;
    else{exitRadius=radius;exitAt=performance.now();}
    frame.classList.toggle('is-revealing',next);
    frame.setAttribute('aria-pressed',String(next));
    wake();
  }
  frame.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&!toggled){position(e);setActive(true);}},{signal:controls.signal});
  frame.addEventListener('pointermove',e=>{
    if(e.pointerType==='mouse'&&!toggled){position(e);if(!active)setActive(true);}
    else if(touch&&Math.hypot(e.clientX-touch.x,e.clientY-touch.y)>10)touch.moved=true;
  },{passive:true,signal:controls.signal});
  frame.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&!toggled)setActive(false);},{signal:controls.signal});
  frame.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')touch={x:e.clientX,y:e.clientY,id:e.pointerId,at:performance.now(),moved:false};},{passive:true,signal:controls.signal});
  frame.addEventListener('pointerup',e=>{
    if(!touch||e.pointerId!==touch.id)return;
    const tap=!touch.moved&&performance.now()-touch.at<500;
    touch=null;
    if(tap){position(e);toggled=!toggled;setActive(toggled,true);}
  },{passive:true,signal:controls.signal});
  frame.addEventListener('pointercancel',()=>{touch=null;},{signal:controls.signal});
  frame.addEventListener('keydown',e=>{
    if(e.key==='Enter'||e.key===' '){e.preventDefault();toggled=!toggled;tx=frame.clientWidth/2;ty=frame.clientHeight*.2;setActive(toggled,true);}
    if(e.key==='Escape'){toggled=false;setActive(false);}
  },{signal:controls.signal});
  // A touch toggle remains selected when browser focus changes.
  frame.addEventListener('click',e=>{if(e.detail===0)return;if(e.pointerType==='mouse'){position(e);toggled=!toggled;setActive(toggled,true);}},{signal:controls.signal});
  function reset() {
    cancelAnimationFrame(raf);raf=0;last=0;active=false;toggled=false;touch=null;radius=0;targetRadius=0;exitAt=null;
    frame.classList.remove('is-revealing');frame.setAttribute('aria-pressed','false');write();
  }
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(!visible)reset();});observer.observe(frame);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)reset();},{signal:controls.signal});
  reduced.addEventListener('change',()=>{if(reduced.matches){x=tx;y=ty;radius=targetRadius;exitAt=null;write();}wake();},{signal:controls.signal});
  // Only the head/neck region may come from the alternate bitmap. The original
  // shirt, hands and body remain the sole visible source outside this polygon.
  function fitHead() {
    const width=Math.min(frame.clientWidth,frame.clientHeight*base.naturalWidth/base.naturalHeight);
    const height=width*base.naturalHeight/base.naturalWidth;
    const ox=(frame.clientWidth-width)/2,oy=frame.clientHeight-height;
    const points=headRegion;
    head.style.clipPath=`polygon(${points.map(([x,y])=>`${ox+x*width}px ${oy+y*height}px`).join(',')})`;
  }
  const resize=new ResizeObserver(()=>{fitHead();tx=frame.clientWidth/2;ty=frame.clientHeight*.2;if(active)setActive(true,toggled);wake();});resize.observe(frame);fitHead();
  window.addEventListener('pagehide',e=>{if(!e.persisted){reset();controls.abort();observer.disconnect();resize.disconnect();URL.revokeObjectURL(bitmapURL);}},{once:true});
  write();
}



