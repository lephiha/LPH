(() => {
  const header = document.querySelector('.home-v2 .nav');
  if (!header) return;
  const nav = header.querySelector('nav'), indicator = nav.querySelector('.nav-indicator');
  const links = [...nav.querySelectorAll('a')], menu = header.querySelector('.menu-toggle');
  const controls = new AbortController();
  let active = links[0], raf = 0;
  function position() {
    if (!active || getComputedStyle(nav).display === 'none') return;
    indicator.style.width = `${active.offsetWidth}px`;
    indicator.style.height = `${active.offsetHeight}px`;
    indicator.style.transform = `translate(${active.offsetLeft - (innerWidth <= 580 ? 9 : 0)}px,${active.offsetTop}px)`;
  }
  function select(link) {
    active = link;
    links.forEach(a => { a.classList.toggle('active', a === link); if (a === link) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current'); });
    position();
  }
  const sections = [
    [document.querySelector('.hero-lanyard'), links[0]],
    [document.querySelector('#about'), links[1]],
    [document.querySelector('#work'), links[2]],
    [document.querySelector('.bridge'), links[3]],
    [document.querySelector('.craft'), links[2]],
    [document.querySelector('#contact'), links[5]],
  ].filter(([el]) => el);
  function update() {
    raf = 0; let link = links[0];
    for (const [el, item] of sections) if (el.getBoundingClientRect().top <= innerHeight * .36) link = item;
    select(link);
  }
  function schedule() { if (!raf) raf = requestAnimationFrame(update); }
  function close() { header.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); }
  for (const a of links) a.addEventListener('click', () => { if (a.hash && !a.classList.contains('external')) select(a); close(); }, { signal: controls.signal });
  menu.addEventListener('click', () => requestAnimationFrame(position), { signal: controls.signal });
  document.addEventListener('click', e => { if (!header.contains(e.target)) close(); }, { signal: controls.signal });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { close(); menu.focus(); } }, { signal: controls.signal });
  window.addEventListener('scroll', schedule, { passive: true, signal: controls.signal });
  const resize = new ResizeObserver(position); resize.observe(nav);
  document.fonts.ready.then(position); update();
  window.addEventListener('resize', position, { passive: true, signal: controls.signal });
  window.addEventListener('pagehide', e => { if (!e.persisted) { controls.abort(); resize.disconnect(); cancelAnimationFrame(raf); } }, { once: true });
})();
