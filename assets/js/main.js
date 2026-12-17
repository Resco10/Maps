const menuBtn=document.querySelector('.menu-btn');const navLinks=document.querySelector('.nav-links');const menuOpen=v=>{navLinks?.classList.toggle('open',v);menuBtn?.setAttribute('aria-expanded',String(v))};menuBtn?.addEventListener('click',()=>menuOpen(!navLinks?.classList.contains('open')));document.querySelectorAll('.nav-links a').forEach(a=>a.addEventListener('click',()=>menuOpen(false)));document.addEventListener('keydown',e=>{if(e.key==='Escape')menuOpen(false)});

(()=>{const root=document.documentElement;const btn=document.querySelector('.theme-settings-btn');const panel=document.querySelector('.theme-panel');const close=document.querySelector('.theme-panel-close');const choices=[...document.querySelectorAll('.theme-option')];const media=window.matchMedia('(prefers-color-scheme: dark)');
const readPref=()=>{try{return localStorage.getItem('resco-theme')||'system'}catch(e){return 'system'}};
const resolved=p=>p==='minecraft'?'minecraft':(p==='dark'||(p==='system'&&media.matches)?'dark':'light');
const paint=p=>{root.dataset.theme=resolved(p);root.dataset.themePreference=p;choices.forEach(c=>c.setAttribute('aria-checked',String(c.dataset.themeChoice===p)));const meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.setAttribute('content',root.dataset.theme==='minecraft'?'#24351f':'#101010')};
const save=p=>{try{localStorage.setItem('resco-theme',p)}catch(e){}paint(p)};
const setOpen=open=>{if(!panel||!btn)return;panel.hidden=!open;btn.setAttribute('aria-expanded',String(open));if(open)choices.find(c=>c.dataset.themeChoice===readPref())?.focus()};
paint(readPref());
btn?.addEventListener('click',e=>{e.stopPropagation();setOpen(panel?.hidden!==false)});close?.addEventListener('click',()=>setOpen(false));choices.forEach(c=>c.addEventListener('click',()=>{save(c.dataset.themeChoice);setOpen(false)}));
document.addEventListener('click',e=>{if(panel&&!panel.hidden&&!panel.contains(e.target)&&e.target!==btn)setOpen(false)});document.addEventListener('keydown',e=>{if(e.key==='Escape')setOpen(false)});media.addEventListener?.('change',()=>{if(readPref()==='system')paint('system')});})();


document.querySelectorAll('[data-dev-filter]').forEach(btn=>btn.addEventListener('click',()=>{
  const f=btn.dataset.devFilter;
  document.querySelectorAll('[data-dev-filter]').forEach(x=>{x.classList.toggle('active',x===btn);x.setAttribute('aria-pressed',String(x===btn))});
  const posts=[...document.querySelectorAll('[data-dev-labels]')];
  posts.forEach(post=>{post.hidden=f!=='All'&&!String(post.dataset.devLabels||'').split('|').includes(f)});
  const empty=document.querySelector('.dev-news-empty');
  if(empty)empty.hidden=!posts.length||posts.some(post=>!post.hidden);
}));

(()=>{const root=document.documentElement,button=document.querySelector('.christmas-toggle');if(!button)return;const key='resco-christmas-mode';let enabled=root.dataset.christmas==='on';function apply(){root.dataset.christmas=enabled?'on':'off';button.setAttribute('aria-pressed',String(enabled));button.title=enabled?'Turn Christmas decorations off':'Turn Christmas decorations on';}apply();button.addEventListener('click',()=>{enabled=!enabled;apply();try{localStorage.setItem(key,enabled?'on':'off')}catch(_){}if(window.parent!==window)parent.postMessage({type:'resco-christmas-preview',enabled},'*')});})();


