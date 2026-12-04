(() => {
  const nav = document.querySelector('.nav');
  const menu = document.querySelector('.menu-toggle');
  if (menu && nav) menu.addEventListener('click', () => { const open = nav.classList.toggle('open'); menu.setAttribute('aria-expanded', String(open)); });
  const onScroll = () => nav?.classList.toggle('scrolled', window.scrollY > 24);
  onScroll(); window.addEventListener('scroll', onScroll, { passive: true });

  const work = document.querySelector('#work');
  if (work) Promise.all([import('./data.js'),import('./project-markup.js')]).then(([{projects},{featuredWork}])=>{work.innerHTML=featuredWork(projects);});

  if (window.gsap && window.ScrollTrigger && !matchMedia('(prefers-reduced-motion: reduce)').matches) { gsap.registerPlugin(ScrollTrigger); if (!document.querySelector('.hero-lanyard')) gsap.from('.nav', { y: -18, opacity: 0, duration: .55 }); gsap.utils.toArray('.reveal').forEach(el => { if (!el.closest('.hero')) gsap.from(el, { y: 25, opacity: 0, duration: .7, scrollTrigger: { trigger: el, start: 'top 86%', once: true } }); }); }
})();

// Contact/Footer layout override: card liên hệ bên trái và panel thông tin bên phải
(() => {
  const contact = document.querySelector('#contact');
  if (contact) {
    contact.innerHTML = `
      <div class="section-head"><span class="eyebrow">05 — KẾT NỐI CÙNG PHI HÀ</span><span class="section-index">05 / 05</span></div>
      <div class="contact-grid">
        <div class="contact-left">
          <div class="contact-links">
            <a class="contact-link-item" href="tel:+84392405600"><span class="contact-link-icon">☎</span><span class="contact-link-content"><small>Điện thoại</small><strong>0392 405 600</strong></span><span class="contact-link-arrow">↗</span></a>
            <a class="contact-link-item" href="mailto:phihasky@gmail.com"><span class="contact-link-icon">@</span><span class="contact-link-content"><small>Email</small><strong>phihasky@gmail.com</strong></span><span class="contact-link-arrow">↗</span></a>
            <a class="contact-link-item" href="https://www.facebook.com/le.phi.ha.2025" target="_blank" rel="noopener noreferrer"><span class="contact-link-icon">f</span><span class="contact-link-content"><small>Facebook</small><strong>le.phi.ha.2025</strong></span><span class="contact-link-arrow">↗</span></a>
            <a class="contact-link-item" href="https://github.com/lephiha" target="_blank" rel="noopener noreferrer"><span class="contact-link-icon">GH</span><span class="contact-link-content"><small>GitHub</small><strong>github.com/lephiha</strong></span><span class="contact-link-arrow">↗</span></a>
          </div>
        </div>
        <div class="contact-map-card"><span class="contact-map-label">KẾT NỐI</span><div class="contact-map-mark">✦</div><h2>Luôn sẵn sàng<br><em>trao đổi</em></h2><p>Dù là một dự án phần mềm, website hay một buổi chụp ảnh, tôi luôn sẵn sàng lắng nghe và trao đổi</p><a class="contact-cta" href="mailto:phihasky@gmail.com">Gửi email cho tôi <span>↗</span></a></div>
      </div>`;
  }
  const footer = document.querySelector('.footer');
  if (footer) footer.innerHTML = `<div class="footer-brand"><a class="logo" href="#top">LÊ PHI HÀ</a></div><nav class="footer-links" aria-label="Điều hướng chân trang"><a href="#top">Home</a><a href="#about">About</a><a href="#work">Projects</a><a href="photography.html">Photography</a><a href="#contact">Contact</a></nav><div class="footer-meta"><div class="footer-socials"><a href="https://www.facebook.com/le.phi.ha.2025" target="_blank" rel="noopener noreferrer">Facebook ↗</a><a href="https://github.com/lephiha" target="_blank" rel="noopener noreferrer">GitHub ↗</a></div><p>© 2026 Lê Phi Hà</p><a href="#top" class="top">Back to top ↑</a></div>`;
})();

(() => {
  const contact = document.querySelector('#contact');
  if (contact) {
    contact.innerHTML = `
      <div class="section-head"><span class="eyebrow">05 — LIÊN HỆ</span><span class="section-index">05 / 05</span></div>
      <div class="contact-layout">
        <div class="contact-intro">
          <h2 class="display reveal">Có ý tưởng gì<br><em>muốn cùng thực hiện?</em></h2>
          <p class="contact-description reveal">Dù là một dự án phần mềm, website hay một buổi chụp ảnh, tôi luôn sẵn sàng lắng nghe và trao đổi</p>
          <a class="contact-cta reveal" href="mailto:phihasky@gmail.com">Gửi email cho tôi <span>↗</span></a>
        </div>
        <div class="contact-details reveal">
          <a href="mailto:phihasky@gmail.com"><span>Email</span><strong>phihasky@gmail.com</strong></a>
          <a href="tel:+84392405600"><span>Điện thoại</span><strong>0392 405 600</strong></a>
          <a href="https://www.facebook.com/le.phi.ha.2025" target="_blank" rel="noopener noreferrer"><span>Facebook</span><strong>le.phi.ha.2025 ↗</strong></a>
          <a href="https://github.com/lephiha" target="_blank" rel="noopener noreferrer"><span>GitHub</span><strong>github.com/lephiha ↗</strong></a>
        </div>
      </div>`;
  }

  const footer = document.querySelector('.footer');
  if (footer) {
    footer.innerHTML = `
      <div class="footer-brand"><a class="logo" href="#top">LÊ PHI HÀ</a><p>Software Engineer × Photographer</p></div>
      <nav class="footer-links" aria-label="Điều hướng chân trang"><a href="#top">Home</a><a href="#about">About</a><a href="#work">Projects</a><a href="photography.html">Photography</a><a href="#contact">Contact</a></nav>
      <div class="footer-meta"><div class="footer-socials"><a href="https://www.facebook.com/le.phi.ha.2025" target="_blank" rel="noopener noreferrer">Facebook ↗</a><a href="https://github.com/lephiha" target="_blank" rel="noopener noreferrer">GitHub ↗</a></div><p>© 2026 Lê Phi Hà</p><a href="#top" class="top">Back to top ↑</a></div>`;
  }
})();
