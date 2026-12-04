(() => {
  const about = document.querySelector('#about.about-profile');
  if (!about) return;
  const ambient = about.querySelector('.about-ambient');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const desktop = matchMedia('(min-width: 901px) and (pointer: fine)');
  const controls = new AbortController();
  let inView = false, revealed = false, frame = 0;
  let ready = !window.LPHHero || window.LPHHero.ended;
  about.querySelectorAll('.about-personal,.about-expertise').forEach(column => {
    column.querySelectorAll('.about-stagger').forEach((item,i) => item.style.setProperty('--index',i));
  });
  function populate() {
    ambient.replaceChildren();
    const count = innerWidth <= 900 ? 12 : 24;
    for (let i=0;i<count;i++) {
      const dot = document.createElement('i'), star = i%6===0;
      dot.className = `about-dot${star?' is-star':''}`;
      const values = {left:`${Math.random()*100}%`,top:`${7+Math.random()*86}%`,'--size':`${star?5+Math.random()*3:1+Math.random()*2}px`,'--color':['#cf9d78','#748b7c','#a39c8f'][i%3],'--duration':`${12+Math.random()*12}s`,'--twinkle':`${3+Math.random()*3}s`,'--delay':`${-Math.random()*24}s`,'--alpha':`${.2+Math.random()*.22}`,'--dx':`${(Math.random()-.5)*50}px`};
      Object.entries(values).forEach(([key,value]) => dot.style.setProperty(key,value));
      ambient.append(dot);
    }
  }
  function reveal() {
    if (revealed || !inView || !ready) return;
    revealed = true;
    requestAnimationFrame(() => about.classList.add('is-revealed'));
  }
  function pause() {
    about.classList.toggle('is-paused', !inView || document.hidden);
    if (!inView || document.hidden) resetParallax();
  }
  function resetParallax() {
    cancelAnimationFrame(frame);frame=0;
    for (const key of ['--portrait-x','--portrait-y','--ambient-x','--ambient-y']) about.style.removeProperty(key);
  }
  const observer = new IntersectionObserver(([entry]) => {
    inView=entry.isIntersecting;pause();reveal();
  }, {threshold:.06});
  if (!reduced.matches) about.classList.add('about-motion-ready');
  observer.observe(about);
  about.addEventListener('pointermove', e => {
    if (!inView || document.hidden || reduced.matches || !desktop.matches || frame) return;
    const rect=about.getBoundingClientRect(), x=(e.clientX-rect.left)/rect.width-.5, y=(e.clientY-rect.top)/rect.height-.5;
    frame=requestAnimationFrame(() => {
      frame=0;
      about.style.setProperty('--portrait-x',`${x*12}px`);
      about.style.setProperty('--portrait-y',`${y*8}px`);
      about.style.setProperty('--ambient-x',`${-x*7}px`);
      about.style.setProperty('--ambient-y',`${-y*5}px`);
    });
  }, {passive:true,signal:controls.signal});
  about.addEventListener('pointerleave',resetParallax,{signal:controls.signal});
  document.addEventListener('visibilitychange',pause,{signal:controls.signal});
  window.addEventListener('lph:hero-ready',()=>{ready=true;reveal();},{once:true,signal:controls.signal});
  reduced.addEventListener('change',()=>{resetParallax();if(reduced.matches){about.classList.remove('about-motion-ready');about.classList.add('is-revealed');revealed=true;}},{signal:controls.signal});
  desktop.addEventListener('change',()=>{resetParallax();populate();},{signal:controls.signal});
  window.addEventListener('pagehide',e=>{if(!e.persisted){controls.abort();observer.disconnect();cancelAnimationFrame(frame);}},{once:true});
  populate();pause();
})();