;document.querySelectorAll('.featured-photo-carousel').forEach(carousel=>{
  const photos=[...carousel.querySelectorAll('.featured-photo')],button=carousel.querySelector('.featured-photo-pause');
  if(photos.length<2||!button)return;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  let index=0,paused=reduced.matches,timer=null,fadeTimer=null,generation=0;
  let icon=button.querySelector('span');
  const paintButton=()=>{const label=paused?'Play slideshow':'Pause slideshow';button.setAttribute('aria-label',label);button.title=label;icon.textContent=paused?'▶':'Ⅱ';carousel.classList.toggle('is-paused',paused);};
  const load=photo=>{if(!photo.getAttribute('src')&&photo.dataset.src)photo.src=photo.dataset.src;};
  const schedule=()=>{clearTimeout(timer);if(!paused&&!document.hidden)timer=setTimeout(advance,5000);};
  const advance=()=>{
    if(paused||document.hidden)return;
    const token=++generation;
    // Keep the current image visible until a replacement is ready; skip failures.
    const candidates=Array.from({length:photos.length-1},(_,i)=>(index+i+1)%photos.length);
    const attempt=async()=>{
      for(const nextIndex of candidates){
        if(token!==generation||paused||document.hidden)return;
        const next=photos[nextIndex];load(next);
        let ready=false;
        try{
          let deadline;
          try{ready=await Promise.race([next.decode().then(()=>true).catch(()=>false),new Promise(resolve=>{deadline=setTimeout(()=>resolve(false),4000)})]);}finally{clearTimeout(deadline);}
        }catch(_){ready=next.complete&&next.naturalWidth>0;}
        if(token!==generation||paused||document.hidden)return;
        if(!ready)continue;
        clearTimeout(fadeTimer);
        const old=photos[index];
        photos.forEach(photo=>photo.classList.remove('is-leaving'));
        old.classList.add('is-leaving');old.classList.remove('is-active');old.setAttribute('aria-hidden','true');
        next.classList.add('is-active');next.setAttribute('aria-hidden','false');index=nextIndex;
        fadeTimer=setTimeout(()=>old.classList.remove('is-leaving'),800);
        load(photos[(index+1)%photos.length]);
        break;
      }
      if(token===generation)schedule();
    };
    void attempt();
  };
  button.addEventListener('click',()=>{paused=!paused;generation++;clearTimeout(timer);paintButton();schedule();});
  document.addEventListener('visibilitychange',()=>{generation++;clearTimeout(timer);schedule();});
  reduced.addEventListener?.('change',e=>{if(e.matches){paused=true;generation++;clearTimeout(timer);paintButton();}});
  load(photos[1]);paintButton();schedule();
});

;document.querySelectorAll('.map-media-gallery').forEach(gallery=>{
 const host=gallery.parentElement,dialog=host.querySelector('.map-media-modal'),stage=gallery.querySelector('.map-media-stage'),strip=gallery.querySelector('.map-media-thumbs'),items=[...gallery.querySelectorAll('.map-media-thumb')],prev=gallery.querySelector('.map-media-prev'),next=gallery.querySelector('.map-media-next'),expand=gallery.querySelector('.map-media-expand'),caption=gallery.querySelector('.map-media-caption'),counter=gallery.querySelector('.map-media-counter'),watch=gallery.querySelector('.map-media-watch');
 if(!items.length||!stage)return;
 let index=0,expandedByDialog=false,touchStart=null;
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const scrollSelected=btn=>{
  if(strip.hidden)return;
  const left=btn.offsetLeft,right=left+btn.offsetWidth;
  if(left<strip.scrollLeft)strip.scrollTo({left:Math.max(0,left-8),behavior:reduced?'auto':'smooth'});
  else if(right>strip.scrollLeft+strip.clientWidth)strip.scrollTo({left:Math.max(0,right-strip.clientWidth+8),behavior:reduced?'auto':'smooth'});
 };
 const select=indexTo=>{
  const target=(indexTo+items.length)%items.length;if(target===index)return;
  const selected=items[target],{mediaKind:kind,mediaSrc:src,mediaCaption:label,mediaWatch:url}=selected.dataset;
  if(!src)return;
  index=target;
  const visual=document.createElement(kind==='video'?'iframe':'img');
  // Removing the previous iframe destroys its player and stops playback.
  if(kind==='video'){
   visual.src=src;visual.title=label;visual.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';visual.allowFullscreen=true;
  }else{
   visual.className='map-media-image';visual.src=src;visual.alt=label;visual.decoding='async';
  }
  stage.dataset.kind=kind;stage.replaceChildren(visual);
  caption.textContent=label;counter.textContent=(index+1)+' / '+items.length+' · '+(kind==='video'?'Video':'Screenshot');
  watch.hidden=kind!=='video';if(url)watch.href=url;
  items.forEach((item,i)=>{item.classList.toggle('is-selected',i===index);item.setAttribute('aria-pressed',String(i===index));});
  scrollSelected(selected);
 };
 const syncExpand=()=>{
  const active=document.fullscreenElement===gallery||expandedByDialog;
  expand.setAttribute('aria-label',active?'Close expanded gallery':'Expand gallery');expand.title=active?'Close expanded gallery':'Expand gallery';
  expand.querySelector('span').textContent=active?'×':'⛶';
 };
 function dialogFallback(){
  if(!dialog?.showModal)return;
  // Native fullscreen can be blocked inside the sandboxed editor preview.
  // Move the existing gallery rather than creating duplicate controls or players.
  dialog.appendChild(gallery);expandedByDialog=true;
  try{dialog.showModal();syncExpand();expand.focus();}catch(_){host.insertBefore(gallery,dialog);expandedByDialog=false;syncExpand();}
 }
 async function toggleExpand(){
  if(expandedByDialog){dialog.close();return;}
  if(document.fullscreenElement===gallery){await document.exitFullscreen().catch(()=>{});return;}
  if(gallery.requestFullscreen){try{await gallery.requestFullscreen();syncExpand();return;}catch(_){}}
  dialogFallback();
 }
 prev.addEventListener('click',()=>select(index-1));next.addEventListener('click',()=>select(index+1));
 items.forEach((item,i)=>item.addEventListener('click',()=>select(i)));
 expand.addEventListener('click',()=>{void toggleExpand();});
 document.addEventListener('fullscreenchange',syncExpand);
 dialog?.addEventListener('close',()=>{if(!expandedByDialog)return;host.insertBefore(gallery,dialog);expandedByDialog=false;syncExpand();expand.focus();scrollSelected(items[index]);});
 gallery.addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();select(index+(e.key==='ArrowLeft'?-1:1));}});
 stage.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&stage.dataset.kind==='image')touchStart={x:e.clientX,y:e.clientY,id:e.pointerId};});
 stage.addEventListener('pointercancel',()=>touchStart=null);
 stage.addEventListener('pointerup',e=>{if(!touchStart||touchStart.id!==e.pointerId)return;const dx=e.clientX-touchStart.x,dy=e.clientY-touchStart.y;touchStart=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.3)select(index+(dx<0?1:-1));});

 // Mouse drag scroll: preserve a normal click when movement stays below threshold.
 let drag=null,suppressThumbnailClick=false;
 strip.addEventListener('pointerdown',e=>{
  suppressThumbnailClick=false;
  if(e.pointerType!=='mouse'||e.button!==0||strip.scrollWidth<=strip.clientWidth)return;
  drag={id:e.pointerId,x:e.clientX,left:strip.scrollLeft,moved:false};
 });
 const dragMove=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const delta=e.clientX-drag.x;
  if(!drag.moved&&Math.abs(delta)<5)return;
  if(!drag.moved){drag.moved=true;strip.classList.add('is-dragging');try{strip.setPointerCapture(e.pointerId);}catch(_){}}
  e.preventDefault();strip.scrollLeft=drag.left-delta*1.5;
 };
 const dragEnd=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const {moved,id}=drag;drag=null;strip.classList.remove('is-dragging');
  if(moved){suppressThumbnailClick=true;try{if(strip.hasPointerCapture(id))strip.releasePointerCapture(id);}catch(_){}}
 };
 window.addEventListener('pointermove',dragMove,{passive:false});
 window.addEventListener('pointerup',dragEnd);
 window.addEventListener('pointercancel',dragEnd);
 strip.addEventListener('lostpointercapture',dragEnd);
 window.addEventListener('blur',()=>{drag=null;strip.classList.remove('is-dragging');});
 strip.addEventListener('dragstart',e=>e.preventDefault());
 strip.addEventListener('click',e=>{if(suppressThumbnailClick&&e.detail!==0){e.preventDefault();e.stopImmediatePropagation();suppressThumbnailClick=false;}},true);
 syncExpand();
});

