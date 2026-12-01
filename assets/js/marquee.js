(() => {
  const about = document.querySelector('#about');
  if (!about || document.querySelector('#brand-marquee')) return;
  document.querySelectorAll('.bridge, .craft').forEach((section) => section.remove());
  const brands = ['TOSY Robotics', 'Hiến Tài Media', 'Maneki Travel', 'Ketoan One', 'Bananas Software', 'FitX', 'Core+'];
  const items = brands.map((brand) => `<span class="brand-marquee__item">${brand}</span><span class="brand-marquee__separator" aria-hidden="true"><img src="assets/images/logo.png" alt=""></span>`).join('');
  const section = document.createElement('section');
  section.id = 'brand-marquee';
  section.className = 'brand-marquee';
  section.innerHTML = `<div class="brand-marquee__label">ĐỒNG HÀNH CÙNG TÔI</div><div class="brand-marquee__viewport"><div class="brand-marquee__track"><div class="brand-marquee__set">${items}</div><div class="brand-marquee__set" aria-hidden="true">${items}</div></div></div>`;
  about.parentNode.insertBefore(section, about);
})();
