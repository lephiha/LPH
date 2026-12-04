// Album transitions only; floating-nav.js owns the shared navbar.
(() => {
  const controls=new AbortController();let navigating=false;
  document.addEventListener('click',e=>{
    const link=e.target.closest('.album-card,.archive-back,.album-breadcrumbs a');
    if(!link||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    if(new URL(link.href).origin!==location.origin)return;
    e.preventDefault();if(navigating)return;navigating=true;document.body.classList.add('archive-leaving');
    setTimeout(()=>location.assign(link.href),140);
  },{signal:controls.signal});
  window.addEventListener('pageshow',()=>{navigating=false;document.body.classList.remove('archive-leaving');},{signal:controls.signal});
  window.addEventListener('pagehide',e=>{if(!e.persisted)controls.abort();},{once:true});
})();
