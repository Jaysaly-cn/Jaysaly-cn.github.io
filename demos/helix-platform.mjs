import {advance,createTask,taskSet,people,stages,attention,active,ended,nextTurn,examples} from './agent-tasks.mjs';
import {names} from './agent-workspace-flow.mjs';

export function helixPlatform(ui){
 const {app,icon,btn,ib,esc,modal,close,toast,save,tools,show,handoff,$}=ui;
 let tasks,online,serial,tab,layout,query,draft,opened,deviceFilter,expanded;
 let playing=new Set();
 function reset(){
   tasks=taskSet();serial=tasks.length;online=[true,false];tab='workset';layout='board';
   query='';deviceFilter='';opened=null;expanded=true;playing.clear();
   draft={text:'',employee:0,executor:people[0].executor,order:'parallel',permission:false};
 }
 reset();
 const connected=t=>online[t.employee===1?1:0];
 const deviceName=i=>people[i].device;
 const state=t=>`<span class="hx-stage ${t.state}">${stages[t.state]}</span>`;
 const small=text=>`<small>${text}</small>`;
 const link=(a,l,i,selected=false)=>btn('hx:'+a,l,i,'side-link'+(selected?' current':''));
 function side(page){
   return `<aside class="hx-side">
   <div class="native-brand"><a href="../">${icon('dna')}HeliX</a>${ib('hx:search','search','搜索任务')}${ib('hx:collapse','panel','收起导航')}</div>
   ${link('new','新建任务','plus',page==='new')}
   ${link('home','任务','square',page==='home'||page==='detail')}
   ${link('canvas','任务编排','flow')}
   <h4>资源</h4>${link('people','数字员工','bot',page==='people')}${link('devices','我的设备','device',page==='devices')}
   <a class="side-link" href="agent-steps.html?view=helix">${icon('box')}员工包与部署</a>
   <h4>协作</h4>${btn('chat','CoAgents','chat','side-link')}
   <div class="grow"></div><a href="../cases/helix.html" class="side-link">${icon('book')}项目案例</a>
   <div class="hx-owner"><b>俞</b><div>演示工作区${small('项目负责人')}</div>${ib('about','gear','演示说明')}</div></aside>`;
 }
 const head=(title,sub,action='',i='square')=>`<div class="hx-head"><div class="hx-page-title">${icon(i)}<div><h1>${title}</h1>${small(sub)}</div></div>${action}</div>`;
 const emp=t=>people[t.employee];
 function item(t,card=false){
   const hint=({permission:'需要确认',blocked:'恢复并重试',review:'查看原件',queued:'等待领取',running:'查看进度',stopped:'查看原因',done:'已归档'})[t.state];
   return btn('hx:task:'+t.id,`<code>${t.id}</code><b class="hx-avatar a${t.employee}">${emp(t).name[0]}</b><span class="hx-title"><strong>${esc(t.title)}</strong>${small(emp(t).name+' · '+t.config.device+(t.turns.length?' · '+(t.turns.length+1)+' 轮':''))}</span>${state(t)}<span class="hx-hint">${hint}</span>${icon('right')}`,'',card?'hx-card':'hx-row');
 }
 const empty=text=>`<p class="hx-empty">${text}</p>`;
 function rows(list){
   if(!list.length)return empty('没有匹配的任务');
   return `<div class="hx-list">${list.map(t=>item(t)).join('')}</div>`;
 }
 function results(){
   const list=tasks.filter(t=>[t.title,t.id,emp(t).name,t.config.text,t.config.device].join(' ').toLowerCase().includes(query.trim().toLowerCase())&&(!deviceFilter||deviceFilter===t.config.device));
   if(tab==='history')return rows(list.filter(ended));
   if(tab==='workset')return rows(list.filter(attention));
   if(tab==='active')return rows(list.filter(active));
   const lanes=[['待执行','等待设备领取',['queued']],['执行中','已领取或正在执行',['running']],['需要处理','确认权限或处理阻塞',['blocked','permission']],['待验收','检查结果与交付物',['review']]];
   return (layout==='list'?rows(list.filter(t=>!ended(t))):`<div class="hx-lanes">${lanes.map(([title,hint,states])=>{
     const cards=list.filter(t=>states.includes(t.state));
     return `<section><b>${title} · ${cards.length}</b>${small(hint)}${cards.map(t=>item(t,true)).join('')||empty('暂无任务')}</section>`;
   }).join('')}</div>`)+`<div class="hx-end">${btn('hx:tab:history','已结束 · '+list.filter(ended).length+'　查看历史记录','time')}</div>`;
 }
 function home(){
   const summary=[['all','全部任务',tasks.length,'square'],['active','进行中的任务',tasks.filter(active).length,'play'],['workset','需要处理',tasks.filter(attention).length,'inbox'],['history','已完成',tasks.filter(t=>t.state==='done').length,'check']];
   return head('任务交付','查看任务状态与需要你处理的事项。',btn('hx:new','新建任务','plus','primary'))+
   `<div class="hx-summary">${summary.map(([k,l,n,i])=>btn('hx:tab:'+k,'<strong>'+n+'</strong>'+small(l)+icon(i),'',tab===k?'selected':'')).join('')}</div>
   <div class="hx-columns ${tab==='workset'?'':'alone'}"><div class="hx-panel">
   <div class="hx-tabs">${[['workset','我的工作集'],['all','全部任务'],['history','历史记录']].map(([k,l])=>btn('hx:tab:'+k,l,'',tab===k||k==='all'&&tab==='active'?'selected':'')).join('')}</div>
   <div class="hx-filter"><div>${icon('search')}<input aria-label="搜索任务" id="hx-search" placeholder="搜索任务、员工或设备" value="${esc(query)}"></div>
   ${tab==='all'?`<section>${btn('hx:layout:board','泳道','panel',layout==='board'?'selected':'')}${btn('hx:layout:list','列表','menu',layout==='list'?'selected':'')}</section>`:
    tab==='history'?`<select id="hx-device" aria-label="筛选设备"><option value="">全部设备</option>${[0,1].map(i=>`<option ${deviceFilter===deviceName(i)?'selected':''}>${deviceName(i)}</option>`).join('')}</select>`:
    small(tab==='active'?'正在执行或排队中':'按阻塞时长排序')}</div>
   <div id="hx-matches">${results()}</div></div>
   ${tab==='workset'?`<aside class="hx-panel hx-quick"><h3>活动速览 <b>${tasks.filter(active).length}</b></h3>${tasks.filter(active).map(t=>btn('hx:task:'+t.id,'<span>'+state(t)+'<strong>'+esc(t.title)+'</strong>'+small(emp(t).name)+'</span>'+icon('right'))).join('')||empty('暂无活动任务')}${btn('hx:tab:all','查看全部任务','arrow','full')}</aside>`:''}
   </div><div class="hx-foot">${icon('device')} 模拟工作站 · 样例任务可手动推进 ${btn('hx:canvas','打开编排画布','flow')}</div>`;
 }
 function compose(){
   return `<div class="hx-compose"><h1>新建任务</h1><p>选择数字员工，直接开始对话。</p>
   <div class="hx-panel"><textarea rows="5" maxlength="600" id="hx-prompt" aria-label="任务内容" placeholder="给数字员工发送消息，例如：请整理新品首发的上线清单…">${esc(draft.text)}</textarea>
   ${draft.attachment?btn('hx:remove',esc(draft.attachment.name)+' ×','doc','soft'):''}
   <div class="hx-send">${ib('hx:attach','attach','添加示例文件')}${btn('hx:choose','@ '+people[draft.employee].name,'','selected')}
   <select id="hx-executor" aria-label="执行器">${people.map(p=>`<option ${draft.executor===p.executor?'selected':''}>${p.executor}</option>`).join('')}</select>
   ${btn('hx:send','','up','primary ib','aria-label="发送给数字员工"')}</div></div>
   <div class="hx-options"><span>${people[draft.employee].device} · ${online[draft.employee===1?1:0]?'在线':'离线'}　 Enter 发送</span>
   <label><input type="checkbox" id="hx-consent" ${draft.permission?'checked':''}>读取前询问我</label></div>
   <h3>试试这样写</h3>${examples.map((s,i)=>btn('hx:example:'+i,s+icon('right'),'','hx-sample')).join('')}
   </div>`;
 }
 const taskById=id=>tasks.find(t=>t.id===id);
 function access(t){
   const action=(op,label,cls='primary')=>btn('hx:'+op+':'+t.id,label,'',cls);
   if(t.state==='permission')return `<section class="hx-request"><h3>需要确认</h3><p>允许 ${emp(t).name} 在本轮读取「${esc(t.attachment?.name||'项目示例资料')}」？本次只读，不影响其他轮次。</p>${action('deny','拒绝','outline')} ${action('allow','允许')}</section>`;
   if(t.state==='blocked')return `<section class="hx-request"><h3>执行遇到问题</h3><p>${t.ack?'设备已领取，执行中断。':'设备未领取，未收到回执。'}本次未返回文件。重试将新建命令并保留本轮记录。</p>${action('retry',connected(t)?'重新执行':'恢复设备并重试')}</section>`;
   if(active(t))return `<div class="hx-actions">${!playing.has(t)?action(t.state==='queued'?'claim':'finish',t.state==='queued'?'模拟设备领取':'模拟结果回传'):''}${action('cancel','停止当前任务','outline')}</div>`;
   if(t.state==='stopped')return action('retry','重新执行');
   return `<div class="hx-actions">${t.state==='review'?action('accept','验收本轮'):''}${action('handoff','移交到 CoAgents','outline')}</div>`;
 }
 function detail(t){
   const fileList=r=>r.run?r.run.files.map((_,i)=>btn('hx:read:'+r.id+':'+i,names[i]+'.md','doc','file')).join(''):'';
   return `<div class="hx-head">${ib('hx:home','back','返回任务')}<h1>${esc(t.title)}</h1>${ib('hx:details','panel','执行与验收')}</div>
   <div class="hx-detail ${expanded?'':'alone'}"><div class="hx-panel hx-thread">
   ${t.turns.map(r=>`<details><summary>${r.id} · ${stages[r.state]} · 上一轮记录</summary><p>${esc(r.config.text)}</p>${r.log.map(l=>small(l.note)).join('')}${fileList(r)}</details>`).join('')}
   <div class="hx-bubble">${esc(t.config.text)}${t.attachment?small(icon('attach')+' '+esc(t.attachment.name)):''}</div>
   <h3>${icon('bot')} ${emp(t).name}　${state(t)}</h3><p aria-live="polite">${t.log.at(-1).note}</p>
   ${fileList(t)}${access(t)}
   ${!active(t)&&t.state!=='permission'?`<div class="hx-follow"><textarea rows="2" id="hx-reply" aria-label="继续对话" maxlength="600" placeholder="继续对话…"></textarea>${btn('hx:continue:'+t.id,'','up','ib primary','aria-label="发送下一轮消息"')}</div>`:''}</div>
   ${expanded?`<aside class="hx-panel hx-info"><h3>执行与验收</h3>${state(t)}<dl>${[['命令',t.id],['执行器',t.config.executor],['设备',t.config.device],['任务回执',t.ack||'未收到'],['版本','1.0.0']].map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
   <h3>执行记录</h3><ol>${t.log.map(l=>'<li>'+l.note+'</li>').join('')}</ol>
   ${t.attachment?btn('hx:input:'+t.id,'查看输入文件','attach','outline'):''}</aside>`:''}</div>`;
 }
 function resources(devices){
   return head(devices?'我的设备':'数字员工',devices?'设备状态决定新任务能否被领取。':'选择数字员工，查看绑定的设备和执行器。','',devices?'device':'bot')+
    '<div class="hx-resources">'+people.slice(0,devices?2:3).map((p,i)=>`<article class="hx-panel"><h2>${icon(devices?'device':'bot')} ${devices?p.device:p.name+' · '+p.role}</h2>
    <p>${devices?people.filter(q=>p.device===q.device).map(q=>q.name).join('、'):p.executor+' · '+p.device}　${online[i===1?1:0]?'在线':'离线'}</p>
    ${devices?btn('hx:device:'+i,online[i]?'模拟离线':'恢复连接','device','outline'):btn('hx:employee:'+i,'交给该员工','plus','outline')}</article>`).join('')+'</div>';
 }
 let page;
 function draw(){
   const t=taskById(opened);
   if(page==='detail'&&!t)page='home';
   app.innerHTML=`<div class="native hx-shell">${side(page)}
    <section class="hx-content"><div class="native-top">${ib('hx:collapse','menu','展开导航')}<b>HeliX</b>${tools(false)}</div><div class="hx-pad">
    ${page==='home'?home():page==='detail'?detail(t):page==='new'?compose():resources(page==='devices')}
    </div></section></div>`;
 }
 function start(view){
   page=['new','people','devices'].includes(view)?view:'home';
   if(view==='task'&&opened)page='detail';
   draw();
 }
 function update(task){
   if(page==='detail'&&opened!==task.id)return;
   if(!$('.hx-shell'))return;
   if(page==='detail'||page==='home'){
     const reply=$('#hx-reply')?.value;
     const focused=$('#hx-search')===document.activeElement;
     const y=$('.hx-content').scrollTop;
     draw();$('.hx-content').scrollTop=y;
     if(focused)$('#hx-search').focus();
     if(reply&&$('#hx-reply'))$('#hx-reply').value=reply;
   }
 }
 function play(t){
   playing.add(t);
   setTimeout(()=>{
     playing.delete(t);
     if(!tasks.includes(t)||!active(t))return;
     advance(t,t.state==='queued'?'claim':'finish',connected(t));
     if(active(t))play(t);
     update(t);
   },t.state==='queued'?900:2100);
 }
 function open(t){
   opened=t.id;expanded=true;show('task');
 }
 function act([op,arg,part]){
   const t=taskById(arg),i=Number(arg);
   if(op==='collapse')return $('.hx-shell').classList.toggle('collapsed');
   if(op==='home'||op==='search'){
     query='';deviceFilter='';tab=op==='search'?'all':'workset';show('home');if(op==='search')$('#hx-search').focus();return;
   }
   if(['canvas','new','people','devices'].includes(op))return show(op);
   if(op==='task')return open(t);
   if(op==='tab'){tab=arg;deviceFilter='';query='';return draw();}
   if(op==='layout'){layout=arg;return draw();}
   if(op==='details'){expanded=!expanded;return draw();}
   if(op==='device'){online[i]=!online[i];draw();return toast(online[i]?'已恢复，可重试受阻任务':'已模拟离线');}
   if(op==='choose')return modal('选择数字员工',people.map((p,j)=>btn('hx:employee:'+j,p.name+' · '+p.role+' / '+p.device,'bot','file')).join(''));
   if(op==='employee'){draft.employee=i;draft.executor=people[i].executor;close();return page==='new'?draw():show('new');}
   if(op==='example'){draft.text=examples[i];draw();return $('#hx-prompt').focus();}
   if(op==='remove'){delete draft.attachment;return draw();}
   if(op==='attach')return modal('添加示例文件','<p>公开演示使用内置资料，不上传本地文件。</p>'+btn('hx:attachSample','预算约定.md · 整灯含电源和夹具','doc','file'));
   if(op==='attachSample'){draft.attachment={name:'预算约定.md',text:'预算 200 元，含灯体、电源和夹具。'};draft.permission=true;close();return draw();}
   if(op==='send'){
     const task=createTask(serial,draft,online[draft.employee===1?1:0]);serial++;tasks.unshift(task);
     draft={...draft,text:'',permission:false,attachment:null};open(task);if(active(task))play(task);return;
   }
   if(op==='read'||op==='download'){
     const r=tasks.flatMap(t=>[...t.turns,t]).find(t=>t.id===arg);
     const text=r.run.files[part],name=names[part]+'.md';
     if(op==='download')return save(arg+'-'+name,text,'text/markdown');
     return modal(name,`<p>${arg} · ${r.ack}</p><pre>${esc(text)}</pre>${btn('hx:download:'+arg+':'+part,'下载原件','down','primary')}`,true);
   }
   if(op==='input')return modal(t.attachment.name,'<pre>'+esc(t.attachment.text)+'</pre>');
   if(op==='handoff')return handoff(t.run);
   if(op==='continue'||op==='retry'){
     if(op==='retry')online[t.employee===1?1:0]=true;
     const task=nextTurn(t,serial,op==='retry'?t.config.text:$('#hx-reply').value,connected(t));
     serial++;tasks.splice(tasks.indexOf(t),1,task);open(task);if(active(task))play(task);return;
   }
   if(op==='cancel')return modal('停止当前任务？','<p>停止后保留本轮记录，不再回传文件。</p>'+btn('hx:stop:'+arg,'确认停止','','primary'));
   if(op==='stop')close();
   advance(t,op,connected(t));if(op==='allow'&&active(t))play(t);draw();
 }
 function input(t){
   if(t.id==='hx-search'){query=t.value;$('#hx-matches').innerHTML=results();}
   if(t.id==='hx-device'){deviceFilter=t.value;draw();}
   if(t.id==='hx-executor')draft.executor=t.value;
   if(t.id==='hx-prompt')draft.text=t.value;
   if(t.id==='hx-consent')draft.permission=t.checked;
 }
 return {start,act,reset,input,data:()=>({tasks,online})};
}