;document.querySelectorAll('.resco-release-history').forEach(section=>{
 const rail=section.querySelector('.release-timeline-scroll'),controls=section.querySelector('.release-timeline-controls'),prev=section.querySelector('.release-timeline-prev'),next=section.querySelector('.release-timeline-next');
 if(!rail||!controls||!prev||!next)return;
 const sync=()=>{
  const max=Math.max(0,rail.scrollWidth-rail.clientWidth);
  controls.hidden=max<2;rail.classList.toggle('is-scrollable',max>=2);
  prev.disabled=rail.scrollLeft<2;next.disabled=rail.scrollLeft>=max-2;
 };
 const move=direction=>rail.scrollBy({left:direction*Math.max(160,Math.round(rail.clientWidth*.8)),behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
 prev.addEventListener('click',()=>move(-1));next.addEventListener('click',()=>move(1));
 rail.addEventListener('scroll',sync,{passive:true});window.addEventListener('resize',sync);
 if(typeof ResizeObserver!=='undefined'){const ro=new ResizeObserver(sync);ro.observe(rail);ro.observe(rail.querySelector('.release-years'));}
 let drag=null,suppress=false;
 rail.addEventListener('pointerdown',e=>{
  suppress=false;
  if(e.pointerType!=='mouse'||e.button!==0||rail.scrollWidth<=rail.clientWidth)return;
  drag={id:e.pointerId,x:e.clientX,left:rail.scrollLeft,moved:false};
 });
 const dragMove=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const delta=e.clientX-drag.x;
  if(!drag.moved&&Math.abs(delta)<5)return;
  if(!drag.moved){drag.moved=true;rail.classList.add('is-dragging');try{rail.setPointerCapture(e.pointerId)}catch(_){}}
  e.preventDefault();rail.scrollLeft=drag.left-delta*1.5;
 };
 const dragEnd=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const {id,moved}=drag;drag=null;rail.classList.remove('is-dragging');
  if(moved){suppress=true;try{if(rail.hasPointerCapture(id))rail.releasePointerCapture(id)}catch(_){}}
 };
 window.addEventListener('pointermove',dragMove,{passive:false});
 window.addEventListener('pointerup',dragEnd);window.addEventListener('pointercancel',dragEnd);
 rail.addEventListener('lostpointercapture',dragEnd);
 window.addEventListener('blur',()=>{drag=null;rail.classList.remove('is-dragging')});
 rail.addEventListener('dragstart',e=>e.preventDefault());
 rail.addEventListener('click',e=>{if(suppress&&e.detail!==0){e.preventDefault();e.stopImmediatePropagation();suppress=false}},true);
 sync();
});

