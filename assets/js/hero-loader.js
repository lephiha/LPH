(() => {
  const overlay = document.getElementById('hero-loader');
  const value = document.getElementById('load-value'), bar = document.getElementById('load-bar');
  if (!overlay || !value || !bar) return;
  let displayedProgress = 0, actualProgress = 0, ready = false, ended = false, timedOut = false;
  const started = performance.now();
  let last = started, frame = 0;
  function paint() {
    const integer = Math.floor(displayedProgress);
    if (value.textContent !== String(integer)) value.textContent = String(integer);
    bar.style.width = `${displayedProgress.toFixed(3)}%`;
  }
  function reveal(mode) {
    if (ended) return;
    ended = true; clearTimeout(timeout); cancelAnimationFrame(frame);
    overlay.dataset.loadState = mode;
    overlay.classList.add('is-done');
    window.dispatchEvent(new Event('lph:hero-ready'));
    // Preserve the existing hero entrance and its ready event.
    if (window.gsap && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.from('.nav', { y: -16, opacity: 0, duration: .45, clearProps: 'opacity' });
      gsap.from('.hero-lanyard .hero-reveal', { y: 22, opacity: 0, duration: .6, stagger: .09, delay:.12, clearProps: 'all' });
    }
  }
  function tick(now) {
    if (ended) return;
    const dt = Math.min(48, Math.max(0, now - last)); last = now;
    // Pending percentages are estimates, never a promise that assets are ready.
    // A slowly rising ceiling avoids sitting on a resource checkpoint in slow networks.
    const estimate = actualProgress + (99 - actualProgress) * (1 - Math.exp(-(now - started) / 5000));
    const target = ready ? 100 : Math.min(99, estimate);
    const remaining = Math.max(0, target - displayedProgress);
    displayedProgress += Math.min(remaining * (1 - Math.exp(-dt / 100)), dt * .14);
    if (ready && 100 - displayedProgress < .35) {
      displayedProgress = 100; paint();
      // Give the final count one painted frame, with no artificial hold/delay.
      frame = requestAnimationFrame(() => reveal('ready')); return;
    }
    paint(); frame = requestAnimationFrame(tick);
  }
  window.LPHHero = {
    progress(next) {
      if (ended || ready || !Number.isFinite(next)) return;
      // Resource checkpoints only change the actual target; never write UI here.
      actualProgress = Math.max(actualProgress, Math.min(99, Math.max(0, next)));
    },
    finish() {
      if (ended || ready) return;
      actualProgress = 100; ready = true; clearTimeout(timeout);
    },
    fallback() { if (!ended) reveal(timedOut ? 'timeout' : 'fallback'); },
    get ended() { return ended; },
    get timedOut() { return timedOut; },
    get actualProgress() { return actualProgress; },
    get displayedProgress() { return displayedProgress; }
  };
  const timeout = setTimeout(() => {
    if (ended || ready) return;
    timedOut = true;
    window.dispatchEvent(new Event('lph:hero-timeout'));
    // Also works if the hero module itself never executed to install its listener.
    window.LPHHero.fallback();
  }, 10000);
  frame = requestAnimationFrame(tick);
  window.addEventListener('pagehide', event => {
    if (!event.persisted) { clearTimeout(timeout); cancelAnimationFrame(frame); }
  }, { once: true });
})();
