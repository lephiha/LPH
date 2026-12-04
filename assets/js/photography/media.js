// Native controls preserve streaming/range seeking; sources are assigned on tap.
export class AlbumMedia {
  constructor(service,observer){this.service=service;this.observer=observer;this.records=new Map();}
  remove(record){record.player.pause();record.player.removeAttribute('src');record.player.load();this.observer.unobserve(record.card);record.card.remove();}
  render(files=[]){
    const section=document.getElementById('media-section'),grid=document.getElementById('media-gallery');
    section.hidden=!files.length;document.getElementById('media-count').textContent=`${files.length} audio / video`;
    const ids=new Set(files.map(file=>file.id));
    for(const[id,record]of this.records)if(!ids.has(id)){this.remove(record);this.records.delete(id);}
    files.forEach((file,index)=>{
      const version=file.id+':'+(file.modifiedTime||'');let record=this.records.get(file.id);
      if(record&&record.version!==version){this.remove(record);this.records.delete(file.id);record=null;}
      if(!record){
        const card=document.createElement('article');card.className='media-card';card.dataset.mediaId=file.id;
        const title=document.createElement('h3');title.textContent=file.name;
        const type=file.mimeType.startsWith('audio/')?'audio':'video',player=document.createElement(type);
        player.controls=true;player.preload='none';player.setAttribute('aria-label',file.name);
        if(type==='video')player.playsInline=true;
        const button=document.createElement('button');button.type='button';button.className='media-play';button.textContent=type==='audio'?'Phát audio':'Phát video';
        const note=document.createElement('p');note.className='media-message';note.setAttribute('role','status');
        const fallback=document.createElement('a');fallback.textContent='Mở bằng Google Drive ↗';fallback.target='_blank';fallback.rel='noopener noreferrer';fallback.hidden=true;
        const preview=new URL('https://drive.google.com/file/d/'+encodeURIComponent(file.id)+'/view');if(file.resourceKey)preview.searchParams.set('resourcekey',file.resourceKey);fallback.href=preview.href;
        let starting=false;
        const fail=()=>{starting=false;button.disabled=false;button.hidden=false;button.textContent='Thử phát lại';note.textContent='Chưa phát được file. Kiểm tra kết nối, quyền truy cập hoặc mở bằng Google Drive nếu trình duyệt không hỗ trợ định dạng này.';fallback.hidden=false;};
        button.addEventListener('click',async()=>{
          if(starting)return;starting=true;button.disabled=true;note.textContent='Đang tải media…';fallback.hidden=true;
          try{player.src=this.service.mediaUrl(file);await player.play();starting=false;button.hidden=true;note.textContent='';}
          catch(error){if(card.isConnected)fail();}
        });
        player.addEventListener('error',fail);
        player.addEventListener('playing',()=>{starting=false;button.disabled=false;button.hidden=true;note.textContent='';});
        player.addEventListener('play',()=>{for(const other of this.records.values())if(other.player!==player)other.player.pause();});
        card.append(title,player,button,note,fallback);this.observer.observe(card);
        record={card,player,version};this.records.set(file.id,record);
      }
      if(grid.children[index]!==record.card)grid.insertBefore(record.card,grid.children[index]||null);
    });
  }
  get playing(){return [...this.records.values()].some(({player})=>!player.paused&&!player.ended);}
  dispose(){for(const record of this.records.values())this.remove(record);this.records.clear();}
}
