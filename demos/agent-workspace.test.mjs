import test from 'node:test';import assert from 'node:assert/strict';import {initial,transition as t,ready} from './agent-workspace-core.mjs';
const active=()=>['publish','deploy','credentials','ack','evaluate','activate'].reduce((s,a)=>t(s,a,{executor:'Codex'}),initial());
const drafts=()=>['产品','研发'].reduce((s,author)=>t(s,'draft',{author}),t(active(),'goal',{text:'预算 200 元'}));
const reviewed=()=>[1,2].reduce((s,id)=>t(s,'review',{id,reviewer:'市场',evidence:'已逐项核对预算与待确认问题'}),drafts());
test('deployment and activation cannot skip prerequisite checks',()=>{assert.throws(()=>t(initial(),'deploy',{executor:'Codex'}));let s=t(t(initial(),'publish'),'deploy',{executor:'DeepSeek'});assert.throws(()=>t(s,'activate'));assert.throws(()=>t(s,'evaluate'));assert.equal(active().instance.active,true);});
test('no connected instance means no dispatch; authors cannot review themselves',()=>{assert.throws(()=>t(initial(),'goal',{text:'目标'}));assert.throws(()=>t(drafts(),'review',{id:1,reviewer:'产品',evidence:'自己检查'}));assert.throws(()=>t(drafts(),'accept',{evidence:'通过'}));});
test('review binds current bytes and editing invalidates it without losing history',()=>{let s=reviewed();assert.equal(ready(s),true);const old=s.files[0].text;s=t(s,'edit',{id:1,text:old+'\n增加散热核对'});assert.equal(ready(s),false);assert.equal(s.files[0].history[0].reviews.length,1);assert.equal(s.files[0].history[0].text,old);});
test('changed goal rejects stale reviews and keeps previous files',()=>{let s=t(reviewed(),'goal',{text:'预算改为 150 元'});assert.equal(s.files.length,2);assert.equal(ready(s),false);assert.throws(()=>t(s,'review',{id:1,reviewer:'市场',evidence:'旧稿'}));s=t(s,'draft',{author:'产品'});assert.match(s.files[2].text,/150/);});
test('acceptance requires evidence and current independent reviews; return opens revision',()=>{let s=reviewed();assert.throws(()=>t(s,'accept',{evidence:''}));s=t(s,'accept',{evidence:'已核对两份当前原件'});assert.equal(s.accepted,true);s=t(s,'return',{evidence:'补齐测试方案'});assert.equal(s.accepted,false);assert.equal(s.revision,2);assert.equal(s.files.length,2);});
test('retired instance cannot dispatch or accept; failed actions leave input unchanged',()=>{let s=t(reviewed(),'retire');const before=JSON.stringify(s);assert.throws(()=>t(s,'draft',{author:'产品'}));assert.throws(()=>t(s,'accept',{evidence:'同意'}));assert.equal(JSON.stringify(s),before);});
import {config,simulate,groupFromRun,filesFor,runPlan,verdict,checked} from './agent-workspace-flow.mjs';
test('parallel and serial plans produce distinct dispatches and preserve input',()=>{
 const data=config();
 const p=simulate(data,1);
 assert.equal(p.steps[2].length,2);
 data.order='serial';data.text='新品首发，3000 元';
 const next=simulate(data,2);
 assert.equal(next.steps[2].length,1);
 assert.match(next.files[1],/前置材料/);
 assert.match(next.files[0],/3000 元/);
 assert.notEqual(p.config.text,data.text);
 assert.throws(()=>runPlan({...data,order:'bad'}));
 assert.throws(()=>runPlan({...data,text:' '}));
});
test('a configured instance can still miss a command ACK and must not deliver',()=>{
 const data={...config(),offline:true};
 const failed=simulate(data,1);
 assert.equal(failed.preparation.length,6);
 assert.equal(failed.receipt,null);
 assert.equal(failed.files.length,0);
 assert.throws(()=>groupFromRun(failed));
 const retry=simulate({...data,offline:false},2);
 assert.notEqual(failed.id,retry.id);
 assert.equal(failed.instance,retry.instance);
 assert.deepEqual(groupFromRun(retry).files.map(f=>f.text),retry.files);
});
test('approval requires current versions even when documents came from a run',()=>{
 const r=simulate(config(),1);
 let s=groupFromRun(r);
 for(const f of filesFor(s))s=t(s,'review',{id:f.id,reviewer:'市场',evidence:'检查了当前版本与报价依据。'});
 s=verdict(s,'已完成复核');
 s=t(s,'edit',{id:1,text:'新版'});
 assert(!s.accepted);
 assert(!checked(s.files[0]));
 assert(checked(s.files[1]));
 assert.throws(()=>verdict(s,'旧稿已复核'));
 assert.equal(s.files[0].history[0].text,r.files[0]);
});

import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
test('the interactive workspace module parses',()=>{
  execFileSync(process.execPath,['--check',fileURLToPath(new URL('./agent-workspace-app.mjs',import.meta.url))]);
});
