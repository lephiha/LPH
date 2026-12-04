(() => {
  const hero=document.querySelector('.hero-lanyard'),layer=hero?.querySelector('.hero-particles');
  if(!hero||!layer)return;
  const controls=new AbortController(),signal=controls.signal;
  const mobile=matchMedia('(max-width:800px)'),reduced=matchMedia('(prefers-reduced-motion:reduce)'),fine=matchMedia('(hover:hover) and (pointer:fine)');
  let initialized=false,inView=false,frame=0,last=0,boundsDirty=true,rect;
  let spotlight,stars,pointerInside=false,clientX=0,clientY=0,x=0,y=0,alpha=0;
  const half=210;
  const make=(className,parent)=>{const element=document.createElement('div');element.className=className;parent.append(element);return element;};
  const visible=()=>initialized&&inView&&!document.hidden;
  const interactive=()=>visible()&&!reduced.matches&&fine.matches;
  function resetPointer(){pointerInside=false;alpha=0;last=0;cancelAnimationFrame(frame);frame=0;if(spotlight)spotlight.style.opacity='0';}
  function activity(){layer.classList.toggle('is-paused',!visible());if(!interactive())resetPointer();}
  function populate(){
    if(!stars)return;
    stars.replaceChildren();rect=hero.getBoundingClientRect();boundsDirty=false;
    const copy=hero.querySelector('.hero-copy').getBoundingClientRect(),count=mobile.matches?10:22;
    for(let i=0;i<count;i++){
      let px,py;
      // Prefer open background; keep a few particles near content for a natural spread.
      for(let attempt=0;attempt<8;attempt++){
        px=(4+Math.random()*92)/100;py=(4+Math.random()*92)/100;
        const cx=rect.left+px*rect.width,cy=rect.top+py*rect.height;
        if(cx<copy.left-12||cx>copy.right+12||cy<copy.top-12||cy>copy.bottom+12||Math.random()<.15)break;
      }
      const particle=document.createElement('i'),star=i%6===0;
      particle.className='hero-particle '+(star?'sparkle':'dot');
      const properties={left:px*100+'%',top:py*100+'%','--particle-color':['#d7a17c','#7e8e78','#98978e'][i%3],'--size':(star?3+Math.random()*2:.8+Math.random()*1.6)+'px','--alpha':String(.14+Math.random()*.19),'--drift':(16+Math.random()*9)+'s','--twinkle':(7+Math.random()*7)+'s','--delay':(-Math.random()*25)+'s','--dx':((Math.random()-.5)*50)+'px','--dy':((Math.random()-.5)*38)+'px'};
      for(const[key,value]of Object.entries(properties))particle.style.setProperty(key,value);
      stars.append(particle);
    }
  }
  function paintSpotlight(){
    spotlight.style.opacity=alpha.toFixed(3);
    spotlight.style.transform=`translate3d(${(x-half).toFixed(2)}px,${(y-half).toFixed(2)}px,0)`;
    // Counter-scroll the pattern so lit dots stay aligned with the stationary 36px grid.
    spotlight.style.backgroundPosition=`${(half-x).toFixed(2)}px ${(half-y).toFixed(2)}px`;
  }
  function animateSpotlight(now){
    frame=0;if(!interactive()){resetPointer();return;}
    if(boundsDirty){rect=hero.getBoundingClientRect();boundsDirty=false;}
    const dt=last?Math.min(50,now-last):16;last=now;
    const tx=clientX-rect.left,ty=clientY-rect.top;
    const inside=pointerInside&&tx>=0&&ty>=0&&tx<=rect.width&&ty<=rect.height;
    const targetAlpha=inside ? .6 : 0;
    x+=(tx-x)*(1-Math.exp(-dt/95));y+=(ty-y)*(1-Math.exp(-dt/95));alpha+=(targetAlpha-alpha)*(1-Math.exp(-dt/120));
    paintSpotlight();
    if(Math.abs(tx-x)>.1||Math.abs(ty-y)>.1||Math.abs(targetAlpha-alpha)>.003)frame=requestAnimationFrame(animateSpotlight);
    else{alpha=targetAlpha;x=tx;y=ty;paintSpotlight();last=0;}
  }
  function schedule(){if(interactive()&&!frame)frame=requestAnimationFrame(animateSpotlight);}
  function move(event){
    if(event.pointerType!=='mouse'||!interactive())return;
    if(boundsDirty){rect=hero.getBoundingClientRect();boundsDirty=false;}
    clientX=event.clientX;clientY=event.clientY;
    if(alpha<.003){x=clientX-rect.left;y=clientY-rect.top;}
    pointerInside=true;schedule();
  }
  function initialize(){
    if(initialized)return;initialized=true;layer.classList.add('hero-background');layer.replaceChildren();
    const gradients=make('hero-ambient-gradients',layer);make('hero-ambient-gradient warm',gradients);make('hero-ambient-gradient moss',gradients);
    make('hero-card-glow',layer);make('hero-dot-grid',layer);spotlight=make('hero-dot-spotlight',layer);make('hero-paper-grain',layer);stars=make('hero-bg-stars',layer);
    populate();layer.classList.add('is-ready');activity();
  }
  const observer=new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;activity();},{threshold:0});observer.observe(hero);
  const resize=new ResizeObserver(()=>{boundsDirty=true;if(pointerInside)schedule();});resize.observe(hero);
  hero.addEventListener('pointerenter',move,{passive:true,signal});hero.addEventListener('pointermove',move,{passive:true,signal});
  hero.addEventListener('pointerleave',()=>{pointerInside=false;schedule();},{passive:true,signal});
  window.addEventListener('scroll',()=>{boundsDirty=true;if(pointerInside)schedule();},{passive:true,signal});
  window.addEventListener('resize',()=>{boundsDirty=true;},{passive:true,signal});
  document.addEventListener('visibilitychange',activity,{signal});
  for(const query of[reduced,fine])query.addEventListener('change',activity,{signal});
  mobile.addEventListener('change',()=>{populate();resetPointer();activity();},{signal});
  window.addEventListener('lph:hero-ready',initialize,{once:true,signal});if(window.LPHHero?.ended)initialize();
  window.addEventListener('pageshow',()=>{boundsDirty=true;activity();},{signal});
  window.addEventListener('pagehide',event=>{if(!event.persisted){controls.abort();observer.disconnect();resize.disconnect();resetPointer();}},{once:true});
})();
