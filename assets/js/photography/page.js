import { AlbumMedia } from './media.js';
﻿import { DriveArchive, albumHref } from './drive-service.js';
import { PhotoLightbox } from './lightbox.js';

const service=new DriveArchive();
const status=document.getElementById('archive-status'),grid=document.getElementById('album-grid');
const albumPage=document.body.dataset.page==='album';
const refreshButton=document.getElementById('archive-refresh'),updateNote=document.getElementById('archive-update-note');
const controls=new AbortController(),cardRecords=new Map(),tileRecords=new Map();
let imageObserver,cardObserver,lightbox=null,mediaGallery=null,run=0,loading=false,disposed=false;
let currentPhotos=[],shown=36,refreshTimer=0,refreshDue=0,hasData=false,deferredRefresh=false;
const interval=Math.max(1000,service.config.cacheTtlMs??300000);
document.body.classList.add('archive-js');
const el=(tag,className,text)=>{const node=document.createElement(tag);if(className)node.className=className;if(text!==undefined)node.textContent=text;return node;};
const cameraIcon=()=>{
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 40 40');svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');svg.setAttribute('aria-hidden','true');
  const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d','M5 12h8l3-5h8l3 5h8v22H5z M28 22a8 8 0 1 1-16 0 8 8 0 0 1 16 0');svg.append(path);return svg;
};
function state(title,description,{retry=false,loading:busy=false}={}){
  status.replaceChildren();status.hidden=false;
  if(busy)status.append(el('span','archive-spinner'));
  else{const mark=el('span','status-mark');mark.append(cameraIcon());status.append(mark,el('h2','',title));}
  status.append(el('p','',description));
  if(retry){const button=el('button','','Thử lại');button.type='button';button.addEventListener('click',()=>load({force:true}),{once:true});status.append(button);}
}
function showError(error){
  if(error.code==='cancelled')return;
  if(error.code==='configuration')state('Kho ảnh đang được sắp xếp.','Những hành trình và câu chuyện sẽ sớm có mặt tại đây.');
  else if(['not-published','not-found'].includes(error.code))state('Album chưa được mở.','Album này chưa được công khai hoặc đường dẫn đã thay đổi. Bạn có thể trở về My Albums để xem những bộ ảnh khác.');
  else if(error.code==='permission')state('Chưa thể mở kho ảnh.','Kho ảnh tạm thời chưa truy cập được. Vui lòng thử lại sau.',{retry:true});
  else state('Một chút gián đoạn.','Chưa thể tải ảnh lúc này. Kiểm tra kết nối và thử lại nhé.',{retry:true});
}
imageObserver=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){imageObserver.unobserve(entry.target);entry.target.loadArchiveImage?.();}},{rootMargin:'250px'});
cardObserver=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){entry.target.classList.add('is-visible');cardObserver.unobserve(entry.target);}},{threshold:.05});
const photoVersion=file=>`${file.id}:${file.modifiedTime||''}`;
function photoImage(file,container,{cover=false}={}){
  const image=el('img');image.alt=cover?'Ảnh bìa '+file.name:file.name;image.loading='lazy';image.decoding='async';image.archiveFile=file;
  if(!cover){image.width=file.imageMediaMetadata?.width||4;image.height=file.imageMediaMetadata?.height||3;}
  container.append(image);let busy=false;
  image.loadArchiveImage=async(force=false)=>{
    if(busy)return;busy=true;image.hidden=false;container.querySelector('.image-error')?.remove();
    let failure;
    for(const mode of [{refresh:force},{refresh:true},{original:true}]){
      try{image.src=await service.image(image.archiveFile,cover?1000:1200,mode);await image.decode();failure=null;break;}
      catch(error){failure=error;if(['permission','not-found','cancelled'].includes(error.code))break;}
    }
    busy=false;if(!image.isConnected)return;
    if(!failure){
      image.classList.add('is-loaded');container.querySelector('.album-cover-empty')?.remove();
      if(!cover)container.style.aspectRatio=`${image.naturalWidth} / ${image.naturalHeight}`;
    }else{
      image.hidden=true;
      if(cover)coverEmpty(container,'Ảnh bìa chưa tải được');
      else container.append(el('span','image-error','Ảnh chưa tải được. Mở ảnh để thử lại.'));
    }
  };
  imageObserver.observe(image);return image;
}
function coverEmpty(container,label='Chưa có ảnh bìa'){
  if(container.querySelector('.album-cover-empty'))return;
  const empty=el('span','album-cover-empty');empty.append(cameraIcon(),el('span','',label));container.append(empty);
}
function discardImage(image){if(image)imageObserver.unobserve(image);image?.remove();}
function cards(albums,heading='h2'){
  grid.hidden=!albums.length;const ids=new Set(albums.map(f=>f.id));
  for(const[id,record]of cardRecords)if(!ids.has(id)){discardImage(record.image);cardObserver.unobserve(record.card);record.card.remove();cardRecords.delete(id);}
  albums.forEach((album,i)=>{
    let record=cardRecords.get(album.id);
    if(!record){
      const card=el('a','album-card');card.style.setProperty('--card-delay',`${Math.min(i%6,5)*55}ms`);
      const media=el('div','album-card-media'),arrow=el('span','album-card-arrow','↗');arrow.setAttribute('aria-hidden','true');media.append(arrow);
      const info=el('div','album-card-info'),title=el(heading);info.append(title);card.append(media,info);
      record={card,media,info,title,coverVersion:null,image:null};cardRecords.set(album.id,record);cardObserver.observe(card);coverEmpty(media,'Đang tải ảnh bìa…');
    }
    record.card.dataset.albumId=album.id;record.card.href=albumHref(album);record.card.setAttribute('aria-label',`Mở album ${album.name}`);record.title.textContent=album.name;
    if(grid.children[i]!==record.card)grid.insertBefore(record.card,grid.children[i]||null);
    applyAlbum(album);
  });
}
function applyAlbum(album){
  const record=cardRecords.get(album.id);if(!record)return;
  if(album.cover){
    const version=photoVersion(album.cover);
    if(record.coverVersion!==version){discardImage(record.image);record.media.querySelector('.album-cover-empty')?.remove();record.image=photoImage(album.cover,record.media,{cover:true});record.coverVersion=version;}
    else if(record.image)record.image.archiveFile=album.cover;
  }
  if(Number.isFinite(album.count)){
    let count=record.info.querySelector('.album-card-count');if(!count){count=el('span','album-card-count');record.info.append(count);}count.textContent=`${album.count} ảnh${album.mediaCount ? ` · ${album.mediaCount} media` : ''}`;
  }
  if(album.unavailable){
    discardImage(record.image);record.image=null;record.coverVersion=null;record.info.querySelector('.album-card-count')?.remove();record.media.querySelector('.album-cover-empty')?.remove();coverEmpty(record.media,'Ảnh bìa chưa tải được');
  }else if(!album.loading&&!album.cover){
    discardImage(record.image);record.image=null;record.coverVersion=null;record.media.querySelector('.album-cover-empty')?.remove();coverEmpty(record.media);
  }
}
function hydrateAlbums(albums,ticket){
  for(const folder of albums)service.summarize(folder,cover=>{if(ticket===run)applyAlbum({...folder,cover,loading:true});})
    .then(album=>{if(ticket===run)applyAlbum(album);})
    .catch(error=>{if(error.code!=='cancelled'&&ticket===run)applyAlbum({...folder,loading:false,unavailable:true});});
}
function breadcrumbs(path){
  const nav=document.getElementById('album-breadcrumbs');nav.replaceChildren();nav.hidden=path.length<2;
  path.forEach((folder,i)=>{if(i)nav.append(el('span','','/'));if(i===path.length-1){const label=el('span','',folder.name);label.setAttribute('aria-current','page');nav.append(label);}else{const link=el('a','',folder.name);link.href=albumHref(folder);nav.append(link);}});
}
function renderTiles(){
  const container=document.getElementById('photo-gallery'),more=document.getElementById('load-more'),photos=currentPhotos.slice(0,shown),ids=new Set(photos.map(f=>f.id));
  for(const[id,record]of tileRecords)if(!ids.has(id)){discardImage(record.image);cardObserver.unobserve(record.button);record.button.remove();tileRecords.delete(id);}
  photos.forEach((photo,i)=>{
    let record=tileRecords.get(photo.id);
    if(!record){
      const button=el('button','photo-tile');button.type='button';button.dataset.photoId=photo.id;button.style.aspectRatio=`${photo.imageMediaMetadata?.width||4} / ${photo.imageMediaMetadata?.height||3}`;
      button.addEventListener('click',()=>{const index=currentPhotos.findIndex(f=>f.id===photo.id);if(index>=0)lightbox.openPhoto(currentPhotos,index,button);},{signal:controls.signal});
      record={button,image:photoImage(photo,button),version:photoVersion(photo)};tileRecords.set(photo.id,record);cardObserver.observe(button);
    }else if(record.version!==photoVersion(photo)){
      discardImage(record.image);record.button.querySelector('.image-error')?.remove();record.image=photoImage(photo,record.button);record.version=photoVersion(photo);
    }else record.image.archiveFile=photo;
    record.button.setAttribute('aria-label',`Xem ảnh ${photo.name}`);
    if(container.children[i]!==record.button)container.insertBefore(record.button,container.children[i]||null);
  });
  more.hidden=shown>=currentPhotos.length;
  more.textContent=`Xem thêm ảnh (${Math.max(0,currentPhotos.length-shown)} ảnh còn lại)`;
}
function gallery(photos,preserve=false){
  currentPhotos=photos;shown=preserve?Math.max(36,Math.min(shown,photos.length)):36;
  document.getElementById('photo-section').hidden=!photos.length;document.getElementById('photo-count').textContent=`${photos.length} ảnh`;
  lightbox ||= new PhotoLightbox(document.getElementById('photo-lightbox'),service);renderTiles();
}
document.getElementById('load-more')?.addEventListener('click',()=>{shown=Math.min(shown+36,currentPhotos.length);renderTiles();},{signal:controls.signal});
function arm(delay=interval){
  clearTimeout(refreshTimer);refreshDue=Date.now()+delay;
  if(!disposed&&!document.hidden)refreshTimer=setTimeout(()=>refresh(),delay);
}
function refresh(){
  if(disposed||document.hidden)return;
  if(lightbox?.open||mediaGallery?.playing){deferredRefresh=true;arm(15000);return;}
  deferredRefresh=false;
  load({background:hasData,force:true});
}
async function load({background=false,force=false}={}){
  if(loading||disposed)return;
  loading=true;const ticket=++run;clearTimeout(refreshTimer);refreshButton.disabled=true;refreshButton.classList.add('is-refreshing');
  if(force)service.invalidate();
  if(!background)state('','Đang mở kho ảnh…',{loading:true});
  try{
    if(albumPage){
      const params=new URLSearchParams(location.search),id=params.get('id');
      if(!id){state('Bạn muốn xem album nào?','Trở về My Albums để chọn một bộ ảnh.');return;}
      const data=await service.album(id,params.get('resourcekey')||'',{includeSummaries:false});if(ticket!==run)return;
      document.title=data.folder.name+' | Lê Phi Hà';
      document.querySelector('meta[property="og:title"]').content=document.title;
      document.querySelector('meta[name="twitter:title"]').content=document.title;
      const seoDescription=`Khám phá album ${data.folder.name} trong kho ảnh của Lê Phi Hà, lưu giữ những khoảnh khắc, hành trình và câu chuyện qua ống kính.`;
      for(const selector of ['meta[name="description"]','meta[property="og:description"]','meta[name="twitter:description"]'])document.querySelector(selector).content=seoDescription;
      document.getElementById('album-title').textContent=data.folder.name;
      document.getElementById('album-description').textContent=`${data.photos.length} ảnh${data.albums.length?' · '+data.albums.length+' album con':''}`;
      if(data.media.length)document.getElementById('album-description').textContent+=` · ${data.media.length} audio / video`;
      breadcrumbs(data.path);document.getElementById('subalbums').hidden=!data.albums.length;document.getElementById('subalbums-count').textContent=`${data.albums.length} album`;
      cards(data.albums,'h3');gallery(data.photos,background);hydrateAlbums(data.albums,ticket);
      mediaGallery ||= new AlbumMedia(service,cardObserver);mediaGallery.render(data.media);
      if(data.photos.length||data.albums.length||data.media.length)status.hidden=true;else state('Một trang mới, đang chờ được kể.','Album này chưa có ảnh. Hãy ghé lại sau nhé.');
    }else{
      const albums=(await service.rootAlbums()).map(folder=>({...folder,loading:true}));if(ticket!==run)return;
      const total=document.getElementById('archive-total');total.hidden=false;total.textContent=`${albums.length} album`;
      cards(albums);hydrateAlbums(albums,ticket);
      if(albums.length)status.hidden=true;else state('Những câu chuyện đang được sắp xếp.','Các album công khai sẽ xuất hiện tại đây khi sẵn sàng.');
    }
    hasData=true;document.body.dataset.archiveUpdatedAt=String(Date.now());updateNote.textContent='Cập nhật '+new Intl.DateTimeFormat('vi-VN',{hour:'2-digit',minute:'2-digit'}).format(new Date());
  }catch(error){
    if(ticket!==run)return;
    if(background&&!['permission','not-published','not-found'].includes(error.code))updateNote.textContent='Chưa thể cập nhật. Bạn có thể thử lại.';
    else{
      cards([]);if(albumPage){lightbox?.close();gallery([]);mediaGallery?.render([]);document.getElementById('subalbums').hidden=true;}showError(error);hasData=false;
    }
  }finally{
    if(ticket===run){loading=false;refreshButton.disabled=false;refreshButton.classList.remove('is-refreshing');arm();}
  }
}
refreshButton.addEventListener('click',()=>load({background:hasData,force:true}),{signal:controls.signal});
document.addEventListener('visibilitychange',()=>{if(document.hidden)clearTimeout(refreshTimer);else if(Date.now()>=refreshDue)refresh();else{clearTimeout(refreshTimer);refreshTimer=setTimeout(refresh,Math.max(0,refreshDue-Date.now()));}},{signal:controls.signal});
document.getElementById('photo-lightbox')?.addEventListener('lph:lightbox-close',()=>{if(deferredRefresh||Date.now()>=refreshDue)refresh();},{signal:controls.signal});
window.addEventListener('pageshow',e=>{if(e.persisted&&Date.now()>=refreshDue)refresh();},{signal:controls.signal});
window.addEventListener('pagehide',e=>{if(!e.persisted){disposed=true;run++;clearTimeout(refreshTimer);controls.abort();imageObserver.disconnect();cardObserver.disconnect();lightbox?.dispose();mediaGallery?.dispose();service.dispose();}},{once:true});
load();
