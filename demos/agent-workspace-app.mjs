import {helixPlatform} from './helix-platform.mjs';
import {coWorkspace} from './coagents-workspace.mjs';
import {transition,ready} from './agent-workspace-core.mjs';
import {config,example,runPlan,simulate,prepare,groupFromRun,drafts,filesFor,checked,verdict,feedbackFor,names,actors,roles,fields} from './agent-workspace-flow.mjs';

const $=q=>document.querySelector(q);
const app=$('#app'),sheet=$('#sheet');
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const glyphs={
 dna:'M3 21C3 10 21 14 21 3M3 3c0 11 18 7 18 18M5 6h14M5 18h14M9 9h6M9 15h6',
 search:'M10 3a7 7 0 1 0 0 14 7 7 0 1 0 0-14m5 12 6 6',square:'M3 3h18v18H3zM7 12l3 3 7-7',
 right:'m9 6 6 6-6 6',panel:'M3 4h18v16H3zM10 4v16',edit:'m4 16 13-13 4 4-13 13-5 1zM14 6l4 4',
 bot:'M5 7h14v12H5zM12 7V3H9M2 11v4m20-4v4M9 11v2m6-2v2M9 16h6',
 cow:'M3 4v5l5 3 1 6 3 2 3-2 1-6 5-3V4M8 12l4 2 4-2M8 7l4 3 4-3M10 17h4',
 attach:'M20 12l-8 8a6 6 0 0 1-8-8L14 2a4 4 0 0 1 6 6L10 18a2 2 0 0 1-3-3l9-9',
 folder:'M3 6V4h7l2 3h9v13H3V6M9 14h6m-3-3v6',
 home:'M3 11 12 3l9 8v10h-6v-7H9v7H3z',arrow:'M3 12h17m-7-7 7 7-7 7',back:'M21 12H4m7-7-7 7 7 7',
 play:'M6 4v16l14-8z',box:'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10',
 flow:'M3 3h7v6H3zM14 15h7v6h-7zM6 9v9h8M14 3h7v6h-7zM10 6h4',
 branch:'M4 12h5q3 0 3-4t4-4h5m-4-3 4 3-4 3M9 12q3 0 3 4t4 4h5m-4-3 4 3-4 3',
 cpu:'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3m7 4h-3m3 6h-3M9 19v3m6-3v3M5 9H2m3 6H2',
 doc:'M5 3h10l4 4v14H5zM14 3v5h5M9 12h6m-6 4h4',
 device:'M2 4h20v13H2zM12 17v4M7 21h10',send:'M3 4l18 8-18 8 3-8zM6 12h15',
 chat:'M3 5q0-2 2-2h14q2 0 2 2v11q0 2-2 2H9l-6 4zM7 9h10M7 13h7',
 check:'m4 12 5 5L20 6',time:'M3 12a9 9 0 1 0 2.5-6L3 9m0-5v5h5m4-2v5l4 2',
 down:'M12 2v13m-5-5 5 5 5-5M4 16v5h16v-5',undo:'M4 4v6h6M4 10a8 8 0 1 1 1 7',
 book:'M4 20V4q0-2 3-2h13v16H7q-4 0-3 3h16M8 7h8m-8 4h6',
 people:'M14 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M2 21a8 7 0 0 1 16 0M17 5a4 4 0 0 1 0 7m2 3q3 1 3 6',
 close:'M5 5l14 14M19 5 5 19',plus:'M4 12h16M12 4v16',minus:'M4 12h16',
 fit:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',code:'M7 7l-5 5 5 5m10-10 5 5-5 5M14 3l-4 18',
 inbox:'M6 4h12l4 10v6H2v-6zM2 14h6l2 3h4l2-3h6',gear:'M3 7h4m4 0h10M3 17h10m4 0h4M7 4h4v6H7zM13 14h4v6h-4z',
 menu:'M4 5h16M4 12h16M4 19h16',link:'M4 20 20 4M6 4h14v14',up:'M12 20V4m-7 7 7-7 7 7',
 bulb:'M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9zM10 21h4',
};
function icon(k){return `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${glyphs[k]}"/></svg>`}
function btn(action,label,k='',cls='',attrs=''){
 return `<button type="button" class="${cls}" data-do="${action}" ${attrs}>${k?icon(k):''}${label}</button>`;
}
const ib=(a,k,title)=>btn(a,'',k,'ib',`aria-label="${title}" title="${title}"`);
const option=(value,label,current)=>`<option value="${value}" ${current===value?'selected':''}>${label}</option>`;
const tick=ms=>new Promise(r=>setTimeout(r,ms));
let timer;
function toast(message){
 const t=$('#toast');clearTimeout(timer);t.hidden=false;t.textContent=message;
 timer=setTimeout(()=>t.hidden=true,3200);
}
function modal(title,body,wide=false){
 sheet.className=wide?'wide':'';
 sheet.innerHTML=`<header><h2 id="dialog-title">${esc(title)}</h2>${ib('close','close','关闭')}</header><div class="paper">${body}</div>`;
 if(!sheet.open)sheet.showModal();
 sheet.scrollTop=0;
}
const notice='浏览器内模拟，使用模板和合成数据，不调用真实模型或设备。刷新后重置。';
const isChat=()=>new URLSearchParams(location.search).get('view')==='coagents';
const brand=chat=>`<a href="../" class="brand" aria-label="回到俞凯杰的主页"><span class="logo">${icon(chat?'chat':'flow')}</span>${chat?'CoAgents':'HeliX'}</a>`;
function save(name,content,type='application/json'){
 const url=URL.createObjectURL(new Blob([content],{type})),a=document.createElement('a');
 a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
}
function tools(chat){
 const id=chat?'coagents':'helix';
 return `<div class="tools">${btn('about','模拟演示','','badge')}<a href="../cases/${id}.html" class="case">项目案例 ${icon('link')}</a>${ib('export','down','导出本次记录')}${ib('reset','undo','重新开始')}</div>`;
}
function go(chat,view='home'){
 if(running)return toast('请等待当前试运行结束。');
 const path=chat?'?view=coagents':'?view=helix';
 history.pushState({},'',path+(view==='home'?'':'&scene='+view));
 render();
}
let cfg=config(),runs=[],running=false,zoom=1,selected=0,mode='setup',progress=[],current=null;
const defs=[
 [26,174,'play','任务接入','接收目标与约束','#2474ff'],
 [262,174,'branch','任务编排','并行分派两项任务','#8554db'],
 [504,45,'doc','产品分析','提炼需求与验收标准','#dc7a21'],
 [504,305,'code','研发核查','检查风险与依赖','#008e91'],
 [746,174,'device','设备执行','等待任务回执','#3456e6'],
 [746,390,'inbox','产物回传','交付两份 Markdown','#139669']
];
const placement=()=>defs.map(([x,y])=>[x,y]);
let pos=placement();
function edges(){
 const links=cfg.order==='parallel'?[[0,1],[1,2],[1,3],[2,4],[3,4],[4,5]]:[[0,1],[1,2],[2,3],[3,4],[4,5]];
 return links.map(([a,b])=>{
  const [x,y]=pos[a],[u,v]=pos[b],vertical=a===4||a===2&&b===3;
  const path=vertical?`M${x+94} ${y+112}C${x+94} ${y+160} ${u+94} ${v-50} ${u+94} ${v}`:
    `M${x+188} ${y+56}C${x+225} ${y+56} ${u-37} ${v+56} ${u} ${v+56}`;
  return `<path class="${progress[a]||''}" d="${path}"/>`;
 }).join('');
}
function nodes(){
 return defs.map(([, ,glyph,label,desc,color],i)=>{
  const stat=progress[i]||'';
  const sub=[cfg.text,cfg.order==='parallel'?'并行分派 · 2 个分支':'依次执行 · 产品优先',desc,desc,cfg.executor+' / '+cfg.device,current?.receipt?'2 份原件已回传':'输出 2 份 Markdown'][i];
  return `<button class="block ${stat} ${selected===i?'selected':''}" data-node="${i}" style="--node:${color};left:${pos[i][0]}px;top:${pos[i][1]}px" aria-pressed="${selected===i}"><strong><i>${icon(glyph)}</i>${label}<b>${stat==='done'?'✓':stat==='bad'?'!':stat==='working'?'•••':'⠿'}</b></strong><span>${esc(sub)}</span><small>${['文本输入','分流策略','产品经理','研发工程师','执行器','交付物'][i]}</small></button>`;
 }).join('');
}
const nodeHelp=['任务会按原文传给两个岗位。改动后再次试运行，历史记录仍保留原始输入。','并行模式分别派发任务。顺序模式先交需求说明，研发再引用同轮产品稿。','产品经理从任务中提取预算、使用场景和验收建议。缺失信息保留为待确认项。','研发检查技术约束，输出可逐项核对的清单。顺序执行时，可在清单中看到前置材料。','每次执行都有独立命令编号。断开模拟设备后试运行，可观察任务如何停在回执之前。','仅当本次命令收到设备回执，才会开放文件下载与协作移交。'];
function setup(){
 return `<div class="panel-top"><span class="node-symbol" style="--node:${defs[selected][5]}">${icon(defs[selected][2])}</span><h2>${defs[selected][3]}</h2></div>
 <p class="hint">${nodeHelp[selected]}</p>
 <label>任务内容<textarea id="task" rows="4" maxlength="600">${esc(cfg.text)}</textarea></label>
 <div class="presets">${btn('lamp','阅读灯需求')}${btn('launch','新品首发')}</div>
 <label>分工方式<select id="order">${option('parallel','并行 · 产品与研发同时开始',cfg.order)}${option('serial','顺序 · 先产品，后研发',cfg.order)}</select></label>
 <div class="pair"><label>执行器<select id="executor">${['DeepSeek','Codex','Claude Code'].map(x=>option(x,x,cfg.executor)).join('')}</select></label>
 <label>绑定设备<select id="device">${['设计组工作站','研发组工作站'].map(x=>option(x,x,cfg.device)).join('')}</select></label></div>
 <label class="fault"><input type="checkbox" id="offline" ${cfg.offline?'checked':''}>模拟设备离线</label>
 <p class="hint">离线时不会返回原件。恢复设备后可以重试。</p>`;
}
function result(r,history=false){
 const ok=!!r.receipt;
 return `<div class="result ${ok?'good':'failed'}"><strong>${icon(ok?'check':'device')} ${ok?'执行完成 · 已收到回执':'设备离线 · 未收到回执'}</strong>
 <p>${ok?'两份原件已回传，可以移交项目群复核。':'命令已下发，尚无设备确认。当前任务不计为完成。'}</p></div>
 <dl>${[['命令',r.id],['发布版本',r.release],['运行实例',r.instance],['执行器',r.config.executor],['设备',r.config.device],['任务回执',r.receipt||'未收到']].map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
 <p class="hint">${esc(r.config.text)}</p>
 ${r.files.map((_,i)=>btn('inspect:'+r.id+':'+i,names[i]+'.md','doc','file')).join('')}
 ${history?'':ok?btn('handoff','移交到 CoAgents','chat','primary full'):btn('retry','恢复设备并重试','undo','primary full')}
 <details><summary>实例准备记录</summary>${r.preparation.map(e=>`<p>${esc(e.message)}</p>`).join('')}</details>`;
}
function audit(){
 if(!runs.length)return '<p class="hint">试运行后，可在这里逐次核对输入、执行器和回执。</p>';
 return runs.slice().reverse().map(r=>`<details><summary>${r.id}　${r.config.executor}　${r.receipt?'已回传':'无回执'}</summary>${result(r,true)}</details>`).join('');
}
function inspector(){
 $('#inspect').innerHTML=`<div class="tabs">${[['setup','节点配置'],['result','运行结果'],['history','历史记录']].map(([k,l])=>btn('mode:'+k,l,'',mode===k?'on':'')).join('')}</div>
 <div class="inner">${mode==='setup'?setup():mode==='history'?audit():running?'<div class="waiting">正在执行，请查看画布和日志…</div>':current?result(current):'<p class="hint">还没有试运行，点击右上方按钮开始。</p>'}</div>`;
}
function resize(){
 const viewport=$('.viewport');if(!viewport)return;
 const scale=Math.min(viewport.clientWidth/960,viewport.clientHeight/560,1.35)*zoom;
 $('.board').style.transform='scale('+scale+')';
 $('.bounds').style.width=960*scale+'px';$('.bounds').style.height=560*scale+'px';
 $('#zoom').textContent=Math.round(zoom*100)+'%';
}
function invalidate(){
 if(current){current=null;progress=[];$('#log-status').textContent='配置已更新';log('新配置尚未运行，上次结果可在历史记录中查看。')}
 paint();
}
function paint(){
 if(!$('#blocks'))return;
 $('#blocks').className=cfg.order;
 $('#blocks').innerHTML=nodes();$('#edges').innerHTML=edges();
 $('#devices').textContent=cfg.offline?'模拟设备离线':'模拟设备在线';$('#devices').className=cfg.offline?'offline':'';
}
function runner(){
 app.innerHTML=`<header class="top">${brand(false)}<span class="divider"></span>${btn('hx:home','任务','back','return-hx')}<h1>需求评审工作流</h1><span class="ver">v1.0.0</span>${tools(false)}
 ${btn('run',running?'运行中…':'试运行','play','primary',running?'disabled':'')}</header>
 <section id="workspace" class="studio"><aside class="rail">${ib('mode:setup','flow','工作流配置')}${ib('mode:history','time','历史记录')}${ib('mode:result','inbox','运行结果')}<div class="grow"></div>${ib('chat','chat','切换到 CoAgents')}<a href="agent-steps.html?view=helix" aria-label="手动部署" title="手动部署">${icon('gear')}</a></aside>
 <section class="canvas-area"><div class="canvas-head"><strong>编排画布</strong><span id="devices"></span><a href="agent-steps.html?view=helix">手动部署 ${icon('link')}</a></div>
 <div class="viewport"><div class="bounds"><div class="board"><svg id="edges" viewBox="0 0 960 560" aria-hidden="true"></svg><div id="blocks"></div></div></div></div>
 <div class="canvas-tools"><span>选择节点查看配置，拖动可调整位置</span><div>${ib('smaller','minus','缩小')}<small id="zoom"></small>${ib('larger','plus','放大')}${ib('fit','fit','恢复布局')}</div></div>
 <div class="console"><div><strong>运行日志</strong><span id="log-status">${current?current.id:'就绪'}</span></div><ol id="log" aria-live="polite"></ol></div>
 </section><aside id="inspect"></aside></section>`;
 paint();inspector();resize();
 if(current)log(current.receipt?'已收到回执，打开运行结果查看原件。':'设备未确认，请检查运行结果。');
 else log('修改任务或使用默认示例，点击「试运行」查看任务如何分派。');
}
function log(message){
 const ol=$('#log');if(!ol)return;
 const li=document.createElement('li');li.textContent=message;ol.append(li);ol.scrollTop=ol.scrollHeight;
}
async function run(){
 if(running)return;
 const data={...cfg,text:cfg.text.trim()};
 const {steps}=runPlan(data);
 running=true;progress=[];current=null;mode='result';runner();
 $('#log').replaceChildren();log('发布版本 1.0.0 已就绪，开始接收任务。');
 const delay=matchMedia('(prefers-reduced-motion: reduce)').matches?80:480;
 for(const names of steps){
  const indices=names.map(n=>defs.findIndex(d=>d[3]===n));
  for(const i of indices)progress[i]='working';
  paint();log(names.join('、')+' · '+['接收原始要求',data.order==='parallel'?'并行派发':'按依赖派发','整理交付要求','检查技术约束',data.device+' / '+data.executor,'整理两份原件'][indices[0]]);
  $('#log-status').textContent=names.join(' / ');
  await tick(delay);
  for(const i of indices)progress[i]=i===4&&data.offline?'bad':'done';
 }
 current=simulate(data,runs.length+1);runs.push(current);running=false;
 if(!isChat()&&$('.studio')){
  paint();inspector();
  const b=$('[data-do=run]');b.disabled=false;b.innerHTML=icon('play')+'再次运行';
  $('#log-status').textContent=current.id;
  log(current.receipt?'设备已确认 '+current.receipt+'，可下载原件或移交协作。':'未收到回执，未生成交付物。');
  if(innerWidth<861)$('#inspect').scrollIntoView({block:'start'});
 }
}

