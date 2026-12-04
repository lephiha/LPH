(() => {
  const overlay = document.getElementById('hero-loader');
  const value = document.getElementById('load-value'), bar = document.getElementById('load-bar');
  let progress = 0, ended = false;
  window.LPHHero = {
    progress(next) {
      if (ended) return;
      progress = Math.max(progress, Math.min(100, Math.round(next)));
      value.textContent = progress;
      bar.style.width = `${progress}%`;
    },
    finish() {
      if (ended) return;
      this.progress(100); ended = true; clearTimeout(timeout);
      requestAnimationFrame(() => requestAnimationFrame(() => {
        overlay.classList.add('is-done');
        window.dispatchEvent(new Event('lph:hero-ready'));
        if (window.gsap && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
          gsap.from('.nav', { y: -16, opacity: 0, duration: .45, clearProps: 'opacity' });
          gsap.from('.hero-lanyard .hero-reveal', { y: 22, opacity: 0, duration: .6, stagger: .09, delay:.12, clearProps: 'all' });
        }
      }));
    },
    get ended() { return ended; }
  };
  const timeout = setTimeout(() => { window.dispatchEvent(new Event('lph:hero-timeout')); window.LPHHero.finish(); }, 10000);
  window.LPHHero.progress(10);
})();
