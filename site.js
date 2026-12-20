// Progressive navigation and project previews. All primary links work without JavaScript.
(() => {
  const $ = (key, node = document) => node.querySelector(key);
  const all = key => [...document.querySelectorAll(key)];
  const root = document.documentElement;
  const bar = $('.ky-head');
  if (bar) {
    const menu = $('#ky-nav'), toggle = $('.ky-toggle'), more = $('.ky-more');
    function open(value) {
      menu.classList.toggle('open', value);
      toggle.setAttribute('aria-expanded', String(value));
      if (!value) more.open = false;
    }
    toggle.onclick = () => open(!menu.classList.contains('open'));
    document.addEventListener('click', e => {
      if (!bar.contains(e.target) || e.target.closest('a')) open(false);
      if (!more.contains(e.target)) more.open = false;
    });
    document.addEventListener('focusin', e => {
      if (!bar.contains(e.target)) open(false);
      if (!more.contains(e.target)) more.open = false;
    });
    document.addEventListener('keydown', e => {
      if (e.key !== 'Escape') return;
      if (more.open) { more.open = false; $('summary', more).focus(); }
      else if (menu.classList.contains('open')) { open(false); toggle.focus(); }
    });
    root.classList.add('js');
    const links = all('#ky-nav > a');
    const sections = document.body.classList.contains('home') ? links.map(a=>a.hash && $(a.hash)) : [];
    function track() {
      const total = root.scrollHeight - innerHeight;
      bar.style.setProperty('--progress',total > 0 ? Math.max(0, Math.min(1,scrollY/total)) : 0);
      if (!sections.length) return;
      const current = sections.findLastIndex(el => el && el.getBoundingClientRect().top < innerHeight*.38);
      links.forEach((a,i) => {
        if (i===Math.max(0,current)) a.setAttribute('aria-current','location');
        else a.removeAttribute('aria-current');
      });
    }
    addEventListener('scroll', track, {passive:true});
    addEventListener('resize', track);
    track();
  }
  function select(buttons, selected) {
    for(const button of buttons) button.setAttribute('aria-pressed',String(button===selected));
  }
  for(const image of all('img[data-preview]')) {
    let retried=false;
    const backup=image.previousElementSibling;
    function recover(){
      image.hidden=true;
      backup.hidden=false;
      if(!retried){
        retried=true;
        image.src=new URL(image.dataset.preview+'-studio.png',image.src).href;
      }
    }
    image.addEventListener('load',()=>{image.hidden=false;backup.hidden=true});
    image.addEventListener('error',recover);
    if(image.complete&&!image.naturalWidth) recover();
  }
  const picks=all('[data-pick]');
  for(const button of picks) button.onclick=()=>{
    select(picks,button);
    for(const slide of all('[data-slide]')) slide.hidden=slide.dataset.slide!==button.dataset.pick;
  };
  if ($('.views')) {
    $('.views').hidden=false;
    const views=all('.views button');
    for(const button of views) button.onclick=()=>{
      select(views,button);
      $('.works').classList.toggle('compact',button.dataset.view==='list');
    };
  }
  const dialog=$('#film');
  if(dialog && dialog.showModal){
    const player=$('video',dialog);
    dialog.setAttribute('aria-labelledby','film-title');
    for(const link of all('[data-film]')) link.onclick=e=>{
      if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey) return;
      e.preventDefault();
      const id=link.dataset.film;
      const saveful=id==='saveful';
      const asset='assets/'+id+'-studio';
      $('#film-title').textContent={helix:'HeliX · 任务编排、设备重试与移交',coagents:'CoAgents · 改稿复核与交付验收',saveful:'Saveful · 从收藏到使用'}[id];
      const note=$('p',dialog);
      note.textContent=saveful?'早期原型与情景演示，锁屏提醒为概念画面。':'交互演示录屏，使用模拟数据与模板，未连接真实设备或模型。';
      player.replaceChildren();
      if(saveful){
        const more=document.createElement('a');
        more.href='https://jaysaly-cn.github.io/Saveful/?lang=zh';
        more.textContent='分段观看 ↗';
        note.append(more);
        player.poster='assets/saveful/roadshow-zh.jpg';
        player.src='https://jaysaly-cn.github.io/Saveful/saveful.mp4';
      }else{
        const more=document.createElement('a');
        more.href='cases/'+id+'.html#demo-video';
        more.textContent='分段观看 ↗';
        note.append(more);
        player.poster='assets/'+id+'-film.jpg';
        for(const type of ['mp4','webm']){
          const src=asset+'.'+type+(type==='webm'?'?v=2':'');
          player.append(Object.assign(document.createElement('source'),{type:'video/'+type,src}));
        }
        player.append(Object.assign(document.createElement('track'),{kind:'captions',src:asset+'.vtt?v=2',srclang:'zh',label:'中文'}));
        player.load();
      }
      dialog.showModal();
      player.play().catch(()=>{});
    };
    dialog.addEventListener('close',()=>{player.pause();player.removeAttribute('src');player.replaceChildren();player.load()});
    dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
  }
  const movie=$('#demo-video .case-video');
  const cues=all('[data-film-start]');
  if(movie && cues.length){
    // A cold media load can discard a seek until byte ranges are available.
    let target=null, loadingCopy=false, triedCopy=false;
    // Some static preview servers only support full downloads, without Range.
    async function makeSeekable(){
      const src=movie.currentSrc;
      if(loadingCopy || triedCopy || !src.startsWith(location.origin+'/'))return;
      triedCopy=true;
      loadingCopy=true;
      try{
        const response=await fetch(src,{cache:'force-cache'});
        if(response.status!==200)return;
        const file=await response.blob();
        if(target===null || movie.currentSrc!==src || (movie.seekable.length && movie.seekable.end(0)>=target))return;
        const start=target;
        target=null;
        movie.src=URL.createObjectURL(file);
        movie.currentTime=start;
        await movie.play();
      }catch { /* Keep the native controls available if the download fails. */ }
      finally {loadingCopy=false}
    }
    function seekWhenReady(){
      if(target===null || movie.seeking)return;
      const end=movie.seekable.length ? movie.seekable.end(movie.seekable.length-1) : 0;
      if(end<target){
        if(!end && movie.readyState>=3 && movie.currentTime>.2)makeSeekable();
        return;
      }
      if(Math.abs(movie.currentTime-target)>.75)movie.currentTime=target;
      target=null;
    }
    for(const event of ['progress','canplay','seeked','timeupdate'])movie.addEventListener(event,seekWhenReady);
    movie.addEventListener('pause',()=>{target=null});
    for(const cue of cues)cue.onclick=e=>{
      if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||movie.error)return;
      e.preventDefault();
      triedCopy=false;
      target=Number(cue.dataset.filmStart);
      movie.currentTime=target;
      seekWhenReady();
      movie.play().catch(error=>{if(error.name!=='AbortError' && movie.error)location.assign(cue.href)});
      if(matchMedia('(max-width:980px)').matches)movie.scrollIntoView({block:'center'});
    };
    const mark=()=>{
      const current=cues.findLast(cue=>Number(cue.dataset.filmStart)<=movie.currentTime);
      for(const cue of cues){
        if(cue===current)cue.setAttribute('aria-current','time');
        else cue.removeAttribute('aria-current');
      }
    };
    movie.addEventListener('timeupdate',mark);
    mark();
  }
  const copy=$('[data-copy]');
  if(copy && navigator.clipboard) {
    copy.hidden=false;
    copy.onclick=async()=>{
      const msg=$('.mail small');
      try {await navigator.clipboard.writeText(copy.dataset.copy); msg.textContent='邮箱已复制'}
      catch {msg.textContent='请选中邮箱地址复制'}
      setTimeout(()=>msg.textContent='',2600);
    };
  }
  // Procedural illustrations. Only redraw on layout change. Pointer feedback uses transforms.
  const art=all('canvas[data-art]');
  function draw(canvas){
    const c=canvas.getContext('2d');
    if(!c) return;
    const type=canvas.dataset.art, wave=type==='wave';
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h) return;
    const scale=Math.min(2,1800/w,devicePixelRatio*1.35);
    canvas.width=w*scale;canvas.height=h*scale;
    c.scale(canvas.width/1000,canvas.height/(wave?500:430));
    const tau=Math.PI*2;
    if(wave) {
      const gradient=c.createLinearGradient(235,0,1050,0);
      gradient.addColorStop(0,'#7096ff00');gradient.addColorStop(.4,'#5989ff47');
      gradient.addColorStop(.66,'#ffffff8c');gradient.addColorStop(1,'#426dff75');
      c.strokeStyle=gradient;c.lineWidth=.68;
      for(let j=0;j<90;j++){
        const f=j/90;c.beginPath();c.moveTo(238,554+f*62);
        c.bezierCurveTo(470,518-f*263,640,154+f*455,790,248+f*100);
        c.bezierCurveTo(920,330-f*140,957,4+f*240,1070,15+f*265);
        c.stroke();
      }
      return;
    }
    // Project-specific silhouettes: twisted spring, linked loops, expanding fan, leaf veins.
    const tint={helix:219,coagents:165,saveful:260,'11agents':304,'field-ai':82}[type];
    c.translate(736,220);
    c.globalCompositeOperation='lighter';
    function line(t,point,n=100){
      const g=c.createLinearGradient(-160,-190,130,200);
      const lum=42+23*Math.sin(t*7);
      [0,.28,.54,.8,1].forEach((stop,i)=>g.addColorStop(stop,'hsla('+ (tint+18*Math.sin(t*6+i))+',87%,'+(i%2?77:lum)+'%,.57)'));
      c.strokeStyle=g;c.lineWidth=1.2;c.beginPath();
      for(let k=0;k<=n;k++){const [x,y]=point(k/n);c.lineTo(x,y)}
      c.stroke();
    }
    if(type==='helix'){
      c.rotate(.52);
      for(let j=0;j<135;j++){
        const t=j/134,b=t*9;
        line(t,u=>[Math.cos(b)*65+142*Math.cos(tau*u),t*690-345+Math.sin(b)*46+75*Math.sin(tau*u+b*.7)]);
      }
    }else if(type==='coagents'){
      c.rotate(-.53);
      for(const sign of [-1,1]) for(let j=0;j<74;j++){
        const t=j/73,a=t*tau;
        line(t,u=>[sign*96+(138+33*Math.cos(a))*Math.cos(u*tau),sign*10+(102+40*Math.cos(a))*Math.sin(u*tau)+Math.sin(a)*34+sign*56*Math.cos(u*tau)]);
      }
    }else if(type==='saveful'){
      c.rotate(.23);
      for(let j=0;j<85;j++){
        const t=j/84;
        line(t,u=>{
          const k=1-.42*t, a=tau*u;
          const squircle=x=>Math.sign(x)*Math.pow(Math.abs(x),.52);
          return [154*k*squircle(Math.cos(a))+130*t-64,208*k*squircle(Math.sin(a))-128*t+60];
        },180);
      }
    }else if(type==='11agents'){
      for(let j=0;j<97;j++){
        const t=j/96;c.save();c.rotate(t*2.7-.58);
        line(t,u=>[u*240-120,190*Math.sin(u*tau)-60*u]);c.restore();
      }
    }else{
      c.rotate(-.8);
      for(let j=0;j<=96;j++){
        const t=j/96;
        line(t,u=>[u*550-275,Math.sin(u*Math.PI)*(t-.5)*295+55*Math.sin(u*tau+t*2)]);
      }
    }
  }
  if ('ResizeObserver' in window) {
    const resize=new ResizeObserver(entries=>entries.forEach(entry=>draw(entry.target)));
    art.forEach(el=>resize.observe(el));
  } else art.forEach(draw);
  // Carry the title from a preview into the matching case.
  const project = location.pathname.match(/\/cases\/(helix|coagents|11agents|field-ai)\.html$/)?.[1];
  if (project && $('.case-hero h1')) $('.case-hero h1').style.viewTransitionName='title-'+project;
  const hover=matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)');
  for (const print of all('.print')) {
    const canvas=$('canvas',print);
    $('h3',print).style.viewTransitionName='title-'+canvas.dataset.art;
    print.addEventListener('pointermove',e=>{
      if(!hover.matches) return;
      const rect=print.getBoundingClientRect();
      const x=(e.clientX-rect.left)/rect.width-.5, y=(e.clientY-rect.top)/rect.height-.5;
      canvas.style.translate=x*22+'px '+y*12+'px';
    });
    print.addEventListener('pointerleave',()=>canvas.style.removeProperty('translate'));
  }
})();
