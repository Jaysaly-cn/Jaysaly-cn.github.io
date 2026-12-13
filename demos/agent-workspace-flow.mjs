import {initial,transition,ready} from './agent-workspace-core.mjs';

export const example = '为一款家用阅读灯整理夜间阅读需求，预算不超过 200 元。请产品和研发分别交付需求说明与核查清单。';
export const config = () => ({text:example,executor:'DeepSeek',device:'设计组工作站',order:'parallel',offline:false});
export const names = ['需求说明','研发核查清单'];
export const roles = ['产品','研发'];
export const actors = ['林夏','陈序','周晴','我'];
export const fields = ['产品经理','研发工程师','市场研究','项目负责人'];

export function prepare(executor) {
  return ['publish','deploy','credentials','ack','evaluate','activate'].reduce(
    (s,action)=>transition(s,action,{executor}),initial());
}
export function runPlan(data) {
  if(!data.text?.trim()||data.text.length>600) throw Error('请填写 1 至 600 字的任务。');
  if(!['parallel','serial'].includes(data.order))throw Error('请选择分工方式。');
  if(!['设计组工作站','研发组工作站'].includes(data.device))throw Error('请选择演示设备。');
  const prepared=prepare(data.executor);
  const steps=[['任务接入'],['任务编排'],...(data.order==='parallel'?[['产品分析','研发核查']]:[['产品分析'],['研发核查']]),['设备执行']];
  if(!data.offline)steps.push(['产物回传']);
  return {steps,prepared};
}
export function output(text,scope,index,dependency=''){
  const topic=text.trim();
  const lamp=/阅读灯|台灯/.test(topic), launch=/首发|发布会|上线|上市/.test(topic);
  const budget=topic.match(/\d+(?:\.\d+)?\s*元/);
  const line=budget?'预算约束：'+budget[0]+'，'+scope:'范围约定：'+scope;
  const detail=lamp ? [
    '使用场景：睡前阅读，避免灯光直射眼睛和干扰同住者。\n验收建议：分别在书桌、床头试读，记录照明范围及眩光反馈。\n待确认：调光档位、底座尺寸与供电方式。',
    '□ 以含税报价逐项核算灯体、电源与附件成本。\n□ 在两个安装位置检查供电、稳定性与温升。\n□ 对照低亮模式，记录阅读面亮度与眩光反馈。\n待补证据：样机测试记录与供应商报价。'
  ] : launch ? [
    '交付范围：发布页、首发渠道说明与上线通知。\n验收建议：逐项确认对外文案、价格与时间一致。\n待确认：负责人、投放地区和发布时间。',
    '□ 核对发布页链接与移动端展示。\n□ 检查上线时间、埋点和回退方案。\n□ 发布前附测试记录与负责人确认。'
  ] : [
    '交付范围：梳理目标用户、使用条件和优先级。\n验收建议：与需求方核对输入、交付格式及完成标准。\n待确认：期限与责任人。',
    '□ 明确所需输入与访问范围。\n□ 核对交付格式、异常处理和验收步骤。\n□ 记录验证结果与仍需确认的依赖。'
  ];
  return ['# '+names[index],topic,line,detail[index],dependency].filter(Boolean).join('\n\n');
}
export function drafts(s,scope,order,originals=null){
  for(const [index,author] of roles.entries()){
    const dependency=index===1&&order==='serial'?'前置材料：同轮产品需求说明 v1。':'';
    const body=originals?originals[index]:output(s.goal,scope,index,dependency);
    s=transition(s,'draft',{author,body});
  }
  return s;
}
export function simulate(data,sequence) {
  const {steps,prepared}=runPlan(data);
  const id='HX-'+String(sequence).padStart(3,'0');
  // Deployment ACK and the ACK of a later task are independent.
  const instance='INS-'+(data.executor==='Codex'?'C':data.executor==='DeepSeek'?'D':'A')+(data.device.startsWith('设计')?'01':'02');
  const receipt=data.offline?null:id+'-ACK';
  const work=transition(prepared,'goal',{text:data.text});
  const files=receipt?drafts(work,'细项范围待负责人确认',data.order).files.map(f=>f.text):[];
  return {id,instance,release:'1.0.0',config:{...data},steps,receipt,files,preparation:prepared.events};
}
export function groupFromRun(run) {
  if(!run?.receipt||run.files.length!==2)throw Error('收到设备回执和两份原件后才可移交。');
  const s=transition(prepare(run.config.executor),'goal',{text:run.config.text});
  return drafts(s,'',run.config.order,run.files);
}
export const filesFor=s=>s.files.filter(f=>f.revision===s.revision);
export const checked=f=>f.reviews.some(r=>r.version===f.version&&r.reviewer!==f.author);
export function verdict(s,evidence) {
  if(!ready(s))throw Error('请先核对两份当前原件。');
  return transition(s,'accept',{evidence});
}
export function feedbackFor(s,target) {
  const files=filesFor(s);
  const file=files.find(f=>f.author===roles[target]);
  if(target===2) return files.length?'本轮已复核 '+files.filter(checked).length+' / 2 份。'+(ready(s)?'两份原件都已有独立意见。':'请在原件中选取依据，再记录非作者复核。'):'等待团队确认范围后交稿。';
  return file?'我的《'+names[target]+'》当前是 v'+file.version+'。\n'+file.text.split('\n').filter(t=>t.trim()).slice(-2).join('\n'):'我在等你确认任务范围，再提交《'+names[target]+'》。';
}
