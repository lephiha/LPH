// Shared markup keeps static, crawlable project HTML aligned with the live UI.
const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const social=(label,description)=>`<button type="button" class="project-card__icon" data-project-open aria-label="${escape(description)}" title="${escape(description)}">${label}</button>`;
export function projectCards(projects,heading='h3'){
  const tag=heading==='h2'?'h2':'h3';
  return projects.map(p=>{
    const website=(p.links||[]).find(link=>link.type==='website'&&link.public===true),profiles=(p.links||[]).filter(link=>link.type==='profile'&&link.public===true);
    return `<article class="project-card" id="project-${escape(p.slug)}" data-project-id="${escape(p.id)}"><div class="project-card__media"><img src="${escape(p.coverImage)}" alt="${escape(p.title)}" loading="lazy"><button type="button" class="project-card__media-link" data-project-open aria-label="Xem chi tiết ${escape(p.title)}">↗</button></div><div class="project-card__body"><div class="project-card__tags"><span>${escape(p.category)}</span>${(p.cardTechnologies||p.technologies||[]).map(tag=>`<span>${escape(tag)}</span>`).join('')}</div><${tag} class="project-card__title"><button type="button" class="project-card__name" data-project-open>${escape(p.title)}</button></${tag}><p class="project-card__description">${escape(p.shortDescription)}</p><div class="project-card__links">${website?`<button type="button" class="project-card__website" data-project-open>${escape(website.cardLabel||website.label)} ↗</button>`:''}<div class="project-card__socials">${profiles.map(link=>social(link.url.includes('github.com')?'GH':'f','Xem chi tiết '+p.title+' — '+link.label)).join('')}</div></div></div></article>`;
  }).join('');
}
export function featuredProjects(projects){
  const rank=project=>Number.isFinite(project.featuredOrder)?project.featuredOrder:Infinity;
  return projects.filter(project=>project.featured===true).sort((a,b)=>rank(a)-rank(b)||(a.order??0)-(b.order??0)).slice(0,4);
}
export function featuredWork(projects){
  const selected=featuredProjects(projects);
  return `<div class="section-head"><span class="eyebrow">03 — DỰ ÁN TIÊU BIỂU</span><span class="section-index">02 / 05</span></div><div class="work-intro"><h2 class="display">Những sản phẩm<br><em>và dự án</em></h2><p class="body-copy">Các dự án phần mềm và hoạt động nhiếp ảnh tôi đã thực hiện</p></div><div class="project-directory-home">${projectCards(selected)}</div><a class="text-link projects-cta" href="projects.html">Xem tất cả dự án <span>↗</span></a>`;
}
