// Same Web Mercator projection, 1024-unit tiles and precomputed walking legs as Saveful's StreetMap.
let pack;
function project({x,y,z},lon,lat) {
  const n = 2**z;
  return [((lon+180)/360*n-x)*1024,((1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)/2*n-y)*1024];
}
function tile({x,y,paths:p}) {
  const fill=(key,color)=>p[key]?`<path d="${p[key]}" fill="${color}"/>`:'';
  const line=(key,color,width)=>p[key]?`<path d="${p[key]}" fill="none" stroke="${color}" stroke-width="${width}"/>`:'';
  return `<svg x="${x*1024}" y="${y*1024}" width="1024" height="1024" viewBox="0 0 1024 1024">
    ${fill('green','#bedfbf')+fill('water','#9cd8ec')+line('waterway','#9cd8ec',3)+fill('building','#dcd7cb')+
      line('trail','#fffdf6',1.6)+line('street','white',5)+line('main','white',9)+line('main','#ffda99',6)}</svg>`;
}
export async function routeMap(el,state,stop,zoom,act) {
  try {
    pack ??= await fetch(new URL('../assets/saveful/hangzhou.json',import.meta.url)).then(r=>r.json());
    if(!el.isConnected) return;
    const {area,points,source}=pack;
    const coords=points.map(p=>project(area,p.lon,p.lat));
    const ids=state.reverse?[2,1,0]:[0,1,2];
    const bounds=[0,1].map(i=>coords.map(p=>p[i])).map(a=>[Math.min(...a),Math.max(...a)]);
    const size=Math.max(...bounds.map(([min,max])=>max-min))*1.45/zoom;
    const [x,y]=bounds.map(([min,max],i)=>(zoom>1?coords[stop][i]:(min+max)/2)-size/2);
    const route=area.walk.line.map(([lon,lat])=>project(area,lon,lat).join(',')).join(' ');
    const pin=(id,i)=>{
      const [u,v]=coords[id],active=id===stop;
      return act('pin:'+id,state.visited.includes(id)?'✓':i+1,'pin',`aria-label="${points[id].name}" aria-pressed="${active}" style="left:${100*(u-x)/size}%;top:${100*(v-y)/size}%"`);
    };
    el.innerHTML=`<div class="map">
      <svg aria-hidden="true" viewBox="${x} ${y} ${size} ${size}" preserveAspectRatio="none">${area.tiles.map(tile).join('')}
        <g fill="none" stroke-linejoin="round"><polyline points="${route}" stroke="white" stroke-width="${size*.026}"/>
        <polyline points="${route}" stroke="#5944dc" stroke-width="${size*.014}"/></g>
      </svg>${ids.map(pin).join('')}${act('zoom',zoom===1?'＋':'−','square','aria-label="切换地图缩放"')}
      <small>OpenFreeMap © OpenMapTiles © OpenStreetMap</small></div>
      <div class="line"><strong>${(area.walk.metres/1000).toFixed(2)} km · 步行约 ${Math.round(area.walk.seconds/60)} 分钟</strong>${state.visited.length}/3 已到访</div>
      <div class="panel">${ids.map((id,i)=>act('pin:'+id,`<b>${state.visited.includes(id)?'✓':i+1}</b>${points[id].name}<small>${i?'＋ '+area.walk.legs[Math.min(id,ids[i-1])]+' m':'起点'}</small>`,'stop','aria-pressed="'+(id===stop)+'"')).join('')}
      <p class="sub">${points[stop].address}</p>${act('visit',state.visited.includes(stop)?'取消到访':'✓ 标记已到访','soft')}</div>
      <p class="sub">样例路线 · 非实时导航<br>${source}</p>`;
  } catch {
    el.textContent='地图数据暂时无法读取。';
    el.insertAdjacentHTML('beforeend',act('reload','重新载入','soft'));
  }
}
