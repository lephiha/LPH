(() => {
  const header=document.querySelector('.site-nav');if(!header||header.dataset.navigationReady)return;
  const nav=header.querySelector('nav'),indicator=nav.querySelector('.nav-indicator'),menu=header.querySelector('.menu-toggle');
  const links=[...nav.querySelectorAll('a')],home=header.dataset.navPage==='home',controls=new AbortController();
  const photo=links.find(a=>a.dataset.navKey==='photography');
  if(photo){const desktop=document.createElement('span'),mobile=document.createElement('span');desktop.className='nav-label-desktop';desktop.textContent='Photography';mobile.className='nav-label-mobile';mobile.textContent='Album';photo.replaceChildren(desktop,mobile);}
  let active=nav.querySelector('.active')||links[0],raf=0;
  function position(){
    if(!active||getComputedStyle(nav).display==='none')return;
    indicator.style.width=active.offsetWidth+'px';indicator.style.height=active.offsetHeight+'px';
    indicator.style.transform=`translate(${active.offsetLeft}px,${active.offsetTop}px)`;
  }
  function select(link){active=link;for(const a of links){a.classList.toggle('active',a===link);if(a===link)a.setAttribute('aria-current',home?'location':'page');else a.removeAttribute('aria-current');}position();}
  function close(){header.classList.remove('open');menu.setAttribute('aria-expanded','false');}
  function update(){
    raf=0;header.classList.toggle('scrolled',scrollY>24);if(!home)return;
    let key='home';for(const[id,value]of[['about','about'],['work','work'],['contact','contact']]){const section=document.getElementById(id);if(section&&section.getBoundingClientRect().top<=innerHeight*.36)key=value;}
    select(links.find(a=>a.dataset.navKey===key));
  }
  menu.addEventListener('click',()=>{const open=header.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));position();},{signal:controls.signal});
  for(const link of links)link.addEventListener('click',()=>{if(home&&link.getAttribute('href').startsWith('#'))select(link);close();},{signal:controls.signal});
  document.addEventListener('click',e=>{if(!header.contains(e.target))close();},{signal:controls.signal});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&header.classList.contains('open')){close();menu.focus();}},{signal:controls.signal});
  window.addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(update);},{passive:true,signal:controls.signal});
  window.addEventListener('resize',position,{passive:true,signal:controls.signal});
  window.addEventListener('pageshow',()=>{close();update();position();},{signal:controls.signal});
  const resize=new ResizeObserver(position);resize.observe(nav);
  header.dataset.navigationReady='true';document.fonts.ready.then(position);update();position();
  window.addEventListener('pagehide',e=>{if(!e.persisted){controls.abort();resize.disconnect();cancelAnimationFrame(raf);}},{once:true});
})();