let group,conversation,source,scope,composer='',target=0,editId=null;
let roomName='',roomIndex=0,rooms=[];
function storeRoom(){
 rooms[roomIndex]={group,conversation,source,scope,composer,target,roomName,title:groupTitle(),status:pending()};
}
function selectRoom(i){
 panelTab='work';storeRoom();roomIndex=i;
 ({group,conversation,source,scope,composer,target,roomName}=rooms[i]);
 close();go(true,'room');
}
function createRoom(){
 const text=$('#new-text').value.trim(),name=$('#room-name').value.trim();
 if(!name||!text)throw Error('请填写项目名称和目标。');
 panelTab='work';storeRoom();roomIndex=rooms.length;roomName=name;
 source=null;scope='';composer='';target=0;conversation=[];
 group=transition(prepare('DeepSeek'),'goal',{text});
 say(3,text);say(0,'我先整理产品需求，陈序核查研发风险。请确认本轮优先核对的范围。');
 say(2,'我负责独立复核。原件修订后会重新核对。');
 close();go(true,'room');
}
function say(who,text,files=[]){conversation.push({who,text,files,revision:group.revision});}
function starter(){
 panelTab='work';rooms=[];roomName='';roomIndex=0;
 source=null;scope='';group=transition(prepare('DeepSeek'),'goal',{text:example});
 conversation=[];composer='';target=0;
 say(3,example);say(0,'收到。我来整理使用场景和验收建议。预算口径还需要你确认一下。');
 say(1,'我会同步核对供电、成本和样机测试条件，交稿后请周晴独立复核。');
}
function clarify(){
 if(/阅读灯|台灯/.test(group.goal))return ['200 元的预算包含哪些部分？'.replace('200 元',group.goal.match(/\d+(?:\.\d+)?\s*元/)?.[0]||'这次'),['整灯含配件','只算灯体','先保留为待确认项']];
 return ['这轮优先核对哪一项？',['交付范围','技术风险','时间安排']];
}
function deliver(){
 const files=filesFor(group);
 say(0,'整理好了，请核对需求范围和验收建议。',[files[0].id]);
 say(1,'研发清单已提交，未验证的内容仍按待确认处理。',[files[1].id]);
}
function handoff(){
 panelTab='work';storeRoom();roomIndex=rooms.length;target=0;
 source=transfer||current;transfer=null;roomName='移交评审 · '+source.id;group=groupFromRun(source);conversation=[];composer='';scope='由 HeliX 移交';
 say(3,group.goal);say(0,'已接收 '+source.id+' 的任务回执和两份原件，等待团队复核。');deliver();
 go(true,'room');
}
function face(i){
 const colors=['#ffdccc','#c6ddfc','#ddd4ff','#17253e'];
 if(i===3)return '<span class="avatar me">我</span>';
 const hair=['M8 26Q3 6 19 6T32 30L23 24 12 30Z','M9 19Q4 6 17 7L15 3Q36 3 30 19Z','M8 28Q2 12 15 7Q35 2 33 33L26 31 16 24Z'];
 return `<span class="avatar"><svg viewBox="0 0 40 40"><rect width="40" height="40" fill="${colors[i]}"/><path fill="#343147" d="${hair[i]}"/><path fill="${['#f27556','#417bd0','#7954be'][i]}" d="M4 43Q7 24 20 27Q34 24 37 43"/><rect x="10" y="10" rx="9" width="20" height="20" fill="#ffdec0"/><path fill="#373247" d="${i===1?'M9 15Q10 1 32 10L29 16 25 12 13 16Z':'M8 21Q5 6 20 6T31 22L22 12Q18 19 8 21'}"/><g fill="#26223a"><circle cx="16" cy="21" r="1.1"/><circle cx="24" cy="21" r="1.1"/></g><path d="M18 25q2 2 4 0" stroke="#ae665b" fill="none"/></svg></span>`;
}
const fileTitle=f=>names[roles.indexOf(f.author)];
function fileButton(f){
 return `<button class="attachment" data-do="file:${f.id}"><i>${icon('doc')}</i><span>${fileTitle(f)}.md<small>${f.author} · v${f.version}　${f.revision!==group.revision?'历史文件':checked(f)?'已复核':'待复核'}</small></span>${icon('link')}</button>`;
}
function message(m){
 return `<article class="msg ${m.who===3?'mine':''}">${face(m.who)}<div><div class="author">${actors[m.who]} <small>${fields[m.who]}</small></div><p>${esc(m.text)}</p>${m.files.map(id=>fileButton(group.files.find(f=>f.id===id))).join('')}</div></article>`;
}
function pending(){
 const files=filesFor(group),next=files.find(f=>!checked(f));
 return group.accepted?'已验收':!files.length?'待答复':next?'待复核':'待验收';
}
function nextAction(){
 const files=filesFor(group),next=files.find(f=>!checked(f));
 if(group.accepted)return btn('export','导出交付记录','down','primary full');
 if(!files.length)return btn('answer','确认本轮范围','chat','primary full');
 if(next)return btn('file:'+next.id,'复核'+fileTitle(next),'doc','primary full');
 return btn('accept','验收两份原件','check','primary full');
}
function conversationPanel(){
 const files=filesFor(group);
 const [question,answers]=clarify();
 return `<div class="date">目标 v${group.revision} · ${source?'来自 HeliX / '+source.id:'项目群聊'}</div>
 ${conversation.map(message).join('')}
 ${!files.length?`<section class="clarify" id="question"><strong>${icon('bulb')}需要你确认</strong><h3>${esc(question)}</h3><div>${answers.map((a,i)=>btn('answer:'+i,esc(a))).join('')}</div></section>`:''}
 ${files.length?`<div class="chat-progress">${icon('inbox')}<span>${group.accepted?'负责人已验收':ready(group)?'复核完毕，等待负责人验收':'已复核 '+files.filter(checked).length+' / 2 份'}</span>${nextAction()}</div>`:''}`;
}
function team(){
 return actors.map((a,i)=>`<div class="member">${face(i)}<span>${a}<small>${fields[i]}</small></span>${i===3?'<small>负责人</small>':btn('mention:'+i,'@','','ib',`aria-label="提及${a}"`)}</div>`).join('');
}
let panelTab='work';
function desk(){
 const files=filesFor(group);
 const tabs='<div class="room-tabs">'+[['work','待办'],['files','交付'],['members','成员'],['log','记录']].map(([id,label])=>btn('panel:'+id,label,'','',`aria-pressed="${id===panelTab}"`)).join('')+'</div>';
 if(panelTab==='log')return tabs+'<ol class="journal">'+group.events.slice().reverse().map(e=>'<li>'+esc(e.message)+'</li>').join('')+'</ol>'+btn('journal','查看全部版本','time','outline');
 if(panelTab==='members')return tabs+team();
 if(panelTab==='files')return tabs+'<section><h3>交付与验收</h3>'+nextAction()+(group.files.length?group.files.slice().reverse().map(fileButton).join(''):'<p class="hint">确认范围后，原件会出现在这里。</p>')+'</section>';
 return tabs+`<section class="plan"><h3>交付进度 <small>${files.filter(checked).length} / 2 已复核</small></h3>
 <div class="milestones">${['明确需求','团队交稿','独立复核','人工验收'].map((l,i)=>`<div class="${[true,files.length===2,ready(group),group.accepted][i]?'done':''}"><i>${icon('check')}</i>${l}</div>`).join('')}</div>
 ${nextAction()}
 ${files.length?btn('return','退回并说明修改要求','','backlog'):''}</section>
 <section><h3>当前原件 <small>${files.length} 份</small></h3>
 ${files.length?files.map(fileButton).join(''):names.map((n,i)=>`<div class="due">${icon('doc')}${n}<small>${actors[i]} · 待交稿</small></div>`).join('')}</section>
 <section><h3>参与成员 <small>4 人</small></h3>${team()}</section>
 ${source?`<section><h3>运行来源</h3><p>${source.id} / ${source.config.executor} / ${source.instance}</p></section>`:''}`;
}
function groupTitle(){return roomName||(/阅读灯|台灯/.test(group.goal)?'阅读灯需求评审':/首发/.test(group.goal)?'新品首发评审':'需求评审项目')}
function chat(){
 const title=groupTitle();
 app.innerHTML=`<div class="chat-app">${co.side()}
 <section id="workspace" class="room"><header class="top">${ib('menu','menu','打开项目导航')}${btn('co:home','工作台','back','room-home')}<div><h1>${esc(title)}</h1><small>4 位成员 · ${pending()}</small></div>${tools(true)}${btn('desk','<span>工作安排</span>','inbox','room-work','aria-label="工作安排"')}</header>
 <div class="talk"><section class="messages" aria-label="项目消息"><div class="transcript">${conversationPanel()}</div></section>
 <div class="composer"><form id="chat-form"><textarea rows="2" maxlength="600" aria-label="群消息" placeholder="输入消息，@ 同事查询进展，或发布新要求…">${esc(composer)}</textarea>
 <div><select aria-label="提及同事" id="target">${actors.slice(0,3).map((a,i)=>option(i,'@'+a,target)).join('')}</select>${btn('goal','新要求','plus','soft')}<button class="primary ib" aria-label="发送消息">${icon('up')}</button></div></form><small>合成群聊 · 同事按项目状态和模板回复，可编辑原件并作出验收决定</small></div></div></section>
 <aside class="desk">${desk()}</aside></div>`;
 const scroll=$('.messages');scroll.scrollTop=scroll.scrollHeight;
}
const viewName=()=>new URLSearchParams(location.search).get('scene')||'home';
let transfer=null;
const ui={app,icon,btn,ib,esc,modal,close,toast,save,tools,$,face,room:groupTitle,pending,
 otherRooms:()=>{storeRoom();return rooms.flatMap((item,i)=>i===roomIndex?[]:[{title:item.title,status:item.status,i}])},
 selectRoom,createRoom,show:view=>go(isChat(),view),
 handoff:r=>{transfer=r;return act('handoff')}};
