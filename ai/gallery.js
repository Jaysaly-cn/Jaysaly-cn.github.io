function initialize(){
 const projects=JSON.parse(document.querySelector('#project-catalogue').textContent);
 const dialog=document.querySelector('#archive');
 for(const button of document.querySelectorAll('[data-detail]')){
  button.addEventListener('click',()=>{
   const p=projects.find(p=>p.id===button.dataset.detail);
   if(!p)return;
   for(const [id,key] of [['title','name'],['reason','reason'],['engineering','engineering'],['model','model'],['tests','tests']])document.querySelector('#archive-'+id).textContent=p[key];
   document.querySelector('#archive-demo').href='../demos/ai/'+p.id+'.html';
   document.querySelector('#archive .small-label').textContent='技术档案  /  '+document.getElementById(p.id).dataset.version;
   document.querySelector('#archive-flow').replaceChildren(...p.steps.map(step=>{
    const li=document.createElement('li');li.textContent=step;return li;
   }));
   document.querySelector('#archive-case').href='../cases/'+p.id+'.html';
   document.querySelector('#archive-source').href='https://github.com/Jaysaly-cn/Jaysaly-cn.github.io/tree/main/projects/'+p.id;
   dialog.setAttribute('aria-labelledby','archive-title');dialog.showModal();dialog.scrollTop=0;
  });
 }
 const search=document.querySelector('#project-search'),scene=document.querySelector('#scene-filter');
 let room='all';
 const normalize=value=>value.normalize('NFKC').toLocaleLowerCase().trim();
 const catalogue=projects.map(p=>({project:p,element:document.getElementById(p.id),entry:document.querySelector(`[data-directory="${p.id}"]`),text:normalize([document.getElementById(p.id).querySelector('h2').textContent,p.name,p.category,p.line,p.desc,p.engineering,p.keywords,...p.steps].join(' '))}));
 function applyFilters(){
  const terms=normalize(search.value).split(/\s+/).filter(Boolean);
  let count=0;
  for(const {project:p,element,entry,text} of catalogue){
   const visible=(room==='all'||p.room===room)&&(scene.value==='all'||p.scenes.includes(scene.value))&&terms.every(term=>text.includes(term));
   element.hidden=entry.hidden=!visible;
   if(visible)count++;
  }
  for(const button of document.querySelectorAll('[data-filter]'))button.setAttribute('aria-pressed',String(button.dataset.filter===room));
  document.querySelector('.dir-line').hidden=!count||(room==='all'&&scene.value==='all'&&!terms.length);
  document.querySelector('#filter-status').textContent=`找到 ${count} 款工具`;
  document.querySelector('#directory-count').textContent=count;
  document.querySelector('#empty-results').hidden=count!==0;
  document.querySelector('.directory').hidden=count===0;
 }
 function reset(){room='all';scene.value='all';search.value='';applyFilters();}
 for(const button of document.querySelectorAll('[data-filter]'))button.addEventListener('click',()=>{room=button.dataset.filter;applyFilters();});
 search.addEventListener('input',event=>{if(!event.isComposing)applyFilters();});
 search.addEventListener('compositionend',applyFilters);
 scene.addEventListener('change',applyFilters);
 document.querySelector('#clear-filters').addEventListener('click',reset);
 document.querySelector('#reset-empty').addEventListener('click',()=>{reset();search.focus();});
 const directory=document.querySelector('.directory');
 for(const {entry,element} of catalogue)entry.querySelector('a').addEventListener('click',()=>{
  directory.open=false;
  element.focus({preventScroll:true});
 });
 document.addEventListener('click',event=>{if(!directory.contains(event.target))directory.open=false;});
 document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&directory.open){directory.open=false;directory.querySelector('summary').focus();}
 });
 dialog.addEventListener('click',event=>{
  if(event.target!==dialog)return;
  const r=dialog.getBoundingClientRect();
  if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();
 });
 document.querySelector('#surprise').addEventListener('click',()=>{
  const results=catalogue.filter(item=>!item.element.hidden);
  const pool=results.length?results:catalogue;
  const pick=pool[Math.floor(Math.random()*pool.length)];
  location.assign(pick.element.querySelector('.links a').href);
 });
 applyFilters();
 document.body.classList.add('enhanced');
}
try{initialize();}catch{/* The static cases, source links and details remain usable. */}
