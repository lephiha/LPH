import { ZALO_QR_IMAGE } from './hero-config.js';
import { AutoFlipClock } from './hero-auto-flip.js';

// Remains usable before WebGL initialization and after context loss.
export function prepareFallback(root) {
  const front=root.querySelector('.identity-card');
  const rig=document.createElement('div');rig.className='fallback-rig';
  const strap=root.querySelector('.static-strap');
  const turn=document.createElement('div');turn.className='fallback-turn';
  const back=document.createElement('article');back.className='identity-card fallback-back';
  const meta=front.querySelector('.card-meta').cloneNode(true);
  const title=document.createElement('h2');title.textContent='CONNECT WITH ME';
  const qr=new Image();qr.src=ZALO_QR_IMAGE;qr.alt='QR Zalo của Lê Phi Hà';qr.draggable=false;
  const name=document.createElement('h3');name.textContent='LÊ PHI HÀ';
  const footer=front.querySelector('.card-footer').cloneNode(true);footer.textContent='SCAN TO CONNECT';
  back.append(meta,title,qr,name,footer);turn.append(front,back);rig.append(strap,turn);root.append(rig);
  front.classList.add('fallback-front');root.dataset.enhanced='true';
  turn.tabIndex=0;turn.setAttribute('role','button');turn.setAttribute('aria-label','Chạm để lật thẻ, kéo để di chuyển');turn.setAttribute('aria-pressed','false');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)'),clock=new AutoFlipClock();
  let raf=0,last=0,time=0,inView=true,drag=null,x=0,y=0,vx=0,vy=0,flip=0,angle=0,visible=false;
  function flipCard(source='manual'){flip+=180;clock.reset();turn.setAttribute('aria-pressed',String((flip/180)%2===1));root.dataset.cardFace=(flip/180)%2?'back':'front';root.dispatchEvent(new CustomEvent('lph:card-flip',{bubbles:true,detail:{source,face:root.dataset.cardFace}}));wake();}
  function tick(now){raf=0;if(root.hidden||!inView||document.hidden)return;
    const dt=last?Math.min((now-last)/1000,.04):1/60;last=now;time+=dt;
    if(!drag){if(reduced.matches){x=y=vx=vy=0;}else{vx+=(-x*65-vx*13)*dt;vy+=(-y*65-vy*13)*dt;x+=vx*dt;y+=vy*dt;}}
    angle+=(flip-angle)*(reduced.matches?1:1-Math.exp(-dt*9));
    const idle=reduced.matches||drag?0:Math.sin(time*1.1)*1.1;
    rig.style.transform=`translate(${x}px,${y}px) rotate(${x*.045+idle}deg)`;
    turn.style.transform=`rotateY(${angle}deg)`;
    if(clock.update(now,{active:!reduced.matches,interacting:!!drag,settled:Math.abs(x)+Math.abs(y)<1&&Math.abs(angle-flip)<1}))flipCard('auto');
    if(!reduced.matches||drag||Math.abs(angle-flip)>.1)raf=requestAnimationFrame(tick);
  }
  function wake(){if(!raf&&!root.hidden&&inView&&!document.hidden&&(!window.LPHHero||window.LPHHero.ended)){last=0;raf=requestAnimationFrame(tick);}}
  turn.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0||drag)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,ox:x,oy:y,moved:false,at:performance.now()};clock.reset();turn.setPointerCapture(e.pointerId);wake();});
  turn.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.moved||=Math.hypot(dx,dy)>7;x=Math.max(-65,Math.min(65,drag.ox+dx*.65));y=Math.max(-40,Math.min(40,drag.oy+dy*.5));});
  function release(e){if(!drag||drag.id!==e.pointerId)return;const tap=!drag.moved&&performance.now()-drag.at<500;drag=null;if(turn.hasPointerCapture(e.pointerId))turn.releasePointerCapture(e.pointerId);if(tap&&e.type==='pointerup')flipCard();clock.reset();wake();}
  for(const event of ['pointerup','pointercancel','lostpointercapture'])turn.addEventListener(event,release);
  turn.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();flipCard();}});
  function sync(){if(root.hidden){cancelAnimationFrame(raf);raf=0;visible=false;clock.pause();return;}if(!visible){visible=true;root.classList.remove('fallback-enter');void root.offsetWidth;root.classList.add('fallback-enter');clock.reset();}wake();}
  const mutations=new MutationObserver(sync);mutations.observe(root,{attributes:true,attributeFilter:['hidden']});
  const observer=new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;if(!inView){if(drag)release({pointerId:drag.id,type:'pointercancel'});cancelAnimationFrame(raf);raf=0;clock.pause();}else wake();});observer.observe(root);
  document.addEventListener('visibilitychange',()=>{if(document.hidden){if(drag)release({pointerId:drag.id,type:'pointercancel'});cancelAnimationFrame(raf);raf=0;clock.pause();}else wake();});
  reduced.addEventListener('change',wake);sync();
  window.addEventListener('lph:hero-ready',()=>{visible=false;sync();},{once:true});
  window.addEventListener('pagehide',e=>{if(!e.persisted){cancelAnimationFrame(raf);observer.disconnect();mutations.disconnect();}},{once:true});
}
