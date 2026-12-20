import {art, icon} from './saveful-art.js';
import {routeMap} from './saveful-map.js';

const $ = s => document.querySelector(s);
const device = $('#device'), screen = $('#screen'), dock = $('#dock');
const key = 'portfolio.saveful.v2';
const initial = {checks:[], steps:[], visited:[], plans:[], entries:[], dishes:['peach','mint'],
  reverse:false, bus:false, compact:false, dark:false, messages:[]};
let state = structuredClone(initial);
try { Object.assign(state, JSON.parse(localStorage.getItem(key))); } catch {}
function persist() {
  state.drink=drink;
  try { localStorage.setItem(key, JSON.stringify(state)); }
  catch { notify('浏览器存储不可用，本次操作仅在当前页面有效。'); }
}
const tabs = {library:'收藏库',save:'保存',ask:'提问',community:'社区',settings:'设置'};
const drinks = {
  peach:{name:'蜜桃冰茶', time:'00:04', ingredients:['红茶','桃子','冰块','蜂蜜'], steps:['泡一杯红茶，放凉。','把桃子切片。','倒在冰块上，加入蜂蜜搅匀。']},
  mint:{name:'薄荷柠檬水', time:'00:32', ingredients:['柠檬','薄荷','冰块','气泡水','蜂蜜'], steps:['挤出柠檬汁。','拌入蜂蜜和薄荷。','加气泡水和冰块。']},
};
const cameras = {
  mini:{name:'Pine Mini',g:165,usd:210,time:'00:03'},
  air:{name:'Pine Air',g:210,usd:260,time:'00:17'},
  pro:{name:'Pine Pro',g:340,usd:390,time:'00:40'}
};
const videos = {
  orange:{title:'橙咖的分层诀窍',tag:'配方',info:'路演',open:'orange',ids:['espresso']},
  camera:{title:'旅行相机怎么选？',tag:'测评',info:'3 款',open:'camera',ids:Object.keys(cameras)},
  tea:{title:'两杯适合野餐的饮料',tag:'食谱',info:'01:00',open:'prep',ids:Object.keys(drinks)},
  lake:{title:'沿着白堤，漫步西湖',tag:'旅行',info:'3 站',open:'map',ids:['west']},
  bus:{title:'公园旁的白色巴士',tag:'片段',info:'图解',open:'moment-bus',ids:['bus']}
};
const moments = {
  espresso:{name:'沿勺背倒入浓缩',time:'00:08',text:'橙汁之后，沿着勺背缓慢倒入 30 克浓缩咖啡，让咖啡浮在橙汁上方。'},
  west:{name:'西湖步行路线',time:'路线',text:'从断桥残雪出发，经平湖秋月到浙江省博物馆，约 1.50 公里，步行约 20 分钟。'},
  bus:{name:'白色巴士经过公园',time:'00:02',text:'看绿色围栏后面，两棵树之间有一辆白色巴士。'},
  ...cameras,...drinks
};
for (const [v, video] of Object.entries(videos)) {
  for (const id of video.ids) {
    const m = moments[id];
    m.video = v;
    if (m.g) m.text = m.name + ' 重 ' + m.g + ' 克，样例报价为 ' + m.usd + ' 美元。';
    if (m.steps) m.text = m.ingredients.join('、') + '。' + m.steps.join('');
  }
}
const available = () => Object.keys(videos).filter(v => v !== 'bus' || state.bus);
let page, depth = 0, view = 'videos', query = '', drink = state.drink==='mint'?'mint':'peach', missing = true;
const beverages = {...drinks,espresso:{name:'分层橙咖',ingredients:['橙汁','浓缩咖啡']}};
let kind='cameras';
const choices=()=>kind==='cameras'?cameras:beverages;
let selected = Object.keys(cameras), group = 'videos', sort = 'g', search = '';
let draft = false, photo = false, stop = 0, zoom = 1, toastTimer;
const escape = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const go = (to,label,style='') => `<button class="${style}" data-go="${to}">${label}</button>`;
const act = (action,label,style='',attributes='') => `<button class="${style}" data-act="${action}" ${attributes}>${label}</button>`;
const box = content => `<div class="panel">${content}</div>`;
const row = (left,right='') => `<div class="line">${left}${right}</div>`;
const title = text => `<h2>${text}</h2>`;
const sub = text => `<p class="sub">${text}</p>`;
const back = (to='library',label='收藏库') => act('back:'+to,icon('back')+label,'back');
const pills = (items,current,action) => `<div class="pills">${Object.entries(items).map(([k,v])=>act(action+':'+k,v,'','aria-pressed="'+(current===k)+'"')).join('')}</div>`;
const tick = (op,id,label,list,extra='') => act(op+':'+id,`<i>${list.includes(id)?icon('tick'):''}</i><span>${label}${extra?sub(extra):''}</span>`,'tick','aria-pressed="'+list.includes(id)+'"');
const progress = (n,total,what) => `<div class="progress">${row('已'+what+' '+n+' / '+total, n===total&&total?'全部完成 ✓':'')}<progress value="${n}" max="${total||1}"></progress></div>`;
function notify(msg) {
  const el = $('#toast');
  el.textContent = msg;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>el.textContent='',2200);
}
function searchBox(id,value,placeholder) {
  return `<label class="search">${icon('search')}<input type="search" id="${id}" aria-label="${placeholder}" placeholder="${placeholder}" value="${escape(value)}"></label>`;
}
function card(id) {
  const v = videos[id];
  return go(v.open,`<div class="cover">${art(id)}<span>${v.info}</span></div><strong>${v.title}</strong>${sub(v.tag+' · '+(id==='orange'?'路演场景':'Saveful 示例'))}`,'tile');
}
function source(id) {
  const m = moments[id];
  return go('moment-'+id,`<div class="thumb">${art(m.video)}</div><span>${m.name}${sub(icon('time')+' '+m.time+' · '+videos[m.video].tag)}</span>${icon('next')}`,'source');
}
function libraryResults() {
  const match = str => str.toLowerCase().includes(query.toLowerCase().trim());
  if (view==='pending') return state.bus?box('全部整理完成。'+go('library','回到视频','soft')):box(sub('有一段公园图解等待整理。')+go('save','查看待整理样例','primary'));
  if (view==='entries') {
    const list = state.entries.filter(id=>match(moments[id].name+moments[id].text));
    return box(list.map(source).join('')||sub(state.entries.length?'没有匹配的条目。':'在片段详情点「保存条目」，下次可以直接找到这一步。')+go('videos','浏览视频','soft'));
  }
  const list = available().filter(id=>{
    const v=videos[id];
    return match(v.title+v.tag+v.ids.map(k=>moments[k].name+moments[k].text).join(''));
  });
  return row(sub(list.length+' 条收藏'),go('compare',icon('compare')+' 比较','text')) +
    (list.length?`<div class="tiles ${state.compact?'dense':''}">${list.map(card).join('')}</div>`:box(sub('没有匹配的收藏，试试「蜂蜜」或「相机」。')+act('clear','清空搜索','soft')));
}
function library() {
  return row(title('Saveful'),act('layout',icon('grid'),'square','aria-label="切换网格密度"')+go('map',icon('map')+'<span class="sr">离线地图</span>','square'))+
    pills({videos:'视频',entries:'条目',pending:'待整理'+(state.bus?'':' 1')},view,'view')+
    (view==='pending'?'':searchBox('find',query,'搜索你还记得的细节'))+
    `<div id="matches">${libraryResults()}</div>`;
}
function moment(id) {
  const m = moments[id], v = videos[m.video];
  const preview=id==='espresso'?
    '<video class="film" controls playsinline preload="none" aria-label="橙咖问答路演片段" poster="../assets/saveful/roadshow-zh.jpg" src="https://jaysaly-cn.github.io/Saveful/saveful.mp4#t=20,38"></video>':
    '<div class="still">'+art(m.video)+'<b>'+icon('time')+' '+m.time+'</b></div>';
  return back(v.open==='moment-bus'?'library':v.open,'返回')+sub(v.title+' · '+(id==='espresso'?'路演记录':'样例记录'))+ title(m.name)+
    box(preview+'<p><strong>'+m.time+'</strong> · '+m.text+'</p>'+
      sub(id==='espresso'?'00:08 是原配方时间。上方播放路演中的问答演示（00:20–00:38）。':id==='west'?'以离线地图为准。':'图为样例示意，时间来自收藏记录。')+
      act('plan:'+id,state.plans.includes(id)?'已加入计划 · 移除':'＋ 加入计划','primary')+
      row(act('entry:'+id,state.entries.includes(id)?'移除条目':'保存条目','soft'),go('plan','查看计划','soft')))+
      (id==='espresso'?'<a class="text" href="../cases/saveful.html#demo-video">观看完整路演 ↗</a>':'');
}
function detail(v) {
  const video = videos[v];
  return back()+sub('示例　 @Saveful　 '+video.tag)+title(video.title)+
    box(`<div class="still">${art(v)}</div>`+(v==='orange'?go('ask','带着截图问配方','primary'):go('compare','比较 3 款相机','primary')))+
    '<h3>探索片段</h3>'+box(video.ids.map(source).join(''));
}
function save() {
  return title('保存')+sub('从一段图解开始，体验整理和找回片段。')+
    box(row('<strong>离线图解示例</strong>',sub(state.bus?'已整理':'待整理'))+
      '<div class="still">'+art('bus')+'</div><h3>白色巴士什么时候经过公园？</h3>'+
      (state.bus?sub('00:02 · '+moments.bus.text)+go('moment-bus','查看片段','soft')+go('ask','去提问','primary'):
      act('import','整理并加入收藏库','primary')))+sub('网页版只开放内置样例。原型支持粘贴视频链接或导入文件。')+
      '<a class="text" href="https://github.com/Jaysaly-cn/Saveful/blob/main/README.zh-CN.md">本地运行原型 ↗</a>';
}
function community() {
  return title('社区')+sub('示例合集 · 仅在这台设备上操作')+box('<h3>周末野餐准备</h3>'+sub('@Saveful　 ·　 2 条视频')+'<div class="tiles">'+card('tea')+card('lake')+'</div>'+
    act('collection',state.entries.includes('west')&&state.entries.includes('peach')&&state.entries.includes('mint')?'已存入条目，前往查看':'保存 3 个条目','primary'));
}
function settings() {
  return title('设置')+box('<h3>外观</h3>'+pills({light:'浅色',dark:'深色'},state.dark?'dark':'light','theme'))+
    box('<h3>本机记录</h3>'+sub(state.entries.length+' 个条目 · '+state.plans.length+' 项计划 · '+state.messages.length+' 次提问')+
      go('plan','我的计划','soft')+act('reset','重置体验数据','soft'))+
    sub('本页使用示例数据和本地匹配，不上传文件、不调用模型。清除浏览器数据会一并清除记录。')+
    '<a class="text" href="../cases/saveful.html#demo-video">观看路演 ↗</a>　<a class="text" href="https://github.com/Jaysaly-cn/Saveful">项目源码 ↗</a>';
}
const prompts = ['橙汁倒好了，接下来加多少浓缩？','旅行相机里哪款最轻？','两杯饮料都要准备什么？','白色巴士在哪一秒出现？'];
function answer(q, attached) {
  if (/巴士|公交|公园|围栏/.test(q)) return state.bus?['00:02，在绿色围栏后的两棵树之间。','bus']:['还没收藏这段公园图解。先去「保存」整理，再回来提问。'];
  if (/西湖|断桥|白堤|秋月|博物馆/.test(q)) return [moments.west.text,'west'];
  const cam = Object.keys(cameras).find(k=>q.toLowerCase().includes(k));
  if (cam) return [moments[cam].text,cam];
  if (/相机|最轻|最便宜|最重|最贵/.test(q)) {
    const id = /最重|最贵/.test(q)?'pro':'mini';
    return [moments[id].text+' 可以在比较表里核对三款的差别。',id];
  }
  if (/柠檬|薄荷|气泡水/.test(q)) return [moments.mint.text,'mint'];
  if (/蜜桃|冰茶|红茶|桃子/.test(q)) return [moments.peach.text,'peach'];
  if (/两杯|饮料|蜂蜜|野餐/.test(q)) return ['共同需要冰块和蜂蜜。两份配方合在一起，一共要准备 7 种食材。','peach','mint'];
  if (/橙|浓缩|咖啡|分层/.test(q)||(attached && /下一步|多少|怎么做|接下来/.test(q))) return [moments.espresso.text,'espresso'];
  return ['没有找到对应的样例片段。可以问问橙咖用量、旅行相机或野餐饮料。'];
}
function ask() {
  const last=draft?null:state.messages.at(-1);
  const [text,...ids] = last?answer(last.q,last.photo):[];
  const suggestions = prompts.slice(0,state.bus?4:3).map((q,i)=>act('prompt:'+i,q+icon('next'),'suggest')).join('');
  return row(pills({ask:'提问',plan:'计划'},'ask','open'),go('history','历史','text'))+
    (last?`<div class="question">${last.photo?icon('photo')+' ':''}${escape(last.q)}</div>`+
      box(sub(icon('ask')+' '+(ids.length?'样例匹配 · 查看出处':'未匹配'))+'<p>'+text+'</p>'+ids.map(source).join('')+
        (ids.length?act('plan:'+ids[0],state.plans.includes(ids[0])?'已加入计划 · 移除':'＋ 将片段加入计划','soft'):/巴士|围栏|公园|公交/.test(last.q)?go('save','前往保存','soft'):''))+
        act('new','重新提问','text'):
      title('想找回哪一刻？')+sub('试试用截图问配方，也可以直接输入问题。'))+
    (!last||photo?act('photo','<div class="thumb">'+art('orange')+'</div><span>橙咖 · 示例截图'+sub(photo?'已附加，点此移除':'点此附加到问题')+'</span>'+(photo?'×':icon('save')),'source panel','aria-pressed="'+photo+'"'):'')+
    `<form id="question"><button type="button" data-act="photo" aria-pressed="${photo}" aria-label="附加示例截图">${icon('photo')}</button><input aria-label="输入问题" maxlength="140" placeholder="${photo?'接下来加多少？':'问问我的收藏…'}"><button class="send" aria-label="发送">${icon('send')}</button></form>`+
    (last?'':'<h3>根据你的收藏</h3>')+box(suggestions)+go('compare','比较视频与对象 '+icon('compare'),'soft');
}
function plan() {
  return row(pills({ask:'提问',plan:'计划'},'plan','open'),sub('本机保存'))+title('我的计划')+
    (state.plans.map(id=>box(source(id)+row(act('start:'+id,'开始','soft'),act('plan:'+id,'移出计划','text')))).join('')||sub('从提问结果或片段详情把需要的步骤加入计划。'))+
    go('shop','饮品购物清单','soft')+go('map','西湖步行路线','soft');
}
function comparisonList() {
  const items=choices();
  const groups=['camera','tea','orange'].map(video=>{
    const v=videos[video];
    const ids=v.ids.filter(id=>items[id]&&[items[id].name,v.title,items[id].g,items[id].ingredients].join(' ').toLowerCase().includes(search.trim().toLowerCase()));
    if(!ids.length) return '';
    const rows=ids.map(id=>tick('pick',id,items[id].name,selected,group==='videos'?v.tag:moments[id].time+' · '+v.title)).join('');
    return group==='videos'?box('<details open><summary>'+v.title+'</summary>'+rows+'</details>'):rows;
  }).join('');
  return row(sub('已选 '+selected.length+' 款 · 至少选择两款'),act('pickAll',selected.length?'清空':'全选','text'))+
    '<div class="tags">'+selected.map(id=>act('pick:'+id,items[id].name+' ×','tag')).join('')+'</div>'+
    (!groups?sub('没有匹配的对象。'):group==='videos'?groups:box(groups))+
    sub(kind==='cameras'?'相机为虚构型号。切换到饮品可以跨视频比较。':'饮品来自野餐教程和橙咖路演。');
}
function compare() {
  return row(title('比较'),back('library','取消'))+pills({videos:'视频',subjects:'对象'},group,'group')+
    sub('按视频或对象选择。切换类别后会重新选择该类的全部对象。')+
    row(searchBox('filter',search,'搜索视频与对象'),'<select id="kind" aria-label="比较类别"><option value="cameras">相机</option><option value="drinks" '+(kind==='drinks'?'selected':'')+'>饮品</option></select>')+
    '<div id="picker">'+comparisonList()+'</div>';
}
function beverageResults() {
  const common=beverages[selected[0]].ingredients.filter(i=>selected.every(k=>beverages[k].ingredients.includes(i)));
  return back('compare','选择对象')+title('饮品对比')+
    box('<strong>共同用料</strong>'+sub(common.join('、')||'这几杯饮品没有共同列出的食材。'))+
    selected.map(id=>box(row('<h3>'+beverages[id].name+'</h3>',go('moment-'+id,icon('time')+' '+moments[id].time,'text'))+
      sub(videos[moments[id].video].title)+'<p>'+beverages[id].ingredients.join('、')+'</p>'+
      (id==='espresso'?sub('路演只展示了橙汁与 30 克浓缩咖啡。'):act('start:'+id,'跟做这杯','soft')))).join('')+go('compare','重新选择','soft');
}
function results() {
  if (selected.length<2) selected=Object.keys(choices());
  if(kind==='drinks') return beverageResults();
  const field=sort.replace('-','');
  const list=[...selected].sort((a,b)=>(cameras[a][field]-cameras[b][field])*(sort[0]==='-'?-1:1));
  const byWeight=list.map(k=>cameras[k]).sort((a,b)=>a.g-b.g);
  const lo=byWeight[0], hi=byWeight.at(-1);
  return back('compare','选择对象')+title('相机对比')+
    box(row('<h3>'+list.length+' 款相机</h3>',`<select id="sort" aria-label="排序方式">${Object.entries({g:'重量从轻到重','-g':'重量从重到轻',usd:'价格从低到高','-usd':'价格从高到低'}).map(([k,v])=>`<option value="${k}" ${k===sort?'selected':''}>${v}</option>`).join('')}</select>`)+
    '<table><thead><tr><th>型号</th><th>重量</th><th>美元</th><th>出处</th></tr></thead><tbody>'+list.map(k=>{
      const m=cameras[k];
      return `<tr><td>${m.name}</td><td>${m.g} g</td><td>$${m.usd}</td><td>${go('moment-'+k,m.time,'text')}</td></tr>`;
    }).join('')+'</tbody></table>'+sub('点时间查看测评记录。'))+
    box('<h3>随身携带</h3><p>'+lo.name+' 最轻，比 '+hi.name+' 轻 '+(hi.g-lo.g)+' 克，便宜 '+(hi.usd-lo.usd)+' 美元。</p>')+
    go('compare','重新选择','soft');
}
function checkList(items) {
  return progress(items.filter(i=>state.checks.includes(i)).length,items.length,'备齐')+
    items.map(i=>tick('check',i,i,state.checks)).join('');
}
function recipe() {
  const m=drinks[drink], prep=page==='prep';
  const n=m.steps.filter((_,i)=>state.steps.includes(drink+i)).length;
  return back()+sub('示例　 @Saveful　 1:00　 食谱')+title(videos.tea.title)+
    row(go('moment-'+drink,icon('time')+' '+m.time+' 探索片段','text'),go('shop','合并采购','text'))+
    box(row('<strong>浏览 2 份食谱</strong>','<select id="dish" aria-label="切换饮品">'+Object.entries(drinks).map(([id,d])=>`<option value="${id}" ${id===drink?'selected':''}>${d.name}</option>`).join('')+'</select>')+
      '<div class="dish"><div class="thumb">'+art('tea')+'</div><h3>'+m.name+'</h3></div>'+
      pills({prep:icon('prep')+'备料',steps:icon('steps')+'步骤',shop:icon('shop')+'采购'},page,'open')+
      (prep?checkList(m.ingredients)+go('steps','开始跟做','soft'):
        progress(n,m.steps.length,'完成')+m.steps.map((s,i)=>tick('step',drink+i,(i+1)+'. '+s,state.steps)).join('')+
        (n===m.steps.length?act('again','再做一杯','soft'):'')));
}
const ingredients = () => [...new Set(state.dishes.flatMap(k=>drinks[k].ingredients))];
function shop() {
  const items=ingredients(), needed=items.filter(i=>!state.checks.includes(i));
  return row(title('购物清单'),go('library','收藏库','text'))+box('<h3>想做哪一杯？</h3>'+
    Object.keys(drinks).map(k=>tick('dish',k,drinks[k].name,state.dishes)).join(''))+
    box(row('<h3>还缺 '+needed.length+' 种</h3>',act('missing',missing?'显示全部':'只看缺少','text'))+
    sub(!items.length?'先选择饮品。':!needed.length?'全部备齐，可以开始跟做了。':'勾选已有食材。相同食材只列一次。')+
    (missing?needed:items).map(i=>tick('check',i,i,state.checks,state.dishes.filter(k=>drinks[k].ingredients.includes(i)).map(k=>drinks[k].name).join(' · '))).join('')+
    act('download','下载待购清单','soft',needed.length?'':'disabled'));
}
function download() {
  const content=['Saveful · '+state.dishes.map(id=>drinks[id].name).join(' / '),...ingredients().filter(i=>!state.checks.includes(i)).map(i=>'□ '+i)].join('\n');
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([content],{type:'text/plain;charset=utf-8'}));
  a.download='Saveful-购物清单.txt';a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),3000);
}
const pages = {
  library, save, ask, community, settings, compare, results, shop, prep:recipe, steps:recipe, plan,
  camera:()=>detail('camera'), orange:()=>detail('orange'),
  history:()=>back('ask','提问')+title('提问历史')+box(state.messages.map((m,i)=>act('repeat:'+i,escape(m.q)+icon('next'),'suggest')).reverse().join('')||sub('还没有提问。')),
  map:()=>back()+title('离线地图')+row('<h3>杭州 · 西湖</h3>',act('reverse',icon('compare')+' 反向走','tag'))+'<div id="route">正在读取路线…</div>'
};
function render(keep=false) {
  const y=keep?screen.scrollTop:0;
  const video=keep && screen.querySelector('video');
  const focus=keep?document.activeElement:null;
  const id=page.slice(7);
  const sourceId=page.startsWith('moment-')&&Object.hasOwn(moments,id)?id:'';
  if(!sourceId&&!Object.hasOwn(pages,page)) page='library';
  device.classList.toggle('dark',state.dark);
  screen.innerHTML=sourceId?moment(sourceId):pages[page]();
  if(video) screen.querySelector('video')?.replaceWith(video);
  const category=sourceId?videos[moments[id].video].open:page;
  const scene=({prep:'shop',steps:'shop',shop:'shop',camera:'compare',results:'compare',compare:'compare',orange:'ask',ask:'ask',map:'map'})[category]||'library';
  $('#jump').value=scene;
  document.querySelectorAll('.scenes button').forEach(el=>el.setAttribute('aria-pressed',el.id===scene));
  if(page==='compare') dock.innerHTML=act('results','比较所选对象（'+selected.length+'）','primary',selected.length<2?'disabled':'');
  else if(page==='shop') dock.innerHTML=go('prep','回到备料与步骤','primary');
  else if(Object.hasOwn(tabs,page)||['plan','history'].includes(page)) {
    dock.innerHTML='<nav aria-label="应用导航">'+Object.entries(tabs).map(([k,v])=>
      act('tab:'+k,'<i>'+icon(k)+'</i>'+v,'','aria-pressed="'+(k===page||(k==='ask'&&['plan','history'].includes(page)))+'"')).join('')+'</nav>';
  } else dock.innerHTML='';
  if(page==='map') routeMap($('#route'),state,stop,zoom,act);
  screen.scrollTop=y;
  if(!keep) $('#toast').textContent='';
  if (!keep) {
    screen.focus({preventScroll:true});
    if(!matchMedia('(prefers-reduced-motion:reduce)').matches) screen.animate([{opacity:.66,transform:'translateY(4px)'},{opacity:1,transform:'none'}],165);
  } else if(focus?.dataset.act) {
    device.querySelector('[data-act="'+CSS.escape(focus.dataset.act)+'"]')?.focus({preventScroll:true});
  } else if(focus?.id) document.getElementById(focus.id)?.focus({preventScroll:true});
}
function navigate(to,replace=false) {
  if(to==='videos'){view='videos';query='';to='library';}
  if(to==='compare') {
    search='';
    if(page==='camera' || page==='library') {kind='cameras';selected=Object.keys(cameras);}
  }
  if(to==='prep'&&page==='shop'&&state.dishes.length&&!state.dishes.includes(drink)) drink=state.dishes[0];
  if(to==='map') zoom=1;
  if(to!==page) {
    if(!replace) depth++;
    history[replace?'replaceState':'pushState']({depth},'','#'+to);
    page=to;
  }
  render();
}
function toggle(list,id) {
  if(list.includes(id)) list.splice(list.indexOf(id),1);
  else list.push(id);
}
function send(q) {
  if(!q.trim()&&!photo) return notify('请输入问题，或附加示例截图。');
  state.messages.push({q:q.trim()||'接下来加多少？',photo});
  state.messages=state.messages.slice(-20);
  photo=false;draft=false;
  persist();
  navigate('ask',page==='history');
}
function action(op,id) {
  switch(op) {
    case 'back':return id==='library'&&page!=='compare'?navigate('library',true):depth?history.back():navigate(id,true);
    case 'open':return navigate(id,id!=='shop');
    case 'tab':if(id==='library'){query='';view='videos';}return navigate(id);
    case 'layout':state.compact=!state.compact;break;
    case 'theme':state.dark=id==='dark';break;
    case 'view':view=id;query='';return render();
    case 'clear':query='';return render();
    case 'group':group=id;return render();
    case 'pick':toggle(selected,id);break;
    case 'pickAll':selected=selected.length?[]:Object.keys(choices());break;
    case 'results':if(selected.length>=2)navigate('results');return;
    case 'check':toggle(state.checks,id);break;
    case 'step':toggle(state.steps,id);break;
    case 'dish':toggle(state.dishes,id);break;
    case 'again':state.steps=state.steps.filter(k=>!k.startsWith(drink));break;
    case 'download':return download();
    case 'missing':missing=!missing;break;
    case 'entry':toggle(state.entries,id);notify(state.entries.includes(id)?'已保存到收藏库 · 条目':'已移除条目');break;
    case 'plan':toggle(state.plans,id);notify(state.plans.includes(id)?'已加入计划':'已移出计划');break;
    case 'start':
      if(drinks[id]) {drink=id;return navigate('steps');}
      return navigate(videos[moments[id].video].open);
    case 'pin':stop=Number(id);break;
    case 'reverse':state.reverse=!state.reverse;stop=state.reverse?2:0;break;
    case 'zoom':zoom=zoom===1?1.85:1;break;
    case 'visit':toggle(state.visited,stop);break;
    case 'import':state.bus=true;notify('片段已加入收藏库');break;
    case 'collection':
      if(['west','peach','mint'].every(k=>state.entries.includes(k))) {view='entries';query='';return navigate('library');}
      state.entries=[...new Set([...state.entries,'west','peach','mint'])];notify('已保存到条目');break;
    case 'prompt':return send(prompts[id]);
    case 'repeat':photo=state.messages[id].photo;return send(state.messages[id].q);
    case 'new':photo=false;draft=true;return render();
    case 'photo':{
      const value=$('#question input').value;
      photo=!photo;render(true);$('#question input').value=value;return;
    }
    case 'reset':
      if(!confirm('清除这台设备上的 Saveful 样例进度、计划和提问记录？'))return;
      state=structuredClone(initial);
      view='videos';query='';drink='peach';missing=true;stop=0;zoom=1;photo=false;draft=false;
      kind='cameras';group='videos';sort='g';selected=Object.keys(cameras);search='';
      persist();return navigate('library',true);
  }
  persist();render(true);
}
document.querySelector('main').addEventListener('click',e=>{
  const btn=e.target.closest('button');
  if(!btn||btn.disabled) return;
  if(btn.dataset.go) {
    if(btn.id==='compare') {kind='cameras';selected=Object.keys(cameras);}
    if(btn.dataset.go==='ask' && (btn.id==='ask'||page==='orange')) {photo=true;draft=true;}
    return navigate(btn.dataset.go);
  }
  if(btn.dataset.act) action(...btn.dataset.act.split(':'));
});
screen.addEventListener('input',e=>{
  if(e.target.id==='find') {query=e.target.value;$('#matches').innerHTML=libraryResults();}
  if(e.target.id==='filter') {search=e.target.value;$('#picker').innerHTML=comparisonList();}
});
screen.addEventListener('submit',e=>{e.preventDefault();send($('#question input').value);});
screen.addEventListener('change',e=>{
  if(e.target.id==='kind') {
    kind=e.target.value;selected=Object.keys(choices());search='';return render();
  }
  if(e.target.id==='sort') sort=e.target.value;
  else if(e.target.id==='dish') {drink=e.target.value;persist();}
  else return;
  render(true);
});
$('#jump').onchange=e=>{
  if(e.target.value==='compare') {kind='cameras';selected=Object.keys(cameras);}
  if(e.target.value==='ask') {photo=true;draft=true;}
  navigate(e.target.value);
};
function route() {
  depth=history.state?.depth||0;
  page=location.hash.slice(1)||'library';
  render();
}
window.addEventListener('popstate',route);
document.querySelectorAll('.scenes button').forEach(btn=>{
  btn.querySelector('i').innerHTML=icon(btn.id);
  btn.insertAdjacentHTML('beforeend',icon('next'));
});
route();
