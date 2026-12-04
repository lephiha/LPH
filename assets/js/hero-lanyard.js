import { ZALO_QR_IMAGE } from './hero-config.js';
import { prepareFallback } from './hero-fallback.js';
import { AutoFlipClock } from './hero-auto-flip.js';
const stage = document.getElementById('lanyard-stage');
const fallback = document.getElementById('lanyard-fallback');
prepareFallback(fallback);
stage.tabIndex = 0;
stage.setAttribute('role', 'button');
stage.setAttribute('aria-label', 'Identity card. Drag to move, click or press Enter to flip.');
const mobile = matchMedia('(max-width: 800px), (pointer: coarse)');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let disposed = false, cleanup = () => {};
const abort = () => { disposed = true; cleanup(); fallback.hidden = false;stage.dataset.renderer='fallback'; stage.removeAttribute('tabindex'); stage.removeAttribute('role'); window.LPHHero?.fallback(); };
window.addEventListener('lph:hero-timeout', abort, { once: true });
async function init() {
  if (window.LPHHero?.timedOut) { abort(); return; }
  const T = await import('./vendor/three.module.js');
  if (disposed) return;
  window.LPHHero?.progress(35);
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile.matches ? 1.5 : 1.75));
  renderer.outputColorSpace = T.SRGBColorSpace;
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(35, 1, .1, 100); camera.position.set(0, 0, 12);
  scene.add(new T.HemisphereLight(0xffffff, 0x8c9789, 1.7));
  const light = new T.DirectionalLight(0xffffff, 1.9); light.position.set(-3, 5, 7); scene.add(light);
  const fill = new T.DirectionalLight(0xf8b682, 1); fill.position.set(4, 1, -2); scene.add(fill);
  const resources = [];
  const own = value => { resources.push(value); return value; };
  let frame = 0, inView = true, started = false, last = 0, accumulator = 0;
  let compiling = false, disposeAfterCompile = false;
  const handlers = new AbortController();
  let observer, resizeObserver;
  cleanup = () => { cancelAnimationFrame(frame); handlers.abort(); observer?.disconnect(); resizeObserver?.disconnect(); renderer.domElement.remove();stage.querySelector(".lanyard-touch-target")?.remove(); if(compiling){disposeAfterCompile=true;return;} resources.forEach(r => r.dispose()); renderer.dispose(); };
  const image = new Image(); image.src = 'assets/images/avatar.JPG';
  const qrImage = new Image(); if (ZALO_QR_IMAGE) qrImage.src = ZALO_QR_IMAGE;
  await Promise.all([image.decode(), ZALO_QR_IMAGE ? qrImage.decode() : Promise.resolve(), document.fonts.ready]);
  if (disposed) return;
  window.LPHHero?.progress(65);
  async function texture(back) {
    const c = document.createElement('canvas'); c.width = 1536; c.height = 2160;
    const x = c.getContext('2d'); x.scale(2,2); x.fillStyle = '#f9f7ef'; x.fillRect(0,0,768,1080);
    const text = (s, size, px, py, color = '#192721', weight = 600) => { x.fillStyle = color; x.font = `${weight} ${size}px Manrope, sans-serif`; x.fillText(s,px,py); };
    text('LPH.',66,48,100); text('IDENTITY / PORTFOLIO',19,410,81,'#64685e',500);
    x.fillStyle='#d7d7ca';x.fillRect(48,125,672,2);
    if (!back) {
      text('DEVELOPER',85,43,228);
      if (image.naturalWidth) {
        const scale = Math.max(672 / image.naturalWidth, 562 / image.naturalHeight);
        const w = 672/scale, h = 562/scale;
        x.drawImage(image,(image.naturalWidth-w)/2,Math.max(0,(image.naturalHeight-h)*.25),w,h,48,260,672,562);
      }
      text('LÊ PHI HÀ',55,48,902); text('SOFTWARE ENGINEER × PHOTOGRAPHER',19,48,947,'#64685e',500);
    } else {
      text('CONNECT WITH ME.',52,48,220);
      // Preserve the original QR bitmap and its Zalo logo; never regenerate its data.
      if (qrImage.naturalWidth) {
        x.fillStyle='#ffffff';x.fillRect(48,256,672,640);
        const size=640, scale=Math.min(size/qrImage.naturalWidth,size/qrImage.naturalHeight);
        const qw=qrImage.naturalWidth*scale,qh=qrImage.naturalHeight*scale;
        x.imageSmoothingEnabled=false;
        x.drawImage(qrImage,48+(672-qw)/2,256+(640-qh)/2,qw,qh);
        x.imageSmoothingEnabled=true;
        
      } else {
        text('LÊ PHI HÀ',55,48,560);
      }
    }
    if(back){if(qrImage.naturalWidth)text('LÊ PHI HÀ',42,48,954);x.fillStyle='#f2653a';x.fillRect(0,991,768,89);text(qrImage.naturalWidth?'SCAN TO CONNECT':'CONNECT WITH ME',25,48,1048,'#ffffff');}else{x.fillStyle='#f2653a';x.fillRect(0,991,768,89);text('PORTFOLIO',32,48,1048,'#ffffff');text('PERSONAL ID / 001',18,505,1044,'#ffffff',500);}
    const t = own(new T.CanvasTexture(c));t.colorSpace = T.SRGBColorSpace;if(back){t.minFilter=T.LinearFilter;t.generateMipmaps=false;}t.anisotropy = Math.min(8,renderer.capabilities.getMaxAnisotropy());return t;
  }
  const [front, back] = await Promise.all([texture(false), texture(true)]);
  if (disposed) { resources.forEach(r=>r.dispose()); return; }
  const card = new T.Group(); scene.add(card);
  // Card origin is the eyelet; a rigid 2.0 unit link joins eyelet and lower mass.
  const shape = new T.Shape(); const w=2.3,h=3.25,r=.11;
  shape.moveTo(-w/2+r,-h/2);shape.lineTo(w/2-r,-h/2);shape.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);shape.lineTo(w/2,h/2-r);shape.quadraticCurveTo(w/2,h/2,w/2-r,h/2);shape.lineTo(-w/2+r,h/2);shape.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);shape.lineTo(-w/2,-h/2+r);shape.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2);
  const shell = new T.Mesh(own(new T.ExtrudeGeometry(shape,{depth:.045,bevelEnabled:true,bevelSize:.018,bevelThickness:.012,bevelSegments:3,steps:1})),own(new T.MeshStandardMaterial({color:0xf9f7ef,roughness:.35,metalness:.12})));
  shell.position.y=-1.76;card.add(shell);
  const faceGeo=own(new T.PlaneGeometry(2.26,3.2));
  const face=new T.Mesh(faceGeo,own(new T.MeshStandardMaterial({map:front,roughness:.53})));face.position.set(0,-1.76,.063);card.add(face);
  const reverse=new T.Mesh(faceGeo,own(new T.MeshStandardMaterial({map:back,roughness:.53})));reverse.position.set(0,-1.76,-.019);reverse.rotation.y=Math.PI;card.add(reverse);
  const metal=own(new T.MeshStandardMaterial({color:0xbfc5bc,metalness:.9,roughness:.25}));
  const ring=new T.Mesh(own(new T.TorusGeometry(.12,.033,10,32)),metal);ring.position.y=-.02;card.add(ring);
  const slot=new T.Mesh(own(new T.CapsuleGeometry(.035,.28,4,8)),own(new T.MeshStandardMaterial({color:0x29372f})));slot.rotation.z=Math.PI/2;slot.position.set(0,-.24,.102);card.add(slot);
  const ropeMat=own(new T.MeshStandardMaterial({color:0x192721,roughness:.95,side:T.DoubleSide}));
  const ropeGeo=own(new T.BufferGeometry());const ropeArray=new Float32Array(9*2*3);ropeGeo.setAttribute('position',new T.BufferAttribute(ropeArray,3));const indices=[];for(let i=0;i<8;i++){let a=i*2;indices.push(a,a+1,a+2,a+1,a+3,a+2);}ropeGeo.setIndex(indices);const strap=new T.Mesh(ropeGeo,ropeMat);strap.frustumCulled=false;scene.add(strap);
  const points=Array.from({length:10},(_,i)=>({p:new T.Vector3(0,3.8-i*.33,0),old:new T.Vector3(0,3.8-i*.33,0),inv:i===0?0:i===9?1:3}));
  const anchor=points[0].p.clone();let link=.24; points[9].p.copy(points[8].p).add(new T.Vector3(0,-2,0));points[9].old.copy(points[9].p);
  let motionTime=0,idleWeight=0;
  let yaw=0,yawV=0,flip=0,drag=null,hovering=false,target=new T.Vector3(), offset=new T.Vector3();
  const autoFlip = new AutoFlipClock();
  stage.dataset.cardFace = "front";
  stage.setAttribute("aria-pressed", "false");
  const ray=new T.Raycaster(), mouse=new T.Vector2(), plane=new T.Plane(new T.Vector3(0,0,1),0), hit=new T.Vector3();
  function pointer(e) { const b=renderer.domElement.getBoundingClientRect();mouse.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1);ray.setFromCamera(mouse,camera);ray.ray.intersectPlane(plane,hit);return hit; }
  function flipCard(source = 'manual') {
    if (drag) return;
    flip += Math.PI;
    if (source === 'manual') autoFlip.reset();
    const back = Math.round(flip / Math.PI) % 2 === 1;
    stage.dataset.cardFace = back ? 'back' : 'front';
    stage.setAttribute('aria-pressed', String(back));
    stage.dispatchEvent(new CustomEvent('lph:card-flip', { detail: { source, face: stage.dataset.cardFace } }));
    wake();
  }
  function isSettled() {
    const velocity = Math.max(points[8].p.distanceToSquared(points[8].old), points[9].p.distanceToSquared(points[9].old));
    const direction = points[9].p.clone().sub(points[8].p).normalize();
    return velocity < 0.000001 && direction.y < -.996 && Math.abs(yaw-flip) < .025 && Math.abs(yawV) < .04;
  }
  stage.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();flipCard();}},{signal:handlers.signal});
  // Declare touch-action on the projected card before contact. Capture on the
  // actual target and handle bubbling events on stage, including cancellation.
  const canvas=renderer.domElement; const touchTarget=document.createElement("div");touchTarget.className="lanyard-touch-target";touchTarget.setAttribute("aria-hidden","true");stage.append(touchTarget);
  stage.addEventListener('pointerdown',e=>{
    if(e.button!==0||!e.isPrimary||drag)return;pointer(e);if(e.target!==touchTarget&&!ray.intersectObjects([shell,face,reverse]).length)return;
    autoFlip.reset();
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false,touch:e.pointerType!=='mouse',dx:0,owner:e.target,time:performance.now()};offset.copy(points[8].p).sub(hit);target.copy(points[8].p);drag.owner.setPointerCapture(e.pointerId);canvas.classList.add('is-dragging');canvas.style.touchAction='none';wake();
  },{signal:handlers.signal});
  stage.addEventListener('pointermove',e=>{
    if (!drag) {
      if (e.pointerType === 'mouse') { pointer(e); const over=ray.intersectObjects([shell,face,reverse]).length>0; if(hovering&&!over)autoFlip.reset(); hovering=over; }
      return;
    }
    if(drag.id!==e.pointerId)return;
    drag.dx=e.clientX-drag.x;
    drag.moved ||= Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>6;
    target.copy(pointer(e)).add(offset);const delta=target.clone().sub(anchor);delta.clampLength(0,link*8*.98);target.copy(anchor).add(delta);target.z=Math.max(-.6,Math.min(.6,(e.clientX-drag.x)*.002));
  },{signal:handlers.signal});
  function resetPose(){for(let i=0;i<10;i++){points[i].p.set(anchor.x,anchor.y-Math.min(i,8)*link-(i===9?2:0),0);points[i].old.copy(points[i].p);}yaw=flip;yawV=0;}
  function release(e){
    if(!drag||drag.id!==e.pointerId)return;
    const current=drag,click=!current.moved&&performance.now()-current.time<500;
    drag=null;hovering=false;autoFlip.reset();canvas.classList.remove('is-dragging');canvas.style.touchAction='pan-y';
    if(current.owner.hasPointerCapture(e.pointerId))current.owner.releasePointerCapture(e.pointerId);
    if(reduced.matches)resetPose();
    if(click&&e.type==='pointerup')flipCard();
    wake();
  }
  for(const event of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(event,release,{signal:handlers.signal});
  canvas.addEventListener('pointerleave',()=>{if(hovering)autoFlip.reset();hovering=false;},{signal:handlers.signal});
  function step(dt){
    for(let i=1;i<points.length;i++){const q=points[i],v=q.p.clone().sub(q.old).multiplyScalar(i===9?(Math.round(flip/Math.PI)%2?.966:.984):.988).clampLength(0,.16);q.old.copy(q.p);q.p.add(v);q.p.y-=9.8*dt*dt;}
    if(drag){const q=points[8];q.p.lerp(target,.42);}
    for(let iteration=0;iteration<18;iteration++){
      points[0].p.copy(anchor);
      for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i];const d=b.p.clone().sub(a.p);const len=d.length();if(len<1e-6)continue;const rest=i===9?2:link;const ia=drag&&i-1===8?.15:a.inv,ib=drag&&i===8?.15:b.inv;d.multiplyScalar((len-rest)/len/(ia+ib));if(ia)a.p.addScaledVector(d,ia);b.p.addScaledVector(d,-ib);}
    }
    const desiredYaw=flip+(drag?.touch?Math.max(-.32,Math.min(.32,drag.dx*.004)):0);
    yawV+=((desiredYaw-yaw)*22-yawV*8)*dt;yaw+=yawV*dt;
  }
  const down=new T.Vector3(0,-1,0),quat=new T.Quaternion(),spin=new T.Quaternion();
  function draw(){
    // Render-only idle sway keeps the automatic flip's physics-settled check valid.
    const sway=idleWeight*(Math.sin(motionTime*1.05)*.028+Math.sin(motionTime*.53)*.012);
    card.position.copy(points[8].p);card.position.x+=sway;const direction=points[9].p.clone().sub(points[8].p).normalize();quat.setFromUnitVectors(down,direction);spin.setFromAxisAngle(new T.Vector3(0,1,0),yaw);card.quaternion.copy(quat).multiply(spin);card.rotateZ(Math.sin(motionTime*1.05)*.018*idleWeight);
    for(let i=0;i<9;i++){const p=points[i].p;const tangent=points[Math.min(8,i+1)].p.clone().sub(points[Math.max(0,i-1)].p);const side=new T.Vector3(-tangent.y,tangent.x,0).normalize().multiplyScalar(.105);for(let j=0;j<2;j++){let idx=(i*2+j)*3;ropeArray[idx]=p.x+sway*(i/8)**2+side.x*(j?1:-1);ropeArray[idx+1]=p.y+side.y*(j?1:-1);ropeArray[idx+2]=p.z;}}
    card.updateMatrixWorld(true);const bounds=new T.Box3().setFromObject(card);const a=bounds.min.clone().project(camera),b=bounds.max.clone().project(camera);const sw=stage.clientWidth,sh=stage.clientHeight;touchTarget.style.left=`${(a.x+1)*sw/2}px`;touchTarget.style.top=`${(1-b.y)*sh/2}px`;touchTarget.style.width=`${(b.x-a.x)*sw/2}px`;touchTarget.style.height=`${(b.y-a.y)*sh/2}px`;ropeGeo.attributes.position.needsUpdate=true;ropeGeo.computeVertexNormals();renderer.render(scene,camera);
  }
  function loop(now){frame=0;if(disposed||!inView||document.hidden||!started)return;const dt=last?Math.min((now-last)/1000,.05):1/60;last=now;motionTime+=dt;idleWeight+=((mobile.matches&&!reduced.matches&&!drag?1:0)-idleWeight)*(1-Math.exp(-dt*5));accumulator+=dt;if(!reduced.matches||drag){while(accumulator>=1/120){step(1/120);accumulator-=1/120;}}else{yaw=flip;accumulator=0;}if(autoFlip.update(now,{active:!reduced.matches,interacting:!!drag||hovering,settled:isSettled()}))flipCard('auto');try{draw();}catch(error){console.warn('LPH: renderer stopped.',error.message);abort();return;}if(!reduced.matches||drag)frame=requestAnimationFrame(loop);}
  function wake(){if(!frame&&started&&inView&&!document.hidden){last=0;frame=requestAnimationFrame(loop);}}
  function resize(){const b=stage.getBoundingClientRect();renderer.setSize(b.width,b.height);camera.aspect=b.width/b.height;camera.position.z=Math.max(innerWidth>800?8.6:7,2.95/(2*Math.tan(T.MathUtils.degToRad(17.5))*camera.aspect));camera.updateProjectionMatrix();
    const nextY=Math.tan(T.MathUtils.degToRad(17.5))*camera.position.z+.18;
    const oldAnchor=anchor.y,oldLink=link;anchor.y=nextY;link=Math.max(innerWidth>800?.15:.045,(nextY-1.76)/8);
    for(let i=0;i<points.length;i++){const shift=nextY-oldAnchor-Math.min(i,8)*(link-oldLink);points[i].p.y+=shift;points[i].old.y+=shift;}
    draw();wake();}
  // Prepare existing shaders while the loader can keep painting; no scene/animation changes.
  compiling = true;
  try { await renderer.compileAsync(scene,camera); }
  finally { compiling = false; if(disposeAfterCompile)cleanup(); }
  if(disposed)return;
  resizeObserver=new ResizeObserver(resize);resizeObserver.observe(stage);
  observer=new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;if(!inView){cancelAnimationFrame(frame);frame=0;autoFlip.pause();hovering=false;if(drag)release({pointerId:drag.id,type:'pointercancel'});}else wake();});observer.observe(stage);
  document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0;autoFlip.pause();hovering=false;if(drag)release({pointerId:drag.id,type:'pointercancel'});}else wake();},{signal:handlers.signal});
  reduced.addEventListener('change',()=>{autoFlip.reset();if(reduced.matches){idleWeight=0;resetPose();}wake();},{signal:handlers.signal});
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();abort();},{signal:handlers.signal});
  window.addEventListener('pagehide',e=>{if(!e.persisted){disposed=true;cleanup();}},{signal:handlers.signal});
  function start(){if(started)return;started=true;autoFlip.reset();if(!reduced.matches){for(let i=1;i<points.length;i++){points[i].p.y+=mobile.matches?.7*(i/9):1.1;if(mobile.matches)points[i].p.x+=.08*(i/9)**2;points[i].old.copy(points[i].p);}points[8].old.x-=.007;points[9].old.x-=.010;}wake();}
  window.addEventListener('lph:hero-ready',start,{once:true,signal:handlers.signal});
  stage.prepend(canvas); resize();draw();if(renderer.getContext().isContextLost()||!renderer.info.render.calls)throw new Error('Card first render failed');fallback.hidden=true;stage.dataset.renderer='webgl';window.LPHHero?.progress(95);window.LPHHero?.finish();if(window.LPHHero?.ended)start();
}
init().catch(error=>{console.warn('LPH: using static identity card.',error.message);abort();});





