(() => {
  const header=document.querySelector('.archive-page .nav');if(!header)return;
  const nav=header.querySelector('nav'),menu=header.querySelector('.menu-toggle'),active=nav.querySelector('.active'),indicator=nav.querySelector('.nav-indicator');
  const controls=new AbortController();
  function position(){if(getComputedStyle(nav).display==='none')return;indicator.style.width=`${active.offsetWidth}px`;indicator.style.height=`${active.offsetHeight}px`;indicator.style.transform=`translate(${active.offsetLeft-(innerWidth<=580?9:0)}px,${active.offsetTop}px)`;}
  function close(){header.classList.remove('open');menu.setAttribute('aria-expanded','false');}
  menu.addEventListener('click',()=>{const open=header.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));position();},{signal:controls.signal});
  document.addEventListener('click',e=>{if(!header.contains(e.target))close();},{signal:controls.signal});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&header.classList.contains('open')){close();menu.focus();}},{signal:controls.signal});
  nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',close,{signal:controls.signal}));
  const scroll=()=>header.classList.toggle('scrolled',scrollY>24);scroll();window.addEventListener('scroll',scroll,{passive:true,signal:controls.signal});
  let navigating=false;
  document.addEventListener('click',e=>{
    const link=e.target.closest('.album-card,.archive-back,.album-breadcrumbs a');
    if(!link||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    if(new URL(link.href).origin!==location.origin)return;
    e.preventDefault();if(navigating)return;navigating=true;
    document.body.classList.add('archive-leaving');
    setTimeout(()=>location.assign(link.href),140);
  },{signal:controls.signal});
  window.addEventListener('pageshow',()=>{navigating=false;document.body.classList.remove('archive-leaving');},{signal:controls.signal});
  const resize=new ResizeObserver(position);resize.observe(nav);window.addEventListener('resize',position,{passive:true,signal:controls.signal});
  document.fonts.ready.then(position);position();
  window.addEventListener('pagehide',e=>{if(!e.persisted){controls.abort();resize.disconnect();}},{once:true});
})();
