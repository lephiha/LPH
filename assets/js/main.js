(() => {
  const nav = document.querySelector('.nav');
  const menu = document.querySelector('.menu-toggle');
  if (menu && nav) menu.addEventListener('click', () => { const open = nav.classList.toggle('open'); menu.setAttribute('aria-expanded', String(open)); });
  const onScroll = () => nav?.classList.toggle('scrolled', window.scrollY > 24);
  onScroll(); window.addEventListener('scroll', onScroll, { passive: true });

  const copy = document.querySelector('.hero-copy');
  const visual = document.querySelector('.hero-visual');
  if (copy && visual) {
    const slides = [
      { label: '01 — GIỚI THIỆU', title: ['LÊ', 'PHI', '<span class="accent-word">HÀ</span>'], subtitle: 'Fullstack Developer — Software Engineer<br>Photographer — Media Creator', description: 'Đam mê công nghệ, yêu thích sáng tạo và ghi lại những khoảnh khắc qua ống kính', image: 'assets/images/slider1.jpeg', status: 'Giới thiệu' },
      { label: '02 — CÔNG NGHỆ & NHIẾP ẢNH', title: ['LẬP TRÌNH', 'NHIẾP ẢNH', ''], subtitle: '', description: '', image: 'assets/images/slider2.JPG', status: 'Lập trình & Nhiếp ảnh' },
      { label: '03 — NGOÀI CÔNG VIỆC', title: ['SỐNG VỚI', '<span class="accent-word">ĐAM MÊ</span>', ''], subtitle: 'Âm nhạc, trải nghiệm và những điều giản dị', description: '', image: 'assets/images/slider3.JPG', status: 'Ngoài công việc' },
    ];
    const image = visual.querySelector('img'); const lines = [...copy.querySelectorAll('h1 .line')]; const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches; let active = 0;
    const status = copy.querySelector('.hero-slide-status') || (() => { const el = document.createElement('div'); el.className = 'hero-slide-status'; copy.append(el); return el; })();
    const apply = (slide) => { copy.dataset.slide = String(active); copy.querySelector('.eyebrow').textContent = slide.label; copy.querySelector('.kicker').innerHTML = active === 1 ? '<div class="hero-support"><div><strong>Lập trình</strong>Biến ý tưởng thành sản phẩm số và giải quyết những bài toán thực tế</div><div><strong>Nhiếp ảnh</strong>Lưu giữ khoảnh khắc và kể chuyện qua từng khung hình</div></div>' : slide.subtitle; lines.forEach((line, i) => { line.innerHTML = slide.title[i] || ''; line.hidden = !slide.title[i]; line.classList.toggle('diagonal-name', active === 0); }); copy.querySelector('.hero-description').innerHTML = slide.description; image.src = slide.image; image.alt = slide.label; status.innerHTML = `<strong>${String(active + 1).padStart(2, '0')} / 03</strong><i></i><span>${slide.status}</span>`; };
    const show = (next) => { active = (next + slides.length) % slides.length; copy.classList.remove('hero-changing'); visual.classList.remove('hero-changing'); void copy.offsetWidth; copy.classList.add('hero-changing'); visual.classList.add('hero-changing'); apply(slides[active]); };
    let heroTimeline;
    const animateHero = () => {
      const secondary = [copy.querySelector('.kicker'), copy.querySelector('.hero-description'), copy.querySelector('.hero-actions'), status];
      const frame = visual.querySelector('.hero-image-frame');
      heroTimeline?.kill();
      if (reduced || !window.gsap) { window.gsap?.set([...lines, image, visual, frame, ...secondary], { clearProps: 'all', autoAlpha: 1, x: 0, y: 0, scale: 1 }); return; }
      const visibleLines = lines.filter((line) => !line.hidden);
      gsap.set([...lines, image, visual, frame, ...secondary], { clearProps: 'all' });
      gsap.set(visibleLines, { autoAlpha: 0, y: 28 });
      gsap.set([image, visual, ...secondary], { autoAlpha: 0 });
      gsap.set(visual, { x: 60 });
      gsap.set(image, { scale: 1.03 });
      gsap.set(frame, { clipPath: 'inset(0 0 0% 0 round 2.25rem)' });
      heroTimeline = gsap.timeline({ defaults: { ease: 'power3.out' } });
      heroTimeline.to(visibleLines, { y: 0, autoAlpha: 1, duration: .35, stagger: .10 }, 0);
      heroTimeline.to(visual, { x: 0, autoAlpha: 1, duration: .6 }, .55);
      heroTimeline.to(image, { scale: 1, autoAlpha: 1, duration: .6 }, .55);
      heroTimeline.to(secondary, { y: 0, autoAlpha: 1, duration: .4, stagger: .08 }, .95);
    };
    const showAnimated = (next) => { active = (next + slides.length) % slides.length; heroTimeline?.kill(); apply(slides[active]); animateHero(); };
    apply(slides[0]); animateHero(); if (!reduced) setInterval(() => showAnimated(active + 1), 5000);
  }

  const about = document.querySelector('#about');
  if (about) { about.innerHTML = `<div class="section-head"><span class="eyebrow">02 — VỀ TÔI</span><span class="section-index">01 / 05</span></div><div class="about-grid"><div class="portrait-wrap"><img src="assets/images/avatar.JPG" alt="Chân dung Lê Phi Hà" loading="lazy"></div><div class="about-copy"><h2 class="display">Hai đam mê<br><em>Một hành trình</em></h2><p class="lead">Tôi là Lê Phi Hà, một Fullstack Developer và người làm nhiếp ảnh</p><p class="body-copy">Tôi yêu thích việc xây dựng những sản phẩm công nghệ mang tính ứng dụng thực tế, từ website đến các hệ thống phần mềm và tự động hóa</p><p class="body-copy">Ngoài những dòng code, tôi tìm thấy niềm vui trong nhiếp ảnh và sáng tạo nội dung, nơi tôi có thể lưu giữ khoảnh khắc và kể những câu chuyện bằng hình ảnh</p></div></div>`; }

  const work = document.querySelector('#work');
  if (work) import('./data.js').then(({ projects }) => { const items = projects.filter(p => p.featured).sort((a,b) => a.order-b.order).slice(0, 4); const icon = (value,url,label) => url ? `<a class="project-card__icon" href="${url}" target="_blank" rel="noopener noreferrer" aria-label="${label}" title="${label}">${value}</a>` : ''; work.innerHTML = `<div class="section-head"><span class="eyebrow">03 — DỰ ÁN TIÊU BIỂU</span><span class="section-index">02 / 05</span></div><div class="work-intro"><h2 class="display">Những sản phẩm<br><em>và dự án</em></h2><p class="body-copy">Các dự án phần mềm và hoạt động nhiếp ảnh tôi đã thực hiện</p></div><div class="project-directory-home">${items.map(p => `<article class="project-card"><div class="project-card__media"><img src="${p.image}" alt="${p.title}" loading="lazy">${p.websiteUrl ? `<a class="project-card__media-link" href="${p.websiteUrl}" target="_blank" rel="noopener noreferrer" aria-label="Mở ${p.websiteLabel}">↗</a>` : ''}</div><div class="project-card__body"><div class="project-card__tags"><span>${p.category}</span>${p.tags.map(tag => `<span>${tag}</span>`).join('')}</div><h3 class="project-card__title">${p.title}</h3><p class="project-card__description">${p.description}</p><div class="project-card__links">${p.websiteUrl ? `<a class="project-card__website" href="${p.websiteUrl}" target="_blank" rel="noopener noreferrer">${p.websiteLabel} ↗</a>` : ''}<div class="project-card__socials">${icon('GH',p.githubUrl,'GitHub của Lê Phi Hà')}${icon('f',p.facebookUrl,'Facebook của Lê Phi Hà')}</div></div></div></article>`).join('')}</div><a class="text-link projects-cta" href="projects.html">Xem tất cả dự án <span>↗</span></a>`; });

  if (window.gsap && window.ScrollTrigger && !matchMedia('(prefers-reduced-motion: reduce)').matches) { gsap.registerPlugin(ScrollTrigger); gsap.from('.nav', { y: -18, opacity: 0, duration: .55 }); gsap.utils.toArray('.reveal').forEach(el => { if (!el.closest('.hero')) gsap.from(el, { y: 25, opacity: 0, duration: .7, scrollTrigger: { trigger: el, start: 'top 86%', once: true } }); }); }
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
  if (footer) footer.innerHTML = `<div class="footer-brand"><a class="logo" href="#top">LÊ PHI HÀ<span class="dot">.</span></a></div><nav class="footer-links" aria-label="Điều hướng chân trang"><a href="#top">Home</a><a href="#about">About</a><a href="#work">Projects</a><a href="photography.html">Photography</a><a href="#contact">Contact</a></nav><div class="footer-meta"><div class="footer-socials"><a href="https://www.facebook.com/le.phi.ha.2025" target="_blank" rel="noopener noreferrer">Facebook ↗</a><a href="https://github.com/lephiha" target="_blank" rel="noopener noreferrer">GitHub ↗</a></div><p>© 2026 Lê Phi Hà</p><a href="#top" class="top">Back to top ↑</a></div>`;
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
      <div class="footer-brand"><a class="logo" href="#top">LÊ PHI HÀ<span class="dot">.</span></a><p>Software Engineer × Photographer</p></div>
      <nav class="footer-links" aria-label="Điều hướng chân trang"><a href="#top">Home</a><a href="#about">About</a><a href="#work">Projects</a><a href="photography.html">Photography</a><a href="#contact">Contact</a></nav>
      <div class="footer-meta"><div class="footer-socials"><a href="https://www.facebook.com/le.phi.ha.2025" target="_blank" rel="noopener noreferrer">Facebook ↗</a><a href="https://github.com/lephiha" target="_blank" rel="noopener noreferrer">GitHub ↗</a></div><p>© 2026 Lê Phi Hà</p><a href="#top" class="top">Back to top ↑</a></div>`;
  }
})();

// Nội dung About được giữ trong một flow duy nhất để không ảnh hưởng các section khác
(() => {
  const about = document.querySelector('#about');
  if (about) {
    const label = about.querySelector('.section-head .eyebrow');
    if (label) label.textContent = '02 — GIỚI THIỆU BẢN THÂN';
  }
  const aboutCopy = document.querySelector('#about .about-copy');
  if (!aboutCopy) return;
  aboutCopy.innerHTML = `
    <h2 class="display">Xin chào,<br><em>tôi là Phi Hà</em></h2>
    <p class="lead">Fullstack Developer · Software Engineer · Photographer</p>
    <div class="about-paragraphs">
      <p class="body-copy">Tôi là Lê Phi Hà, tốt nghiệp ngành Công nghệ thông tin tại <strong class="about-school">Học viện Kỹ thuật Mật mã</strong>. Với nền tảng được đào tạo bài bản, tôi tập trung vào phát triển phần mềm, xây dựng ứng dụng web và các hệ thống phục vụ nhu cầu thực tế</p>
      <p class="body-copy">Trong công việc, tôi quan tâm đến cách một sản phẩm được hình thành, từ ý tưởng, thiết kế, lập trình cho đến triển khai và vận hành. Tôi đã và đang tham gia phát triển các hệ thống quản lý, ứng dụng doanh nghiệp và giải pháp tự động hóa</p>
      <p class="body-copy">Bên cạnh công nghệ, nhiếp ảnh và media cũng là một phần quan trọng trong cuộc sống của tôi. Tôi thích ghi lại những khoảnh khắc tự nhiên, khám phá góc nhìn mới và kể những câu chuyện bằng hình ảnh</p>
    </div>
  `;
})();