const hx=helixPlatform(ui),co=coWorkspace(ui);
function render(){
 document.body.dataset.view=isChat()?'coagents':'helix';
 document.title=isChat()?'CoAgents · 数字同事协作':'HeliX · 数字员工运行平台';
 const view=viewName();
 if(isChat()){
   if(['room','files','revision','approve'].includes(view))chat();else co.home();
 }else if(['canvas','serial','offline'].includes(view))runner();
 else hx.start(view);

}
function revision(reason=''){
 scope='';
 if(reason){
  group=transition(group,'return',{evidence:reason});
  const text=group.goal.split('\n修订要求：')[0].slice(0,600);
  group.goal=text+'\n修订要求：'+reason;
  say(3,'退回修订：'+reason);say(0,'上轮原件和复核记录已归档，请重新确认范围。');
 }else{
  const text=$('#new-text').value.trim();
  if(!text)throw Error('请填写新要求。');
  group=transition(group,'goal',{text});source=null;composer='';
  say(3,text);say(0,'已更新目标。确定范围后，我和陈序分别交稿。');
 }
 close();chat();
}
function close(){editId=null;sheet.close()}
function workFile(id){
 const f=group.files.find(file=>file.id===id);
 if(!f)return;
 const old=f.revision!==group.revision;
 const version=`目标 v${f.revision} · ${f.author}原件 v${f.version}`;
 const history=f.history.map(item=>`<details><summary>旧稿 v${item.version} · ${item.reviews.length} 条复核</summary><pre>${esc(item.text)}</pre>${item.reviews.map(r=>`<p>${r.reviewer}：${esc(r.evidence)}</p>`).join('')}</details>`).join('');
 modal(fileTitle(f)+'.md',`<div class="file-info"><span>${version}</span>${btn('download:'+id,'下载原件','down')}</div>
 <textarea id="editor" maxlength="5000" aria-label="原件正文" ${old?'readonly':''}>${esc(f.text)}</textarea>
 ${old?'<p>已归档，只读。</p>':`<div class="file-info"><small id="dirty">改稿后需要重新复核。</small>${btn('save:'+id,'保存修订','','outline','disabled')}</div>`}
 ${history}
 ${f.reviews.map(r=>`<div class="proof"><strong>${r.reviewer}已核对 v${r.version}</strong><p>${esc(r.evidence)}</p></div>`).join('')}
 ${old?'':checked(f)?nextAction():`<form id="review"><h3>独立复核</h3><label>模拟复核人<select id="reviewer">${[2,0,1].map(i=>`<option value="${i}" ${roles[i]===f.author?'disabled':''}>${actors[i]} · ${fields[i]}${roles[i]===f.author?'（作者）':''}</option>`).join('')}</select></label>
 <label>引用当前版本的依据<select id="quote">${f.text.split('\n').filter(t=>t.trim()&&!t.startsWith('#')).slice(0,25).map(line=>option(esc(line.slice(0,160)),esc(line.slice(0,62)),'')).join('')||option(esc(f.text.slice(0,160)),esc(f.text.slice(0,62)),'')}</select></label>
 <label>复核意见<textarea id="evidence" required maxlength="480" rows="2" placeholder="说明这条依据是否满足要求"></textarea></label>
 <div class="row">${btn('sample','填入示例意见','','outline')}<button class="primary">确认复核 v${f.version}</button></div></form>`}`,true);
 editId=id;
}
function changed(){return editId!==null&&$('#editor')?.value!==group.files.find(f=>f.id===editId)?.text}
function safeClose(){
 if(changed()){
  $('#dirty').textContent='尚未保存。请先保存，或撤销编辑。';
  if(!$('#discard'))$('#dirty').insertAdjacentHTML('beforeend',btn('discard','撤销编辑','','outline','id="discard"'));
  $('#dirty').scrollIntoView({block:'center'});return false;
 }
 close();return true;
}
sheet.oncancel=e=>{e.preventDefault();safeClose()};
function acceptBox(){
 modal('人工验收',`<p>请核对两份原件的当前版本与复核依据。此决定只接受本轮评审材料。</p>
 ${filesFor(group).map(f=>`<div class="proof"><b>${fileTitle(f)} v${f.version}</b><p>${esc(f.reviews.at(-1)?.evidence)}</p></div>`).join('')}
 <label>验收意见<textarea id="decision" maxlength="600" rows="3">两份当前原件均已复核，接受本轮评审材料。待确认事项留到下一轮验证。</textarea></label>
 <div class="row">${btn('return','退回修改','','outline')}${btn('approve','确认验收','check','primary')}</div>`);
}
function reset(){
 if(isChat()){starter();co.reset()}else{hx.reset();cfg=config();runs=[];current=null;mode='setup';progress=[];zoom=1;selected=0;pos=placement()}
 close();render();toast('已重置当前演示');
}

