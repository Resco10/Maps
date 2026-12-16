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
  document.querySelectorAll('[data-dev-filter]').forEach(x=>x.classList.toggle('active',x===btn));
  document.querySelectorAll('[data-dev-labels]').forEach(post=>{post.hidden=f!=='All'&&!String(post.dataset.devLabels||'').split('|').includes(f)});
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
