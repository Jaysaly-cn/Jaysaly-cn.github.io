// Mirror the fictional camera and recipe examples in Saveful/backend/scripts/demo.py.
const $ = selector => document.querySelector(selector);
const cameras = [
  {name:'Pine Mini',g:165,usd:210,time:'00:03'},
  {name:'Pine Air',g:210,usd:260,time:'00:17'},
  {name:'Pine Pro',g:340,usd:390,time:'00:40'}
];
const recipes = [
  {name:'桃子冰茶',items:['红茶','桃子','冰块','蜂蜜']},
  {name:'薄荷柠檬水',items:['柠檬','薄荷','冰块','气泡水','蜂蜜']}
];
const allItems = [...new Set(recipes.flatMap(r => r.items))];
const selected = selector => [...$(selector).querySelectorAll('input:checked')].map(input=>input.value);
let focusCamera, missing;
const option = (name, checked, sub='') =>
  `<label><input type="checkbox" value="${name}" ${checked?'checked':''}><span>${name}</span>${sub}</label>`;
function showCamera(camera){
  focusCamera=camera;
  const box=$('#source');
  box.hidden=!camera;
  if(!camera)return;
  for(const button of document.querySelectorAll('#results button'))button.setAttribute('aria-pressed',String(button.dataset.name===camera.name));
  box.innerHTML=`<strong>样例出处 · ${camera.time}</strong><p lang="en">Which travel camera fits a day bag?</p>
    <p>${camera.name} · ${camera.g} g, ${camera.usd} USD.</p>`;
}
function compare(){
  const choices=selected('#options');
  const order=$('#sort').value;
  const field=order.replace('-','');
  const direction=order.startsWith('-')?-1:1;
  const rows=cameras.filter(c=>choices.includes(c.name)).sort((a,b)=>direction*(a[field]-b[field]));
  $('#sort').disabled=rows.length<2;
  if(rows.length<2){
    $('#results').textContent=rows.length?'再选一台相机，就能并排比较。':'请选择至少两台相机。';
    showCamera(null);
    return;
  }
  $('#results').innerHTML=`<table><thead><tr><th>型号</th><th>重量</th><th>价格</th><th>出处</th></tr></thead><tbody>`+
    rows.map(c=>`<tr><td>${c.name}</td><td>${c.g} g</td><td>$${c.usd}</td><td><button type="button" data-name="${c.name}" aria-label="查看 ${c.name} 在 ${c.time} 的记录">${c.time}</button></td></tr>`).join('')+
    `</tbody></table><p>${rows[0].name} 与 ${rows.at(-1).name} 相差 ${Math.abs(rows.at(-1).g-rows[0].g)} 克、${Math.abs(rows.at(-1).usd-rows[0].usd)} 美元。点击时间点核对样例记录。</p>`;
  showCamera(rows.includes(focusCamera)?focusCamera:rows[0]);
}
function shop(){
  const choices=selected('#drinks');
  const stock=selected('#pantry');
  const drinks=recipes.filter(r=>choices.includes(r.name));
  const items=allItems.filter(item=>drinks.some(d=>d.items.includes(item)));
  for(const input of document.querySelectorAll('#pantry input'))input.closest('label').hidden=!items.includes(input.value);
  missing=items.filter(item=>!stock.includes(item));
  $('#download').disabled=!missing.length;
  $('#groceries').innerHTML=!drinks.length?'<p>先选一杯想做的饮料。</p>':!missing.length?'<h3>食材已备齐</h3><p>可以开始做饮料了。</p>':
    `<p>共 ${items.length} 种，已有 ${items.length-missing.length} 种，还缺 ${missing.length} 种。</p>`+
    missing.map(item=>`<div class="sf-item"><strong>${item}</strong><span>${drinks.filter(d=>d.items.includes(item)).length===2?'两杯共用':drinks[0].items.includes(item)?drinks[0].name:drinks[1].name}</span></div>`).join('');
}
function reset(){
  focusCamera=null;
  $('#options').innerHTML=cameras.map(c=>option(c.name,true,`<small>片段 ${c.time}</small>`)).join('');
  $('#drinks').innerHTML=recipes.map(r=>option(r.name,true)).join('');
  $('#pantry').innerHTML=allItems.map(item=>option(item,['红茶','冰块'].includes(item))).join('');
  $('#sort').value='g';
  compare();shop();
}
function route(){
  const tab=location.hash==='#shop'?'#shop':'#compare';
  for(const link of document.querySelectorAll('.sf-choose a')){
    if(link.hash===tab)link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
    $(link.hash).hidden=link.hash!==tab;
  }
}
$('.sf-choose nav').addEventListener('click',event=>{
  const link=event.target.closest('a');
  if(!link||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  event.preventDefault();
  if(location.hash!==link.hash)history.pushState(null,'',link.hash);
  route();
});
$('#reset').onclick=reset;
$('#compare').onchange=compare;
$('#shop').onchange=shop;
$('#results').onclick=e=>{
  const button=e.target.closest('button');
  if(button)showCamera(cameras.find(c=>c.name===button.dataset.name));
};
$('#download').onclick=()=>{
  if(!missing.length)return;
  const file=new Blob(['Saveful · '+selected('#drinks').join('、')+'\n\n'+missing.map(i=>'□ '+i).join('\n')],{type:'text/plain;charset=utf-8'});
  const link=document.createElement('a');
  link.href=URL.createObjectURL(file);
  link.download='Saveful-采购清单.txt';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),1000);
};
addEventListener('hashchange',route);
addEventListener('popstate',route);
reset();route();