function act(action){
 const [a,arg,part]=action.split(':'),n=Number(arg);
 if(a==='close'){transfer=null;return safeClose();}
 if(a==='discard'){close();return}
 if(a==='hx'&&!running)return hx.act(action.split(':').slice(1));
 if(a==='co')return co.act(action.split(':').slice(1));
 if(a==='about')return modal('关于这次演示',`<div class="row">${btn('export','导出记录','down','outline')}${btn('reset','重新开始','undo','outline')}</div><p>${notice}</p><p>${isChat()?'从待办核查原件、接手材料或审核经验。也可以进入项目群，确认范围、独立复核并由负责人验收。':'从任务工作集处理权限或掉线，也可新建任务，选择数字员工发送。任务编排页可以切换串行和并行。'}</p><a class="outline" href="agent-steps.html?view=${isChat()?'coagents':'helix'}">逐步体验部署与复核 ${icon('link')}</a>`);
 if(a==='export'){
  if(changed())return safeClose();
  storeRoom();save('agent-session.json',JSON.stringify({kind:'synthetic-workflow-demo',realModel:false,realDevice:false,runs,group,source,conversation,rooms,helix:hx.data(),workspace:co.data()},null,2));return;
 }
 if(running)return toast('请等待当前试运行结束。');
 if(a==='reset')return modal('重新开始？',`<p>清空当前${isChat()?'工作台的所有项目群、验收及经验记录':'任务、设备、画布配置和运行历史'}。另一个工作台保持原状。</p><div class="row">${btn('close','取消','','outline')}${btn('confirm-reset','重置当前演示','','primary')}</div>`);
 if(a==='confirm-reset'){transfer=null;return reset();}
 if(a==='chat'||a==='helix'){close();go(a==='chat');return}
 if(a==='mode'){mode=arg;inspector();return}
 if(a==='smaller'||a==='larger'||a==='fit'){
  if(a==='fit'){zoom=1;pos=placement();paint()}
  else zoom=Math.max(.65,Math.min(1.7,zoom+(a==='larger'?.15:-.15)));
  resize();return;
 }
 if(a==='lamp'||a==='launch'){
  cfg.text=a==='lamp'?example:'为智能门锁新品首发准备上线材料，首批预算 5000 元，整理产品需求与研发上线清单。';
  inspector();invalidate();return;
 }
 if(a==='run'||a==='retry'){
  if(a==='retry')cfg={...current.config,offline:false};
  return run();
 }
 if(a==='inspect'){
  const r=runs.find(x=>x.id===arg);
  return modal(names[part]+'.md',`<p>${arg} / ${r.instance} / ${r.receipt}</p><pre>${esc(r.files[part])}</pre>${btn('get:'+arg+':'+part,'下载原件','down','primary')}`);
 }
 if(a==='get'){save(arg+'-'+names[part]+'.md',runs.find(x=>x.id===arg).files[part],'text/markdown');return}
 if(a==='handoff'){
  if($('.studio'))transfer=null;
  if(group.files.length||group.revision>1||conversation.length>3||composer)
   return modal('用这次结果开始新一轮协作？',`<p>会为这次移交新建评审群。原群和文件仍可从项目列表打开。</p><div class="row">${btn('export','导出已有记录','down','outline')}${btn('confirm-handoff','确认移交','','primary')}</div>`);
  return handoff();
 }
 if(a==='confirm-handoff'){close();return handoff()}
 if(a==='menu')return modal('项目导航',`<div class="stack">${btn('co:home','工作台','inbox')}${btn('goal','发布新要求','plus')}${btn('journal','项目记录','time')}${btn('helix','HeliX 运行台','flow')}${btn('export','导出记录','down')}${btn('reset','重新开始','undo')}<a href="../cases/coagents.html">CoAgents 项目案例</a><a href="../">个人主页</a></div>`);
 if(a==='panel'){
  panelTab=arg;
  if($('.mobile-desk'))$('.mobile-desk').innerHTML=desk();
  if($('.desk'))$('.desk').innerHTML=desk();
  return;
 }
 if(a==='desk'){
  if(innerWidth<=1150)return modal('工作安排',`<div class="mobile-desk">${desk()}</div>`);
  const hidden=$('.chat-app').classList.toggle('fold');
  $('.room-work span').textContent=hidden?'工作安排':'收起工作';
  return;
 }
 if(a==='latest'){$('.messages').scrollTop=$('.messages').scrollHeight;return}
 if(a==='pending'){
  if(group.accepted)return toast('当前项目已验收。');
  if(!filesFor(group).length)return act('answer');
  if(ready(group))return acceptBox();
  return workFile(filesFor(group).find(f=>!checked(f)).id);
 }
 if(a==='mention'){
  close();target=n;$('#target').value=n;$('#chat-form textarea').focus();return;
 }
 if(a==='journal')return modal('项目记录',`<p>${esc(group.goal)}</p>${group.files.map(fileButton).join('')}<ol class="journal">${group.events.slice().reverse().map(e=>`<li>${esc(e.message)}</li>`).join('')}</ol>`);
 if(a==='goal')return modal('发布新要求',`<p>开始新一轮分工。旧原件和复核记录保存在项目记录里。</p><label>项目目标<textarea id="new-text" maxlength="600" rows="5">${esc(composer||group.goal.slice(0,600))}</textarea></label>${btn('publish','发到项目群','send','primary')}`);
 if(a==='publish')return revision();
 if(a==='answer'){
  close();
  if(!arg){$('#question').scrollIntoView({block:'center'});$('#question button').focus();return}
  if(filesFor(group).length)return;
  scope=clarify()[1][n];say(3,scope);group=drafts(group,scope,'parallel');deliver();chat();return;
 }
 if(a==='file'){
  if(changed())return safeClose();
  return workFile(n);
 }
 if(a==='download'){
  const f=group.files.find(file=>file.id===n);save(fileTitle(f)+'-v'+f.version+'.md',f.text,'text/markdown');return;
 }
 if(a==='save'){
  group=transition(group,'edit',{id:n,text:$('#editor').value});
  const f=group.files.find(file=>file.id===n);
  say(roles.indexOf(f.author),'已修订《'+fileTitle(f)+'》至 v'+f.version+'，请按新版本重新复核。',[f.id]);chat();return workFile(n);
 }
 if(a==='sample'){
  $('#evidence').value='已核对所引内容与本轮范围。待确认项保留，后续需补充验证记录。';$('#evidence').focus();return;
 }
 if(a==='accept'){
  if(changed())return safeClose();
  return acceptBox();
 }
 if(a==='approve'){
  const evidence=$('#decision').value.trim();group=verdict(group,evidence);say(3,'已验收。'+evidence);close();chat();return;
 }
 if(a==='return')return modal('退回原作者',`<p>本轮原件与复核记录会归档。新的要求会写入下一轮原件。</p><label>修改要求<textarea id="decision" rows="4" maxlength="180" placeholder="请补充需要修改的具体内容"></textarea></label>${btn('rework','确认退回','','primary')}`);
 if(a==='rework'){
  const reason=$('#decision').value.trim();if(!reason)throw Error('请填写修改要求。');
  revision(reason);
 }
}
function fail(e){
 if(sheet.open){
  let line=$('#error');
  if(!line){line=document.createElement('p');line.id='error';line.role='alert';$('.paper').append(line)}
  line.textContent=e.message;line.scrollIntoView({block:'nearest'});
 }else toast(e.message);
}
let drag=null,moved=false;
document.addEventListener('pointerdown',e=>{
 const node=e.target.closest('[data-node]');moved=false;
 if(!node||running||e.button!==0||innerWidth<861)return;
 const i=+node.dataset.node;node.setPointerCapture(e.pointerId);
 drag={node,i,x:e.clientX,y:e.clientY,orig:[...pos[i]],scale:$('.board').getBoundingClientRect().width/960};
});
document.addEventListener('pointermove',e=>{
 if(!drag)return;
 const {node,i,x,y,orig,scale}=drag;
 const dx=(e.clientX-x)/scale,dy=(e.clientY-y)/scale;
 if(!moved&&Math.hypot(dx,dy)<5)return;
 moved=true;pos[i]=[Math.max(2,Math.min(769,orig[0]+dx)),Math.max(2,Math.min(444,orig[1]+dy))];
 node.style.left=pos[i][0]+'px';node.style.top=pos[i][1]+'px';$('#edges').innerHTML=edges();
});
for(const event of ['pointerup','pointercancel'])document.addEventListener(event,()=>drag=null);
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-do],[data-node]');if(!b)return;
 if(b.dataset.node){
  if(moved||running)return;
  selected=+b.dataset.node;mode='setup';paint();inspector();
  if(innerWidth<861)$('#inspect').scrollIntoView({block:'start'});
  else $('#blocks [data-node="'+selected+'"]').focus({preventScroll:true});
  return;
 }
 try{Promise.resolve(act(b.dataset.do)).catch(fail)}catch(err){fail(err)}
});
document.addEventListener('input',e=>{
 const t=e.target;
 if(t.id?.startsWith('hx-'))hx.input(t);
 if(t.id==='co-find'){
  const list=[...document.querySelectorAll('.co-match')];
  list.forEach(b=>b.hidden=!b.textContent.includes(t.value.trim()));
  $('#co-none').hidden=list.some(b=>!b.hidden);
 }
 if(t.id==='task'){cfg.text=t.value;invalidate()}
 if(t.id==='editor'&&$('#dirty')){
  const dirty=changed();$('[data-do^="save:"]').disabled=!dirty;
  $('#dirty').textContent=dirty?'有未保存的修改。':'改稿后需要重新复核。';
  if($('#review button.primary'))$('#review button.primary').disabled=dirty;
 }
 if(t.closest('#chat-form')&&t.tagName==='TEXTAREA')composer=t.value;
});
document.addEventListener('change',e=>{
 const t=e.target;
 if(t.id==='co-file'&&t.files.length)co.checkUpload(t.files[0]).catch(fail);
 if(['order','device','executor','offline'].includes(t.id)){
  cfg[t.id]=t.id==='offline'?t.checked:t.value;invalidate();
 }
 if(t.id==='target')target=Number(t.value);
});
document.addEventListener('submit',e=>{
 e.preventDefault();
 try{
  if(e.target.id==='review'){
   if(changed())throw Error('请先保存当前修订。');
   const who=Number($('#reviewer').value),note=$('#evidence').value.trim();
   if(!note)throw Error('请填写复核意见。');
   const evidence='「'+$('#quote').value+'」'+note;
   group=transition(group,'review',{id:editId,reviewer:roles[who]||'市场',evidence});
   const f=group.files.find(file=>file.id===editId);
   say(who,'已复核《'+fileTitle(f)+'》v'+f.version+'。'+note);
   close();chat();
  }else if(e.target.id==='chat-form'){
   if(!composer.trim())return toast('请输入消息，或使用「新要求」更新项目目标。');
   const mention=actors.slice(0,3).findIndex(a=>composer.includes('@'+a));
   if(mention!==-1)target=mention;
   say(3,(mention===-1?'@'+actors[target]+' ':'')+composer.trim());
   say(target,feedbackFor(group,target));composer='';chat();$('#chat-form textarea').focus();
  }
 }catch(err){fail(err)}
});
document.addEventListener('keydown',e=>{
 if(!sheet.open&&$('.hx-shell')&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();act('hx:search');return}
 if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&['hx-prompt','hx-reply'].includes(e.target.id)){
  e.preventDefault();$('.hx-send .primary,.hx-follow .primary')?.click();return;
 }
 if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&e.target.matches('#chat-form textarea')){
  e.preventDefault();$('#chat-form').requestSubmit();
 }
});
addEventListener('beforeunload',e=>{if(changed()){e.preventDefault();e.returnValue=''}});
addEventListener('popstate',()=>{close();render()});
addEventListener('resize',resize);
starter();
const scene=new URLSearchParams(location.search).get('scene');
if(isChat()&&['files','revision','approve'].includes(scene)){
 scope='整灯含配件';say(3,scope);group=drafts(group,scope,'parallel');deliver();
 if(scene!=='files'){
  for(const f of filesFor(group)){
   group=transition(group,'review',{id:f.id,reviewer:'市场',evidence:'示例复核：已按 200 元整灯含配件的预算，检查'+fileTitle(f)+'中的范围。'});
  }
  say(2,'两份 v1 原件已按整灯预算核对。');
  if(scene==='revision'){
   group=transition(group,'edit',{id:1,text:group.files[0].text+'\n追加要求：支持床头夹装，需核对夹具成本。'});
   say(0,'需求说明已加入夹装要求，更新到 v2。请针对新版本重新复核。',[1]);
  }
 }
}
if(!isChat()&&scene==='serial')cfg.order='serial';
render();
if(!isChat()&&scene==='offline'){cfg.offline=true;run().catch(fail)}
