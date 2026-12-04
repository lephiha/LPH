// Build-time component: every page retains real links in its initial HTML.
export function navigation(page='home'){
  const home=page==='home',active=page==='projects'?'work':home?'home':'photography';
  const items=[['home','Home',home?'#top':'index.html#top'],['about','About',home?'#about':'index.html#about'],['work','Work',home?'#work':'index.html#work'],['photography','Photography','photography.html'],['cv','CV ↗','https://lephiha.github.io/Web_CV_LePhiHa/'],['contact','Contact',home?'#contact':'index.html#contact']];
  return `<header class="nav site-nav" data-nav-page="${page}"><button class="menu-toggle" type="button" aria-label="Mở menu" aria-expanded="false" aria-controls="site-navigation"><span></span><span></span></button><nav id="site-navigation" aria-label="Điều hướng chính"><i class="nav-indicator" aria-hidden="true"></i>${items.map(([key,label,href])=>`<a data-nav-key="${key}" href="${href}"${key==='cv'?' class="external" target="_blank" rel="noopener noreferrer" title="Open CV"':key===active?` class="active" aria-current="${home?'location':'page'}"`:''}>${label}</a>`).join('')}</nav></header>`;
}
