// Shared markup keeps static, crawlable project HTML aligned with the live UI.
const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const social=(label,url,description)=>url?`<a class="project-card__icon" href="${escape(url)}" target="_blank" rel="noopener noreferrer" aria-label="${escape(description)}" title="${escape(description)}">${label}</a>`:'';
export function projectCards(projects,heading='h3'){
  const tag=heading==='h2'?'h2':'h3';
  return projects.map(p=>`<article class="project-card"><div class="project-card__media"><img src="${escape(p.image)}" alt="${escape(p.title)}" loading="lazy">${p.websiteUrl?`<a class="project-card__media-link" href="${escape(p.websiteUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Mở ${escape(p.websiteLabel)}">↗</a>`:''}</div><div class="project-card__body"><div class="project-card__tags"><span>${escape(p.category)}</span>${p.tags.map(tag=>`<span>${escape(tag)}</span>`).join('')}</div><${tag} class="project-card__title">${escape(p.title)}</${tag}><p class="project-card__description">${escape(p.description)}</p><div class="project-card__links">${p.websiteUrl?`<a class="project-card__website" href="${escape(p.websiteUrl)}" target="_blank" rel="noopener noreferrer">${escape(p.websiteLabel)} ↗</a>`:''}<div class="project-card__socials">${social('GH',p.githubUrl,'GitHub của Lê Phi Hà')}${social('f',p.facebookUrl,'Facebook của Lê Phi Hà')}</div></div></div></article>`).join('');
}
export function featuredWork(projects){
  const selected=[...projects].filter(p=>p.featured).sort((a,b)=>a.order-b.order).slice(0,4);
  return `<div class="section-head"><span class="eyebrow">03 — DỰ ÁN TIÊU BIỂU</span><span class="section-index">02 / 05</span></div><div class="work-intro"><h2 class="display">Những sản phẩm<br><em>và dự án</em></h2><p class="body-copy">Các dự án phần mềm và hoạt động nhiếp ảnh tôi đã thực hiện</p></div><div class="project-directory-home">${projectCards(selected)}</div><a class="text-link projects-cta" href="projects.html">Xem tất cả dự án <span>↗</span></a>`;
}
