import { DRIVE_CONFIG } from './config.js';

export const FOLDER_MIME = 'application/vnd.google-apps.folder';
const FIELDS = 'id,name,mimeType,parents,resourceKey,thumbnailLink,hasThumbnail,size,imageMediaMetadata(width,height),createdTime,modifiedTime';
const validId = value => typeof value === 'string' && /^[A-Za-z0-9_-]{3,200}$/.test(value);
const normalize = value => String(value).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').toLowerCase().trim();
export function albumYear(name) {
  const match = normalize(name).match(/^(?:album[\s_-]*)?((?:19|20)\d{2})$/);
  return match ? Number(match[1]) : null;
}
export function sortAlbums(items) {
  const priority=name=>({'family':0,'playlist nhac':1,'tot nghiep c3':2,'tot nghiep dai hoc':3}[normalize(name)]??4);
  return [...items].sort((a,b) => (albumYear(b.name)||0)-(albumYear(a.name)||0) || priority(a.name)-priority(b.name) || a.name.localeCompare(b.name,'vi',{numeric:true}));
}
// Covers belong to this folder only; recursive traversal below is for counts.
const imageNameOrder = (a,b) => a.name.localeCompare(b.name,'vi',{numeric:true,sensitivity:'base'}) || a.name.localeCompare(b.name,'vi') || a.id.localeCompare(b.id);
const coverName = /^cover\.(?:jpe?g|jpe|jfif|png|apng|webp|avif|gif|bmp|tiff?|heic|heif|svg|ico|jxl)$/i;
function selectAlbumCover(photos) {
  const ordered=[...photos].sort(imageNameOrder);
  return ordered.find(file=>/^cover\.jpg$/i.test(file.name)) || ordered.find(file=>coverName.test(file.name)) || ordered[0] || null;
}
export class DriveError extends Error {
  constructor(code, message, status=0) { super(message); this.name='DriveError'; this.code=code; this.status=status; }
}
export class DriveArchive {
  constructor(config=DRIVE_CONFIG, {fetcher=globalThis.fetch.bind(globalThis), storage}={}) {
    this.config=config;this.fetcher=fetcher;this.storage=storage;
    if(storage===undefined)try{this.storage=globalThis.sessionStorage;}catch{this.storage=null;}
    this.keys=new Map(Object.entries(config.resourceKeys||{}));
    if(config.rootResourceKey)this.keys.set(config.rootFolderId,config.rootResourceKey);
    this.memory=new Map();this.cacheKeys=new Set();this.epoch=0;this.pending=new Map();this.blobs=new Map();this.blobSizes=new Map();this.blobBytes=0;this.queue=[];this.running=0;
    this.controller=new AbortController();
    // New query/publication policy must not reuse the previous filtered metadata.
    this.namespace='lph-drive-v3-all:'+config.rootFolderId+':';
  }
  get configured() { return Boolean(this.config.apiKey && validId(this.config.rootFolderId)); }
  requireConfig() { if(!this.configured)throw new DriveError('configuration','Kho ảnh chưa được kết nối.'); }
  allowed(file, root=false) {
    return Boolean(file && validId(file.id) && (file.mimeType===FOLDER_MIME || (!root && /^(image|audio|video)\//.test(file.mimeType))));
  }
  async accessibleFolders(files) {
    const results=await Promise.all(sortAlbums(files.filter(f=>f.mimeType===FOLDER_MIME&&this.allowed(f,true))).map(async folder=>{
      try{await this.children(folder.id);return folder;}
      catch(error){if(['permission','not-found'].includes(error.code))return null;throw error;}
    }));
    return results.filter(Boolean);
  }

  remember(files) { for(const f of files)if(f.resourceKey)this.keys.set(f.id,f.resourceKey);return files; }
  async cached(key, producer) {
    const scoped=this.namespace+key;this.cacheKeys.add(scoped);
    let entry=this.memory.get(scoped);
    if(!entry)try{entry=JSON.parse(this.storage?.getItem(scoped)||'null');}catch{}
    if(entry&&entry.expires>Date.now()&&Array.isArray(entry.value)&&entry.value.every(f=>f&&validId(f.id)&&typeof f.name==='string'&&typeof f.mimeType==='string'))return this.remember(entry.value);
    if(this.pending.has(scoped))return this.pending.get(scoped);
    const epoch=this.epoch;const promise=(async()=>{const value=await producer();const next={expires:Date.now()+(this.config.cacheTtlMs??300000),value};if(epoch===this.epoch){this.memory.set(scoped,next);try{this.storage?.setItem(scoped,JSON.stringify(next));}catch{}}return this.remember(value);})();
    this.pending.set(scoped,promise);
    try{return await promise;}finally{if(this.pending.get(scoped)===promise)this.pending.delete(scoped);}
  }
  async slot(action) {
    if(this.controller.signal.aborted)throw new DriveError('cancelled','Đã dừng tải.');
    if(this.running >= (this.config.maxConcurrentRequests||4))await new Promise((resolve,reject)=>this.queue.push({resolve,reject}));
    else this.running++;
    if(this.controller.signal.aborted)throw new DriveError('cancelled','Đã dừng tải.');
    try{return await action();}finally{const next=this.queue.shift();if(next)next.resolve();else this.running--;}
  }
  async request(path, params={}, resourceIds=[], binary=false) {
    this.requireConfig();
    const url=new URL('https://www.googleapis.com/drive/v3/files'+path);
    Object.entries(params).forEach(([key,value])=>{if(value!==undefined&&value!=='')url.searchParams.set(key,String(value));});
    return this.slot(async()=>{
      for(let attempt=0;attempt<3;attempt++){
        if(this.controller.signal.aborted)throw new DriveError('cancelled','Đã dừng tải.');
        const controller=new AbortController();
        const abort=()=>controller.abort();this.controller.signal.addEventListener('abort',abort,{once:true});
        const timeout=setTimeout(abort,this.config.requestTimeoutMs||12000);
        const headers={'X-Goog-Api-Key':this.config.apiKey};
        const pairs=[...new Set(resourceIds)].filter(id=>this.keys.has(id)).map(id=>`${id}/${this.keys.get(id)}`);
        if(pairs.length)headers['X-Goog-Drive-Resource-Keys']=pairs.join(',');
        let retry=false;
        try{
          const response=await this.fetcher(url.href,{headers,signal:controller.signal,credentials:'omit',cache:binary?'default':'no-store'});
          if(!response.ok){
            let body;try{body=await response.json();}catch{}
            const reason=body?.error?.errors?.[0]?.reason||'';
            retry=response.status===429 || response.status>=500 || /rateLimit|quotaExceeded/i.test(reason);
            if(!retry||attempt===2)throw new DriveError(retry?'quota':response.status===404?'not-found':response.status===403?'permission':'api','Không thể tải kho ảnh lúc này.',response.status);
          }else if(binary){
            const blob=await response.blob();
            if(!blob.type.startsWith('image/') || blob.size>50*1024*1024)throw new DriveError('image','Không thể mở ảnh này.');
            return blob;
          }else return await response.json();
        }catch(error){
          if(error instanceof DriveError)throw error;
          if(this.controller.signal.aborted)throw new DriveError('cancelled','Đã dừng tải.');
          if(error.name==='AbortError')throw new DriveError('timeout','Tải ảnh quá lâu. Vui lòng thử lại.');
          if(attempt===2)throw new DriveError('network','Chưa thể kết nối kho ảnh.');
          retry=true;
        }finally{clearTimeout(timeout);this.controller.signal.removeEventListener('abort',abort);}
        if(retry)await new Promise(resolve=>setTimeout(resolve,250*(attempt+1)));
      }
    });
  }
  async children(id) {
    if(!validId(id))throw new DriveError('not-found','Album không hợp lệ.');
    return this.cached('children:'+id,async()=>{
      const files=[];const seenTokens=new Set();let pageToken;
      do{
        const page=await this.request('',{q:`'${id}' in parents and trashed = false and (mimeType = '${FOLDER_MIME}' or mimeType contains 'image/' or mimeType contains 'audio/' or mimeType contains 'video/')`,fields:`nextPageToken,incompleteSearch,files(${FIELDS})`,pageSize:1000,orderBy:'folder,name_natural',spaces:'drive',supportsAllDrives:true,includeItemsFromAllDrives:true,pageToken},[id,this.config.rootFolderId]);
        if(page.incompleteSearch)throw new DriveError('incomplete','Danh sách ảnh chưa tải đầy đủ. Vui lòng thử lại.');
        if(!Array.isArray(page.files))throw new DriveError('api','Dữ liệu album không hợp lệ.');
        files.push(...page.files.filter(f=>f&&validId(f.id)&&typeof f.name==='string'&&(f.mimeType===FOLDER_MIME||/^(image|audio|video)\//.test(f.mimeType))));
        pageToken=page.nextPageToken;
        if(pageToken){if(seenTokens.has(pageToken))throw new DriveError('api','Không thể hoàn tất danh sách ảnh.');seenTokens.add(pageToken);}
      }while(pageToken);
      return [...new Map(files.map(file=>[file.id,file])).values()];
    });
  }
  async rootAlbums() {
    this.requireConfig();
    const folders=await this.children(this.config.rootFolderId);
    return this.accessibleFolders(folders);
  }
  async summarize(folder, onCover=()=>{}) {
    const visited=new Set();let count=0,mediaCount=0,cover=null;
    const walk=async(id,depth)=>{
      if(visited.has(id))return;
      if(depth>(this.config.maxDepth||16)||visited.size>=(this.config.maxFoldersPerAlbum||300))throw new DriveError('limit','Album quá lớn để tải toàn bộ.');
      visited.add(id);
      let items;try{items=await this.children(id);}catch(error){if(depth>0&&['permission','not-found'].includes(error.code))return;throw error;}
      const photos=items.filter(f=>f.mimeType?.startsWith('image/')&&this.allowed(f));
      count+=photos.length;mediaCount+=items.filter(f=>/^(audio|video)\//.test(f.mimeType)).length;
      if(depth===0){cover=selectAlbumCover(photos);if(cover)onCover(cover);}
      for(const child of sortAlbums(items.filter(f=>f.mimeType===FOLDER_MIME&&this.allowed(f))))await walk(child.id,depth+1);
    };
    await walk(folder.id,0);
    return {...folder,count,mediaCount,cover,loading:false};
  }
  async albums() {
    const folders=await this.rootAlbums();
    return Promise.all(folders.map(async folder=>{
      try{return await this.summarize(folder);}catch(error){if(error.code==='cancelled')throw error;return {...folder,count:null,cover:null,unavailable:true};}
    }));
  }
  async metadata(id) {
    const records=await this.cached('file:'+id,async()=>[await this.request('/'+encodeURIComponent(id),{fields:FIELDS,supportsAllDrives:true},[id,this.config.rootFolderId])]);
    return records[0];
  }
  async resolve(id,resourceKey='') {
    this.requireConfig();
    if(!validId(id))throw new DriveError('not-found','Album không hợp lệ.');
    if(resourceKey && /^[A-Za-z0-9_-]{1,200}$/.test(resourceKey))this.keys.set(id,resourceKey);
    const roots=await this.rootAlbums(), approved=new Map(roots.map(f=>[f.id,f]));
    const path=[],seen=new Set();let current=id;
    for(let depth=0;depth<=(this.config.maxDepth||16);depth++){
      if(seen.has(current)||current===this.config.rootFolderId)break;seen.add(current);
      const folder=approved.get(current)||await this.metadata(current);
      if(folder?.mimeType!==FOLDER_MIME||!this.allowed(folder))break;
      path.unshift(folder);
      if(approved.has(current))return path;
      current=folder.parents?.[0];if(!validId(current))break;
    }
    throw new DriveError('not-published','Album này chưa được mở công khai.');
  }
  async album(id,resourceKey='',{includeSummaries=true}={}) {
    const path=await this.resolve(id,resourceKey), folder=path[path.length-1];
    const files=await this.children(folder.id);
    const folders=await this.accessibleFolders(files);
    const photos=files.filter(f=>f.mimeType?.startsWith('image/')&&this.allowed(f));
    const albums=includeSummaries?await Promise.all(folders.map(async f=>{try{return await this.summarize(f);}catch(error){if(error.code==='cancelled')throw error;return {...f,count:null,cover:null,unavailable:true};}})):folders.map(f=>({...f,loading:true,count:null,cover:null}));
    const media=files.filter(f=>/^(audio|video)\//.test(f.mimeType)&&this.allowed(f));
    return {folder,path,albums,photos,media};
  }
  mediaUrl(file) {
    this.requireConfig();
    if(!this.allowed(file)||!/^(audio|video)\//.test(file.mimeType))throw new DriveError('media','Invalid media file.');
    // Native players issue range requests and only download on demand.
    const url=new URL('https://www.googleapis.com/drive/v3/files/'+encodeURIComponent(file.id));
    url.searchParams.set('alt','media');url.searchParams.set('key',this.config.apiKey);
    const resourceKey=file.resourceKey||this.keys.get(file.id);
    if(resourceKey)url.searchParams.set('resourceKey',resourceKey);
    return url.href;
  }
  invalidate() {
    this.epoch++;
    try{for(let i=0;i<(this.storage?.length||0);i++){const key=this.storage.key(i);if(key?.startsWith(this.namespace))this.cacheKeys.add(key);}}catch{}
    for(const key of this.cacheKeys){this.memory.delete(key);this.pending.delete(key);try{this.storage?.removeItem?.(key);}catch{}}
    this.cacheKeys.clear();
  }
  async image(file,width=1200,{original=false,refresh=false}={}) {
    if(!validId(file.id))throw new DriveError('image','Ảnh không hợp lệ.');
    if(refresh){const key=this.namespace+'file:'+file.id;this.memory.delete(key);try{this.storage?.removeItem?.(key);}catch{}Object.assign(file,await this.metadata(file.id));}
    if(this.config.imageProxyUrl){
      const url=new URL(this.config.imageProxyUrl,globalThis.location?.href||'https://localhost/');
      if(!['http:','https:'].includes(url.protocol))throw new DriveError('configuration','Nguồn ảnh không hợp lệ.');
      url.searchParams.set('id',file.id);url.searchParams.set('width',String(width));
      const key=file.resourceKey||this.keys.get(file.id);if(key)url.searchParams.set('resourceKey',key);
      return url.href;
    }
    if(!original&&file.thumbnailLink){const url=thumbnailUrl(file.thumbnailLink,width);if(url)return url;}
    const version=file.id+':'+(file.modifiedTime||'original');
    if(this.blobs.has(version)){const url=this.blobs.get(version);this.blobs.delete(version);this.blobs.set(version,url);return url;}
    const key='image:'+version;
    if(this.pending.has(key))return this.pending.get(key);
    const promise=(async()=>{
      if(file.resourceKey)this.keys.set(file.id,file.resourceKey);
      const blob=await this.request('/'+encodeURIComponent(file.id),{alt:'media',supportsAllDrives:true},[file.id,this.config.rootFolderId],true);
      const url=URL.createObjectURL(blob);this.blobs.set(version,url);this.blobSizes.set(version,blob.size);this.blobBytes+=blob.size;
      while(this.blobs.size>24||this.blobBytes>64*1024*1024){const oldest=this.blobs.keys().next().value;URL.revokeObjectURL(this.blobs.get(oldest));this.blobBytes-=this.blobSizes.get(oldest)||0;this.blobSizes.delete(oldest);this.blobs.delete(oldest);}
      return url;
    })();this.pending.set(key,promise);
    try{return await promise;}finally{if(this.pending.get(key)===promise)this.pending.delete(key);}
  }
  dispose() {
    this.controller.abort();for(const item of this.queue.splice(0))item.reject(new DriveError('cancelled','Đã dừng tải.'));
    for(const url of this.blobs.values())URL.revokeObjectURL(url);this.blobs.clear();this.blobSizes.clear();this.blobBytes=0;
  }
}
export function albumHref(folder) {
  const query=new URLSearchParams({id:folder.id});if(folder.resourceKey)query.set('resourcekey',folder.resourceKey);
  return 'album.html?'+query;
}


// Best-effort public Drive preview. Google may change its thumbnail URL format;
// retain the returned URL when no known size suffix exists. Loading failures
// trigger refreshed metadata and the original media fallback in the UI.
export function thumbnailUrl(value,width){
  try{const url=new URL(value);if(url.protocol!=='https:'||!/(^|\.)googleusercontent\.com$/.test(url.hostname))return null;
    const size=[640,1280,2560,4096].find(n=>n>=width)||4096;
    return url.href.replace(/=s\d+(?:-[a-z0-9-]+)?$/i,'=s'+size);
  }catch{return null;}
}

