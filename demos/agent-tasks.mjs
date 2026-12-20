import {config, simulate,example} from './agent-workspace-flow.mjs';

export const stages={queued:'待执行',running:'执行中',permission:'等待许可',blocked:'设备离线',review:'待验收',done:'已完成',stopped:'已停止'};
export const people=[
  {name:'林夏',role:'产品经理',device:'设计组工作站',executor:'DeepSeek'},
  {name:'陈序',role:'研发工程师',device:'研发组工作站',executor:'Codex'},
  {name:'周晴',role:'市场研究',device:'设计组工作站',executor:'Claude Code'}
];
export const examples=[example,'为智能门锁新品首发准备上线材料，首批预算 5000 元，整理产品需求与研发上线清单。','整理项目会议记录，列出待办事项、交付标准和待确认的问题。'];
export const attention=t=>['blocked','permission','review'].includes(t.state);
export const active=t=>['queued','running'].includes(t.state);
export const ended=t=>['done','stopped'].includes(t.state);

function event(t,state,note){
  t.state=state;
  t.log.push({state,note});
}
export function createTask(index,{text,employee=0,executor,order='parallel',attachment=null,permission=false,title},online=true) {
  const owner=people[employee];
  if(!owner||!text.trim()||text.length>600)throw Error('请选择数字员工并填写 1 至 600 字的任务。');
  const t={id:'HX-'+(1040+index),employee,title:title||text.trim().slice(0,48),attachment,permission,
    config:{...config(),text:text.trim(),order,executor:executor||owner.executor,device:owner.device},log:[],turns:[]};
  event(t,'queued','任务已下发，等待设备领取。');
  if(!online)event(t,'blocked','设备离线，未收到任务回执。');
  return t;
}
export function advance(t,action,online=true){
  const allowed={queued:['claim','stop'],running:['finish','stop'],permission:['allow','deny','stop'],review:['accept']};
  if(!allowed[t.state]?.includes(action))throw Error('此轮状态已改变，请核对当前操作。');
  if(action==='stop'||action==='deny') return event(t,'stopped',action==='deny'?'已拒绝本轮读取请求，任务停止。':'已确认停止本轮任务。');
  if(action==='accept')return event(t,'done','已验收本轮交付。');
  if(!online)return event(t,'blocked','设备连接中断，未收到完成结果。');
  if(action==='claim'){
    t.ack=t.id+'-ACK';
    return t.permission?event(t,'permission','设备已领取，等待确认本轮资料读取权限。'):event(t,'running','设备已领取，正在执行。');
  }
  if(action==='allow') return event(t,'running','本轮允许读取指定资料，继续执行。');
  const run=simulate(t.config,Number(t.id.slice(3)));
  if(t.attachment)run.files=run.files.map(text=>text+'\n\n随附资料：'+t.attachment.name+'\n'+t.attachment.text);
  if(t.turns.length)run.files=run.files.map((text,i)=>text+'\n\n前一轮：'+t.turns.at(-1).id+' · '+(t.turns.at(-1).run?.files[i]?.slice(0,240)||'无产物'));
  t.run=run;
  event(t,'review','已收到执行结果，2 份原件待核对。');
}
export function nextTurn(t,index,text,online) {
  if(active(t)||t.state==='permission')throw Error('请先处理当前轮次。');
  const next=createTask(index,{...t.config,employee:t.employee,text,attachment:t.attachment,permission:t.permission,title:t.title},online);
  const {turns,...last}=t;
  next.turns=[...turns,last];
  return next;
}
export function taskSet(){
 const seed=[
  ['确认阅读灯预算与配件范围',0,'permission',0],
  ['智能门锁首发上线核查',1,'blocked',1],
  ['核对夜间阅读需求与验收建议',0,'review',0],
  ['整理首发渠道的物料清单',1,'running',2],
  ['汇总下周项目例会的待办',2,'queued',0],
  ['归档新品首发渠道要求',1,'done',2]
 ];
 return seed.map(([title,k,state,employee],i)=>{
  const t=createTask(i,{title,text:examples[k],employee,permission:state==='permission'},state!=='blocked');
  if(t.permission)t.attachment={name:'预算约定.md',text:'整灯不高于 200 元，包含电源和夹具。'};
  if(!['queued','blocked'].includes(state))advance(t,'claim');
  if(['review','done'].includes(state))advance(t,'finish');
  if(state==='done')advance(t,'accept');
  return t;
 });
}
