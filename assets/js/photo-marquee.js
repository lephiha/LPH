(() => {
  const work = document.querySelector('#work');
  const contact = document.querySelector('#contact');
  if (!work || !contact || document.querySelector('#photo-marquee')) return;
  const photos = [
    ['1.jpeg', 'Ảnh nhiếp ảnh 1'], ['2.JPG', 'Ảnh nhiếp ảnh 2'], ['3.JPG', 'Ảnh nhiếp ảnh 3'],
    ['4.JPG', 'Ảnh nhiếp ảnh 4'], ['5.jpg', 'Ảnh nhiếp ảnh 5'], ['6.jpeg', 'Ảnh nhiếp ảnh 6'], ['7.jpeg', 'Ảnh nhiếp ảnh 7'], ['8.JPG', 'Ảnh nhiếp ảnh 8'], ['9.jpeg', 'Ảnh nhiếp ảnh 9']
  ];
  const render = () => photos.map(([file, alt]) => `<img class="photo-marquee__image" src="assets/images/river_img/${file}" alt="${alt}" loading="lazy">`).join('');
  const section = document.createElement('section');
  section.id = 'photo-marquee';
  section.className = 'photo-marquee';
  section.innerHTML = `<div class="photo-marquee__viewport"><div class="photo-marquee__track"><div class="photo-marquee__set">${render()}</div><div class="photo-marquee__set" aria-hidden="true">${render()}</div></div></div>`;
  contact.parentNode.insertBefore(section, contact);
})();
