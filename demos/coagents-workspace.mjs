import {approveDelivery,freezeFile,verifyFile,pack} from './agent-materials.mjs';

export function coWorkspace(ui){
 const {app,icon,btn,ib,esc,modal,close,toast,save,tools,show,$,face,room,pending}=ui;
 const b=(op,label,k='',cls='',attr='')=>btn('co:'+op,label,k,cls,attr);
 const evidenceText='核对设备型号、安装方向与原件版本。未附实测记录的项目，不得标为通过。';
 const original='# 安装资料核查清单\n\n适用范围：室内样机、标准门体。\n\n- 已提供：型号说明和安装方向示意。\n- 待验证：门体尺寸、实测续航、现场安装结果。\n\n'+evidenceText;
 const body='上游已验收正文 · 安装前准备\n\n确认样机型号、门体尺寸、安装方向和接口照片。安装工单需保留联系方式栏位，公开样例不包含个人信息。\n\n'+evidenceText;
 const methods=['核实材料的版本和适用条件','保留未验证项，区分文档核对和实测结论'];
 let deliveries,knowledge,stale,ready,inputs;
 function reset(){
   stale=true;
   knowledge={state:'pending',versions:[{method:evidenceText,scope:'样机安装资料的交付检查',note:'整理自已验收的安装资料。'}]};
   deliveries=[{title:'验证资料包',version:1,status:'review',history:[]},{title:'接手整理验收清单',version:1,status:'waiting',history:[]}];
   const first=deliveries[0];
   ready=Promise.all([freezeFile('安装核查清单.md',original),freezeFile('已验收正文.md',body),freezeFile('安装核查原件.md',original)])
    .then(([file,...rest])=>{first.file=file;if(first===deliveries[0])inputs=rest;});
 }
 reset();
 const extras=()=>ui.otherRooms();
 const extraLinks=()=>extras().map(r=>b('switch:'+r.i,icon('chat')+'<span>'+esc(r.title)+'<small>'+r.status+'</small></span>','','co-thread')).join('');
 const titles=['原件核查','完整材料交接','经验复用审核'];
 const desc=['核对文件版本与实际字节，逐项填写验收依据。','把已验收正文和原件交给下游同事，检查新交付。','核对来源，修订可复用的方法和适用范围。'];
 const status=d=>({waiting:'待接手',review:'等待验收',accepted:'已验收'})[d.status];
 const sources=()=>knowledge.versions.at(-1);
 function actions(){
   const list=[];
   if(pending()!=='已验收')list.push(['room',pending()+' · '+room(),'在项目群确认要求，查看交付与复核进度。','进入项目群']);
   deliveries.forEach((d,i)=>{
     if(d.status==='review')list.push(['delivery:'+i,'等待验收 · '+d.title,'受控回放 · 原件 v'+d.version,'核查并验收']);
     if(d.status==='waiting')list.push(['inputs','等待交接 · '+d.title,'已验收正文与原件已备齐。','查看可用资料']);
   });
   if(stale)list.push(['stale','经验来源需核对 · 旧版安装清单','原件已修订，旧版不能直接批准。','核查经验']);
   if(knowledge.state==='pending')list.push(['knowledge','经验待审核 · 安装资料检查方法','方法 v'+knowledge.versions.length+' · 核查通用方法和适用范围。','核查经验']);
   for(const r of extras())if(r.status!=='已验收')list.push(['switch:'+r.i,r.status+' · '+r.title,'查看该项目的工作安排和交付进度。','进入项目群']);
   return list;
 }
 function side(){
   return `<aside class="co-side"><div class="native-brand"><a href="../"><i>${icon('cow')}</i>coagents</a>${ib('co:search','search','搜索会话')}${ib('co:create','plus','发起项目')}</div>
   <div class="co-nav">${b('create','发起群聊','edit')}${b('pending','待处理 '+actions().length,'inbox')}${b('team','同事','people')}</div>
   <div class="co-recent">${[room(),...titles].map((n,i)=>b(['room','delivery:0','inputs','knowledge'][i],
     `<i>${face(i%3)}${face((i+1)%3)}</i><span>${esc(n)}<small>${[pending(),status(deliveries[0]),status(deliveries[1]),knowledge.state==='pending'?'待核查':'已处理'][i]}</small></span>`,'','co-thread')).join('')}${extraLinks()}</div>
   <div class="grow"></div>${b('home','工作台','square','side-link')}${btn('helix','HeliX 任务交付','flow','side-link')}
   <a class="side-link" href="../cases/coagents.html">${icon('book')}项目案例</a></aside>`;
 }
 function home(){
   const todo=actions();
   const completed=[deliveries[0].status==='accepted',deliveries[1].status==='accepted',knowledge.state!=='pending'&&!stale,pending()==='已验收'];
   const projects=[...titles,room()];
   const progress=[completed[0]?100:0,completed[1]?100:50,completed[2]?100:stale?0:50,completed[3]?100:pending()==='待验收'?75:pending()==='待复核'?50:0];
   const goals=['delivery:0','inputs','knowledge','room'];
   const statistics=[['正在推进',completed.filter(v=>!v).length+extras().filter(r=>r.status!=='已验收').length,'个项目','projects'],['等你验收',deliveries.filter(d=>d.status==='review').length+Number(pending()==='待验收')+extras().filter(r=>r.status==='待验收').length,'份交付','pending'],['长期员工',3,'位同事','team'],['已沉淀方法',Number(knowledge.state==='approved'),'条经验','knowledge']];
   app.innerHTML=`<div class="native co-shell">${side()}<section class="co-main">
   <div class="native-top">${ib('co:menu','menu','项目导航')}${b('room','返回聊天','back')}${tools(true)}</div>
   <div class="co-pad">
   <div class="co-banner"><span><strong>演示模式 · 非真实 AI</strong><small>使用合成资料与受控回放，刷新后重置。</small></span>${b('pending','打开演示待办','','outline')}</div>
   <div class="co-heading"><div><small>COAGENTS / WORKSPACE</small><h1>让同事一起，把事情做完。</h1><p>从一句目标开始，邀请已有员工，共同推进到交付。</p></div>${b('create','发起项目','plus','primary')}</div>
   <div class="co-stats">${statistics.map(([l,n,u,a])=>b(a,`<small>${l}</small><strong>${n}</strong> ${u}`)).join('')}</div>
   <div id="co-todo">${todo.map(([a,t,n,l])=>`<article><span><b>${esc(t)}</b><small>${n}</small></span>${b(a,l,'','outline')}</article>`).join('')||'<p>本次待处理事项已全部完成。</p>'}</div>
   <div class="co-label"><h2>项目</h2><small>目标 → 分工 → 交付 → 沉淀</small></div>
   <div id="co-projects">${projects.map((n,i)=>b(goals[i],`<span class="co-label"><i>${icon(i===3?'chat':'folder')}</i><small>${completed[i]?'已完成':'进行中'}</small></span>
   <strong>${esc(n)}</strong><p>${desc[i]||'澄清需求、复核两份当前原件，由负责人验收。'}</p>
   <span class="co-meter"><i style="width:${progress[i]}%"></i></span><span class="co-label">${face(i%3)}<small>${progress[i]}% 已完成</small></span>`,'','co-project')).join('')}${extras().map(r=>b('switch:'+r.i,'<strong>'+esc(r.title)+'</strong><p>'+r.status+' · 打开项目群</p>','chat','co-project')).join('')}</div>
   </div></section></div>`;
 }
 function update(){if($('.co-shell'))home();else if($('.chat-app .co-side'))$('.chat-app .co-side').outerHTML=side();}
 function review(i){
   const d=deliveries[i];
   if(!d.file)return inputPanel();
   const f=d.file;
   const checks=methods.map((text,k)=>`<label class="co-check"><input type="checkbox" data-check="${k}" ${d.notes?.[k]?.checked?'checked':''}>${text}</label>
   <textarea aria-label="验收意见 ${k+1}" rows="2" maxlength="360" data-note="${k}" placeholder="填写这项的核查依据">${esc(d.notes?.[k]?.note||'')}</textarea>`).join('');
   modal('交付与验收',`<div class="file-info"><strong>${d.title} · v${d.version}</strong>${b('zip:'+i,'交付包.zip','down','outline')}</div>
   <p>受控回放 · ${status(d)}。只核查演示材料，不代表实际业务放行。</p>
   ${d.inputs?'<details><summary>本次固定输入 · 2 份附件</summary>'+d.inputs.map(f=>'<p>'+f.name+' · '+f.size+' 字节</p><pre>'+esc(f.text)+'</pre>').join('')+'</details>':''}
   ${d.history.map(h=>`<details><summary>原件 v${h.version} · 已退回</summary><p>${esc(h.reason)}</p><pre>${esc(h.file.text)}</pre></details>`).join('')}
   <div class="co-proof"><div class="file-info"><b>${f.name} · ${f.size} 字节</b>${b('verify:'+i,'校验原件','check','outline')}</div>
   <pre>${esc(f.text)}</pre><details><summary>比对本地副本</summary><label>选择从交付包解压的 Markdown（只在本机读取）<input type="file" id="co-file" data-index="${i}" accept=".md,text/markdown,text/plain"></label><p id="co-local" role="status"></p></details><div id="co-verify" role="status"></div>
   <div id="co-evidence">${d.evidence?'已保存原件 v'+d.version+' 的校验依据。':''}</div></div>
   ${d.status==='accepted'?'<h3>验收记录</h3>'+d.notes.map(n=>'<p>'+esc(n.note)+'</p>').join(''):
     checks+`<div class="row">${b('sample:'+i,'填入示例意见','','outline')}${b('return:'+i,'退回修改','','outline')}${b('approve:'+i,'确认验收','check','primary')}</div>`}`,true);
 }
 function inputPanel(){
   const d=deliveries[1];
   modal('本次任务可用资料',`<h3>完整材料交接 · 工作安排</h3><p>林夏已交付准备材料。陈序将收到完整的已验收正文和原件，新的交付需要单独验收。</p>
    ${inputs.map(f=>`<details><summary>${f.name} · ${f.size} 字节</summary><pre>${esc(f.text)}</pre></details>`).join('')}
    <div class="row">${b('inputZip','下载两份资料','down','outline')}${d.file?b('delivery:1','查看交付','doc','primary'):b('start','请同事开始','play','primary')}</div>`,true);
 }
 function methodPanel(){
   const v=sources(),pending=knowledge.state==='pending';
   modal('经验审核',`<p>安装资料检查方法 · 方法修订 v${knowledge.versions.length} · ${pending?'待审核':knowledge.state==='approved'?'已批准':'已驳回'}</p>
    <details><summary>查看来源 · 已验收的安装准备正文</summary><pre>${esc(body)}</pre></details>
    <div class="co-proof"><h3>通用方法</h3><p>${esc(v.method)}</p><h3>适用范围</h3><p>${esc(v.scope)}</p></div>
    <details><summary>候选修订记录（${knowledge.versions.length} 版）</summary>${knowledge.versions.map((item,j)=>`<div class="proof"><b>v${j+1} · ${esc(item.note)}</b><p>${esc(item.method)}<br>${esc(item.scope)}</p></div>`).join('')}</details>
    ${pending?`<label class="co-check"><input id="co-valid" type="checkbox">已核对来源、通用方法及适用范围</label><div class="row">${b('edit','修订候选','','outline')}${b('reject','驳回','','outline')}${b('admit','批准复用','check','primary')}</div>`:b('home','返回工作台','back','outline')}`);
 }
 async function act([op,arg]){
   const i=Number(arg),d=deliveries[i];
   const nav=to=>{close();show(to);};
   if(op==='menu')return modal('项目导航',side());
   if(op==='switch')return ui.selectRoom(i);
   if(op==='createRoom')return ui.createRoom();
   if(op==='create')return modal('发起项目',`<p>邀请林夏、陈序和周晴，分别负责需求、研发核查和独立复核。每个项目单独保留会话、文件和复核记录。</p><label>项目名称<textarea id="room-name" maxlength="32" rows="1" placeholder="例如：智能门锁首发"></textarea></label><label>项目目标<textarea id="new-text" maxlength="600" rows="5" placeholder="例如：为智能门锁新品首发准备上线资料。"></textarea></label>${b('createRoom','发起项目','send','primary')}`);
   if(op==='team')return modal('数字同事',['林夏 · 产品经理','陈序 · 研发工程师','周晴 · 市场研究与复核'].map((n,i)=>b('mention:'+i,face(i)+n+'　@','','file')).join(''));
   if(op==='mention'){nav('room');$('#target').value=i;$('#target').dispatchEvent(new Event('change',{bubbles:true}));$('#chat-form textarea').focus();return;}
   if(op==='room'||op==='home')return nav(op);
   if(op==='search')return modal('搜索会话','<label>项目名称<textarea id="co-find" rows="1"></textarea></label>'+[room(),...titles].map((n,i)=>b(['room','delivery:0','inputs','knowledge'][i],esc(n),'chat','file co-match')).join('')+extras().map(r=>b('switch:'+r.i,esc(r.title),'chat','file co-match')).join('')+'<p id="co-none" hidden>没有匹配的会话</p>');
   if(op==='pending'||op==='projects'){
     nav('home');$('#co-'+(op==='pending'?'todo':'projects')).scrollIntoView({block:'center'});
     const first=$('#co-'+(op==='pending'?'todo':'projects')+' button');first?.focus({preventScroll:true});return;
   }
   if(op==='stale')return modal('经验审核','<h3>旧版安装清单 · 来源已更新</h3><p>引用的 v1 已被修订替代，不能作为当前经验批准。可以归档旧候选，再核对新版方法。</p>'+b('archive','归档旧候选','','primary'));
   if(op==='archive'){stale=false;close();return update();}
   if(op==='knowledge')return methodPanel();
   if(op==='edit')return modal('修订经验候选',`<label>通用方法<textarea id="method" rows="4" maxlength="600">${esc(sources().method)}</textarea></label><label>适用范围<textarea id="scope" maxlength="300">${esc(sources().scope)}</textarea></label><label>修订说明<textarea id="change" maxlength="300"></textarea></label>${b('revise','保存待审修订','','primary')}`);
   if(op==='revise'){
     const [method,scope,note]=['method','scope','change'].map(id=>$('#'+id).value.trim());
     if(!method||!scope||!note)throw Error('请补齐方法、范围和修订说明。');
     if(method===sources().method&&scope===sources().scope)throw Error('请修改方法或适用范围。');
     knowledge.versions.push({method,scope,note});update();return methodPanel();
   }
   if(op==='admit'||op==='reject'){
     if(op==='admit'&&!$('#co-valid').checked)throw Error('请先核对当前版本并勾选确认。');
     knowledge.state=op==='admit'?'approved':'rejected';update();return methodPanel();
   }
   await ready;
   if(op==='inputs')return inputPanel();
   if(op==='delivery')return review(i);
   if(op==='inputZip')return save('接手资料.zip',pack(inputs),'application/zip');
   if(op==='start'){
     const next=deliveries[1];
     if(next.status!=='waiting')return review(1);
     const files=structuredClone(inputs);
     if(!(await Promise.all(files.map(f=>verifyFile(f,f.text)))).every(Boolean))throw Error('输入文件与登记信息不匹配。');
     next.inputs=files;
     next.file=await freezeFile('下游验收清单.md','# 接手后的核查计划\n\n'+files.map(f=>'已收到：'+f.name+' · '+f.size+' 字节').join('\n')+'\n\n□ 按样机型号确认门体尺寸与方向。\n□ 保留实测续航、安装结果为待验证项。\n\n受控回放，待单独验收。');
     next.status='review';update();return review(1);
   }
   if(op==='zip'){
     const {file,version,status,notes,evidence}=d;
     const manifest={demo:true,version,status,notes,evidence,name:file.name,size:file.size,sha256:file.sha256};
     return save('交付包.zip',pack([file,{name:'交付记录.json',text:JSON.stringify(manifest,null,2)}]),'application/zip');
   }
   if(op==='verify'){
     const el=$('#co-verify'),f=d.file;
     if(!await verifyFile(f,f.text))throw Error('原件大小或摘要不符。');
     el.innerHTML=`<b>校验一致 · ${f.size} 字节</b><small>SHA-256 · ${f.sha256}</small>${d.status==='accepted'?'':b('evidence:'+i,'保存为验收依据','','soft')}`;
     return;
   }
   if(op==='evidence'){
     d.evidence={version:d.version,sha256:d.file.sha256,size:d.file.size};
     $('#co-evidence').textContent='已保存原件 v'+d.version+' 的校验依据。';$('#co-verify button').remove();return;
   }
   if(op==='sample'){
     ['已核对适用范围及当前版本。','尺寸、续航与现场安装仍需实测。'].forEach((v,j)=>{$('[data-note="'+j+'"]').value=v;});return;
   }
   if(op==='approve'){
     approveDelivery(d,methods.map((_,j)=>({checked:$('[data-check="'+j+'"]').checked,note:$('[data-note="'+j+'"]').value.trim()})));
     update();return review(i);
   }
   if(op==='return')return modal('退回修改','<label>修改要求<textarea id="co-reason" maxlength="300"></textarea></label>'+b('reviseFile:'+i,'退回并回放修订','','primary'));
   if(op==='reviseFile'){
     const reason=$('#co-reason').value.trim();if(!reason)throw Error('请填写修改要求。');
     const file=await freezeFile(d.file.name,d.file.text+'\n\n新增核查要求：'+reason+'\n待验证：按新要求补充证据。');
     d.history.push({version:d.version,file:d.file,reason,evidence:d.evidence});d.file=file;d.version++;d.evidence=null;d.notes=null;update();return review(i);
   }
 }
 async function checkUpload(file){
   const node=$('#co-local'),d=deliveries[Number($('#co-file').dataset.index)];
   const matches=file.size===d.file.size&&await verifyFile(d.file,new Uint8Array(await file.arrayBuffer()));
   node.textContent=matches?'副本内容和大小均与当前原件一致。':'副本大小或内容不符，请检查文件版本。';
 }
 return {home,side,act,reset,checkUpload,data:()=>({deliveries,knowledge,stale})};
}
