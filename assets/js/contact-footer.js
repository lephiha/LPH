(() => {
  const wordmark = '<img src="assets/images/logo.png" alt="Lê Phi Hà"><span>Lê Phi <em>Hà</em></span>';
  const headerLogo = document.querySelector('.nav .logo');
  if (headerLogo) { headerLogo.classList.add('logo-wordmark'); headerLogo.href = 'index.html#top'; headerLogo.innerHTML = wordmark; }
  const contact = document.querySelector('#contact');
  if (contact) {
    contact.innerHTML = `<h2 class="contact-section-title" id="contact-title">Liên hệ</h2>
      <div class="section-head"><span class="eyebrow">05 — KẾT NỐI CÙNG PHI HÀ</span><span class="section-index">05 / 05</span></div>
      <div class="contact-grid">
        <div class="contact-left">
          <div class="contact-links">
            <a class="contact-link-item" href="tel:+84392405600"><span class="contact-link-icon">☎</span><span class="contact-link-content"><small>Điện thoại</small><strong>0392 405 600</strong></span><span class="contact-link-arrow">↗</span></a>
            <div class="contact-link-item"><span class="contact-link-icon">⌖</span><span class="contact-link-content"><small>Địa chỉ</small><strong>Triều Khúc, Hà Nội, Việt Nam</strong></span></div>
            <a class="contact-link-item" href="mailto:phihasky@gmail.com"><span class="contact-link-icon">@</span><span class="contact-link-content"><small>Email</small><strong>phihasky@gmail.com</strong></span><span class="contact-link-arrow">↗</span></a>
            <a class="contact-link-item" href="https://www.facebook.com/le.phi.ha.2025" target="_blank" rel="noopener noreferrer"><span class="contact-link-icon">f</span><span class="contact-link-content"><small>Facebook</small><strong>le.phi.ha.2025</strong></span><span class="contact-link-arrow">↗</span></a>
            <a class="contact-link-item" href="https://github.com/lephiha" target="_blank" rel="noopener noreferrer"><span class="contact-link-icon">GH</span><span class="contact-link-content"><small>GitHub</small><strong>github.com/lephiha</strong></span><span class="contact-link-arrow">↗</span></a>
          </div>
        </div>
        <div class="contact-map-card contact-map-card--map"><span class="contact-map-label">ĐỊA ĐIỂM LÀM VIỆC</span><div class="contact-map-frame"><iframe title="Bản đồ khu vực Triều Khúc, Hà Nội" loading="lazy" src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3725.3073435042597!2d105.79861747587147!3d20.98031368943965!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3135acc3a01ad88f%3A0xbb13e27d05f253d6!2zMTE4IMSQLiBUw6JuIFRyaeG7gXUsIFTDom4gVHJp4buBdSwgVGhhbmggVHLDrCwgSMOgIE7hu5lpLCBWaeG7h3QgTmFt!5e0!3m2!1svi!2s!4v1732386482313!5m2!1svi!2s"></iframe></div><p>Triều Khúc, Hà Nội, Việt Nam</p><a class="contact-cta" href="mailto:phihasky@gmail.com">Gửi email cho tôi <span>↗</span></a></div>
      </div>`;
  }

  const footer = document.querySelector('.footer');
  if (footer) footer.innerHTML = `<div class="footer-brand"><a class="logo logo-wordmark" href="#top">${wordmark}</a></div><nav class="footer-links" aria-label="Điều hướng chân trang"><a href="#top">Home</a><a href="#about">About</a><a href="#work">Projects</a><a href="photography.html">Photography</a><a href="#contact">Contact</a></nav><div class="footer-meta"><div class="footer-socials"><a href="https://www.facebook.com/le.phi.ha.2025" target="_blank" rel="noopener noreferrer">Facebook ↗</a><a href="https://github.com/lephiha" target="_blank" rel="noopener noreferrer">GitHub ↗</a></div><p>© 2026 Lê Phi Hà</p><a href="#top" class="top">Back to top ↑</a></div>`;
})();

const contactMap = document.querySelector('.contact-map-frame iframe');
if (contactMap) {
  contactMap.src = 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d4622.678497050527!2d105.79865657599765!3d20.980347889438214!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3135acc3a0155f31%3A0x676c2018a9fa7c12!2zMTE4IMSQLiBUw6JuIFRyaeG7gXUsIFRyaeG7gXUgS2jDumMsIFRoYW5oIExp4buHdCwgSMOgIE7hu5lpLCBWaeG7h3QgTmFt!5e1!3m2!1svi!2s!4v1791542965132!5m2!1svi!2s';
  contactMap.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
}

const mapUrl = 'https://www.google.com/maps/search/?api=1&query=Triều%20Khúc%2C%20Hà%20Nội%2C%20Việt%20Nam';
const addressCard = [...document.querySelectorAll('.contact-link-item')].find((item) => item.textContent.includes('Địa chỉ'));
if (addressCard && addressCard.tagName !== 'A') {
  const link = document.createElement('a');
  link.className = addressCard.className;
  link.href = mapUrl;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.innerHTML = `${addressCard.innerHTML}<span class="contact-link-arrow">↗</span>`;
  addressCard.replaceWith(link);
}
const mapFrame = document.querySelector('.contact-map-frame');
if (mapFrame && !mapFrame.querySelector('.contact-map-link')) {
  const link = document.createElement('a');
  link.className = 'contact-map-link';
  link.href = mapUrl;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.textContent = 'Mở trong Google Maps ↗';
  mapFrame.append(link);
}

document.querySelectorAll('.contact-cta').forEach((link) => {
  link.href = 'https://mail.google.com/mail/?view=cm&fs=1&to=phihasky@gmail.com&su=Li%C3%AAn%20h%E1%BB%87%20c%C3%B4ng%20vi%E1%BB%87c';
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
});
