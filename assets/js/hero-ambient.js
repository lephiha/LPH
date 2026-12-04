(() => {
  const hero = document.querySelector('.hero-lanyard'), layer = hero?.querySelector('.hero-particles');
  if (!layer) return;
  const controls = new AbortController(), mobile = matchMedia('(max-width: 800px)');
  let inView = true;
  function populate() {
    layer.replaceChildren();
    const count = mobile.matches ? 14 : 30;
    for (let i = 0; i < count; i++) {
      const dot = document.createElement('i');
      const kind = i === count-1 ? 'traveler' : i%7 === 0 ? 'sparkle' : i%5 === 2 ? 'riser' : 'dot';
      dot.className = `hero-particle ${kind}`;
      const properties = { left: `${Math.random()*100}%`, top: `${5+Math.random()*90}%`, '--particle-color': ['#d49b75','#697e70','#a09c92','#faf2df'][i%4], '--size': `${kind==='sparkle'?4+Math.random()*4:1+Math.random()*3}px`, '--alpha': `${kind==='sparkle'?.25+Math.random()*.25:.16+Math.random()*.25}`, '--drift': `${10+Math.random()*14}s`, '--twinkle': `${2+Math.random()*4}s`, '--delay': `${-Math.random()*30}s`, '--dx': `${(Math.random()-.5)*70}px`, '--dy': `${-20-Math.random()*65}px` };
      for (const [key,value] of Object.entries(properties)) dot.style.setProperty(key,value);
      layer.append(dot);
    }
  }
  function pause() { layer.classList.toggle('is-paused', !inView || document.hidden); }
  const observer = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; pause(); }); observer.observe(hero);
  document.addEventListener('visibilitychange', pause, { signal: controls.signal });
  mobile.addEventListener('change', populate, { signal: controls.signal });
  const ready = () => layer.classList.add('is-ready');
  window.addEventListener('lph:hero-ready', ready, { once:true, signal: controls.signal });
  if (window.LPHHero?.ended) ready();
  populate(); pause();
  window.addEventListener('pagehide', e => { if (!e.persisted) { controls.abort(); observer.disconnect(); } }, { once:true });
})();
