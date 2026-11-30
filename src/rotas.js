
/* ================= PAINEL · ROTAS DE ENTREGA ================= */
ICONS.route='<circle cx="6" cy="19" r="2.2"/><circle cx="18" cy="5" r="2.2"/><path d="M8 19h7.5a3.5 3.5 0 000-7h-7a3.5 3.5 0 010-7H16"/>';
ICONS.up='<path d="M6 15l6-6 6 6"/>';ICONS.down='<path d="M6 9l6 6 6-6"/>';ICONS.nav='<path d="M3 11l18-8-8 18-2-8z"/>';
TABS.splice(3,0,['rotas','Rotas','route']);
BOTTOM.splice(0,BOTTOM.length,'inicio','pedidos','rotas','caixa');
adm.rDay=null;adm.rMode='horario';adm.rManual={};adm.rDepart={};
const SPEED=26, STOP_MIN=7;
const teleOn=day=>S.orders.filter(o=>o.date===day&&o.delivery==='Tele-entrega'&&o.status!=='cancelado');
function routeDays(){const s=new Set();S.orders.forEach(o=>{if(o.delivery==='Tele-entrega'&&o.status!=='cancelado'&&o.date>=TODAY_ISO&&o.date<=addDays(14))s.add(o.date)});s.add(TODAY_ISO);return[...s].sort().slice(0,8)}
const ptOf=o=>ADDR[addrKey(o.address)]||BAIRROS[o.bairro||bairroOf(o.address)]||BAIRROS['Centro'];
const hm=t=>{const[h,m]=t.split(':').map(Number);return h*60+m};
const fmt=mins=>{mins=Math.round(mins);const h=Math.floor(mins/60)%24,m=mins%60;return `${pad(h)}:${pad(m)}`};
function tourLen(order,o0){let d=0,prev=o0;order.forEach(s=>{d+=kmBetween(prev,s.pt);prev=s.pt});return d+kmBetween(prev,o0)}
function optimize(stops,mode,day){
  const o0=originPt();
  const man=adm.rManual[day];
  if(man){const byId=Object.fromEntries(stops.map(s=>[s.o.id,s]));const ord=man.map(id=>byId[id]).filter(Boolean);stops.forEach(s=>{if(!ord.includes(s))ord.push(s)});return ord}
  if(mode==='horario'){
    const groups={};stops.forEach(s=>(groups[s.o.time]=groups[s.o.time]||[]).push(s));
    let prev=o0;const out=[];Object.keys(groups).sort().forEach(t=>{let g=groups[t];while(g.length){g.sort((a,b)=>kmBetween(prev,a.pt)-kmBetween(prev,b.pt));const n=g.shift();out.push(n);prev=n.pt}});return out}
  // menor caminho: vizinho mais próximo + 2-opt
  let rest=[...stops],prev=o0,out=[];while(rest.length){rest.sort((a,b)=>kmBetween(prev,a.pt)-kmBetween(prev,b.pt));const n=rest.shift();out.push(n);prev=n.pt}
  let better=true;while(better){better=false;for(let i=0;i<out.length-1;i++)for(let k=i+1;k<out.length;k++){const c=[...out.slice(0,i),...out.slice(i,k+1).reverse(),...out.slice(k+1)];if(tourLen(c,o0)<tourLen(out,o0)-1e-6){out=c;better=true}}}
  return out;
}
function plan(day){
  const stops=teleOn(day).map(o=>({o,pt:ptOf(o)}));const ord=optimize(stops,adm.rMode,day);const o0=originPt();
  let first=ord[0];let autoDep=first?hm(first.o.time)-kmBetween(o0,first.pt)/SPEED*60-15:hm('09:00');autoDep=Math.floor(autoDep/5)*5;
  const dep=adm.rDepart[day]?hm(adm.rDepart[day]):autoDep;
  let t=dep,prev=o0,km=0;ord.forEach(s=>{const d=kmBetween(prev,s.pt);km+=d;t+=d/SPEED*60;s.km=d;s.eta=t;const win=hm(s.o.time);if(t<win-20){s.wait=win-20-t}s.late=t>win+10;t+=STOP_MIN;prev=s.pt});
  const back=ord.length?kmBetween(prev,o0):0;km+=back;t+=back/SPEED*60;
  return{ord,dep,end:t,km,o0};
}
/* ===== mapa real (OpenStreetMap) com arrastar e zoom ===== */
const MAPZ=15,MX0=11719,MY0=19157,MAPW=2816,MAPH=2304;
function proj(p){const n=2**MAPZ;const x=((p[1]+180)/360*n-MX0)*256;const s=Math.sin(rad(p[0]));const y=((.5-Math.log((1+s)/(1-s))/(4*Math.PI))*n-MY0)*256;return[x,y]}
adm.rmap={};
function mapHTML(pl){
  const o=proj(pl.o0);const pts=pl.ord.map(s=>proj(s.pt));const all=[o,...pts];
  const line=all.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ');
  const back=pts.length?`${pts.at(-1).join(',')} ${o.join(',')}`:'';
  const arrows=all.slice(1).map((p,i)=>{const q=all[i];const mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2;const ang=Math.atan2(p[1]-q[1],p[0]-q[0])*180/Math.PI;return `<g class="rarr" transform="translate(${mx.toFixed(1)},${my.toFixed(1)}) rotate(${ang.toFixed(1)})"><path d="M-6 -6 L4 0 L-6 6" /></g>`}).join('');
  // pinos no mesmo ponto: espalha um pouco
  const seen={};const pins=pl.ord.map((s,i)=>{let[x,y]=pts[i];const k=Math.round(x/6)+':'+Math.round(y/6);seen[k]=(seen[k]||0)+1;if(seen[k]>1){x+=(seen[k]-1)*14;y-=(seen[k]-1)*6}
    const c=cust(s.o.customerId);return `<button class="rpin ${i%2?'lft':''} ${s.late?'late':''} ${s.o.status==='entregue'?'done':''}" style="left:${x}px;top:${y}px" data-rpin="${s.o.id}" aria-label="Parada ${i+1}: ${esc(c.name)}, chega ${fmt(s.eta)}"><span class="rp-n"><em>${i+1}</em></span><span class="rp-l"><b>${esc(c.name.split(' ')[0])}</b> ${fmt(s.eta)}</span></button>`}).join('');
  return `<div class="rmap2" id="rmap" tabindex="0" aria-label="Mapa da rota. Arraste para mover, use + e − para aproximar.">
    <div class="rm-layer" id="rm-layer" style="width:${MAPW}px;height:${MAPH}px">
      <img src="img/mapa-caxias.webp" width="${MAPW}" height="${MAPH}" alt="" draggable="false">
      <svg width="${MAPW}" height="${MAPH}" viewBox="0 0 ${MAPW} ${MAPH}" aria-hidden="true">
        ${back?`<polyline points="${back}" class="mback" vector-effect="non-scaling-stroke"/>`:''}
        <polyline points="${line}" class="mroute-bg" vector-effect="non-scaling-stroke"/><polyline points="${line}" class="mroute" vector-effect="non-scaling-stroke"/><polyline points="${line}" class="mflow" vector-effect="non-scaling-stroke"/>
        <g class="arrows">${arrows}</g></svg>
      <span class="rhome" style="left:${o[0]}px;top:${o[1]}px" title="Saída: ${esc(S.settings.origin)}"><img src="img/logo-redondo.png" alt=""></span>
      ${pins}
    </div>
    <div class="rm-ctrl"><button class="iconbtn" data-rm="in" aria-label="Aproximar">${ic('plus')}</button><button class="iconbtn" data-rm="out" aria-label="Afastar"><span aria-hidden="true" style="font-size:1.4rem;line-height:1">−</span></button><button class="iconbtn" data-rm="fit" aria-label="Ver rota inteira">${ic('route')}</button></div>
    <div class="rm-sum"><b>${pl.ord.length} parada${pl.ord.length===1?'':'s'}</b> · ${pl.km.toFixed(1).replace('.',',')} km · volta ${fmt(pl.end)}</div>
    <div class="rm-attr">Mapa © colaboradores do OpenStreetMap</div>
  </div>
  <div class="rm-leg"><span><i class="lg-home"></i>Saída</span><span><i class="lg-pin"></i>Parada</span><span><i class="lg-late"></i>Atrasa</span><span><i class="lg-line"></i>Ida</span><span><i class="lg-back"></i>Volta</span></div>`;
}
function initRouteMap(){
  const box=$('#rmap'),L=$('#rm-layer');if(!box||!L)return;const day=adm.rDay;
  let st=adm.rmap[day];
  const clamp=()=>{const W=box.clientWidth,H=box.clientHeight;st.s=Math.max(Math.max(W/MAPW,H/MAPH),Math.min(2.4,st.s));st.x=Math.min(0,Math.max(W-MAPW*st.s,st.x));st.y=Math.min(0,Math.max(H-MAPH*st.s,st.y))};
  const apply=(anim)=>{clamp();L.style.transition=anim&&!RM?'transform .45s cubic-bezier(.2,.8,.2,1)':'none';L.style.transform=`translate(${st.x}px,${st.y}px) scale(${st.s})`;L.style.setProperty('--k',1/st.s)};
  const fit=()=>{const pts=[...L.querySelectorAll('.rpin,.rhome')].map(e=>[parseFloat(e.style.left),parseFloat(e.style.top)]);const W=box.clientWidth,H=box.clientHeight;
    const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
    const s=Math.min(2,Math.max(.4,Math.min((W-120)/Math.max(60,x1-x0),(H-140)/Math.max(60,y1-y0))));st={s,x:W/2-(x0+x1)/2*s,y:H/2-(y0+y1)/2*s+18,user:false};adm.rmap[day]=st};
  if(!st||!st.user)fit();apply(false);
  const zoomAt=(f,cx,cy)=>{const ns=Math.max(.3,Math.min(2.4,st.s*f));const k=ns/st.s;st.x=cx-(cx-st.x)*k;st.y=cy-(cy-st.y)*k;st.s=ns;st.user=true;apply(false)};
  const P=new Map();let last=null;
  box.addEventListener('pointerdown',e=>{if(e.target.closest('.rm-ctrl,.rpin'))return;box.setPointerCapture(e.pointerId);P.set(e.pointerId,[e.clientX,e.clientY]);last=null});
  box.addEventListener('pointermove',e=>{if(!P.has(e.pointerId))return;const prev=P.get(e.pointerId);P.set(e.pointerId,[e.clientX,e.clientY]);
    if(P.size===1){st.x+=e.clientX-prev[0];st.y+=e.clientY-prev[1];st.user=true;apply(false)}
    else if(P.size===2){const [a,b]=[...P.values()];const d=Math.hypot(a[0]-b[0],a[1]-b[1]);const r=box.getBoundingClientRect();if(last)zoomAt(d/last,(a[0]+b[0])/2-r.left,(a[1]+b[1])/2-r.top);last=d}});
  const up=e=>{P.delete(e.pointerId);if(P.size<2)last=null};box.addEventListener('pointerup',up);box.addEventListener('pointercancel',up);
  box.addEventListener('wheel',e=>{e.preventDefault();const r=box.getBoundingClientRect();zoomAt(e.deltaY<0?1.15:1/1.15,e.clientX-r.left,e.clientY-r.top)},{passive:false});
  box.addEventListener('keydown',e=>{const m={ArrowLeft:[40,0],ArrowRight:[-40,0],ArrowUp:[0,40],ArrowDown:[0,-40]}[e.key];if(m){st.x+=m[0];st.y+=m[1];st.user=true;apply(false);e.preventDefault()}if(e.key==='+'||e.key==='=')zoomAt(1.25,box.clientWidth/2,box.clientHeight/2);if(e.key==='-')zoomAt(.8,box.clientWidth/2,box.clientHeight/2)});
  box.querySelector('.rm-ctrl').addEventListener('click',e=>{const b=e.target.closest('[data-rm]');if(!b)return;const k=b.dataset.rm;
    if(k==='fit'){fit();apply(true);return}const f=k==='in'?1.35:1/1.35;const ns=Math.max(.3,Math.min(2.4,st.s*f));const kk=ns/st.s;const cx=box.clientWidth/2,cy=box.clientHeight/2;st.x=cx-(cx-st.x)*kk;st.y=cy-(cy-st.y)*kk;st.s=ns;st.user=true;apply(true)});
  L.addEventListener('click',e=>{const p=e.target.closest('[data-rpin]');if(!p)return;const el=document.getElementById('stop-'+p.dataset.rpin);if(el){el.scrollIntoView({behavior:RM?'auto':'smooth',block:'center'});el.classList.remove('flash');void el.offsetWidth;el.classList.add('flash')}});
  window.focusStopOnMap=id=>{const p=L.querySelector(`[data-rpin="${id}"]`);if(!p)return;const x=parseFloat(p.style.left),y=parseFloat(p.style.top);st.s=Math.max(st.s,1.3);st.x=box.clientWidth/2-x*st.s;st.y=box.clientHeight/2-y*st.s;st.user=true;apply(true);
    L.querySelectorAll('.rpin').forEach(q=>q.classList.toggle('sel',q===p));box.scrollIntoView({behavior:RM?'auto':'smooth',block:'nearest'})};
  if(!initRouteMap.ro){initRouteMap.ro=1;addEventListener('resize',()=>{if(adm.tab==='rotas'&&$('#rmap'))apply(false)})}
}
const gq=s=>encodeURIComponent(s);
const fullAddr=o=>`${o.address.replace(' · ',', ')}, Caxias do Sul - RS`;
function gmapsRoute(pl){const st=pl.ord.map(s=>fullAddr(s.o));if(!st.length)return'#';const dest=st.at(-1);const wp=st.slice(0,-1).slice(0,9).join('|');
  return `https://www.google.com/maps/dir/?api=1&origin=${gq(S.settings.origin)}&destination=${gq(dest)}${wp?`&waypoints=${gq(wp)}`:''}&travelmode=driving`}
function routeText(day,pl){return `Rota de entregas · ${dLong(day)}\nSaída ${fmt(pl.dep)} de ${S.settings.origin}\n\n`+pl.ord.map((s,i)=>{const c=cust(s.o.customerId);return `${i+1}. ${fmt(s.eta)} · ${c.name} · ${c.phone}\n   ${s.o.address}\n   ${orderTitle(s.o)} (entrega combinada ${hr(s.o.time)})`}).join('\n\n')+`\n\nVolta prevista ${fmt(pl.end)} · ${pl.km.toFixed(1).replace('.',',')} km`}
VIEWS.rotas=function(){
  const days=routeDays();if(!adm.rDay||!days.includes(adm.rDay))adm.rDay=days.find(d=>teleOn(d).length)||TODAY_ISO;
  const day=adm.rDay;const pl=plan(day);const man=!!adm.rManual[day];
  const dur=pl.end-pl.dep;
  const chips=days.map(d=>{const n=teleOn(d).length;return `<button class="chip" data-r="day" data-k="${d}" aria-pressed="${d===day}"><span style="text-transform:capitalize">${relDay(d)||WD[parse(d).getDay()].slice(0,3)}</span> ${dShort(d)}<span class="n">${n}</span></button>`}).join('');
  const stops=pl.ord.map((s,i)=>{const o=s.o,c=cust(o.customerId);const msg=`Oi, ${c.name.split(' ')[0]}! Aqui é a Vera, da Tortas da Vera. Sua encomenda (${orderTitle(o)}) já saiu para entrega e chega por volta das ${fmt(s.eta).replace(':','h')}. 💗`;
    return `<li class="stop ${s.late?'late':''} ${o.status==='entregue'?'done':''}" id="stop-${o.id}"><button class="num" data-r="onmap" data-id="${o.id}" aria-label="Ver parada ${i+1} no mapa">${i+1}</button><div class="stop-main">
      <div class="order-head"><h3>${esc(c.name)}</h3><span class="eta tnum ${s.late?'bad':''}">${s.late?'Atrasa · ':''}chega ${fmt(s.eta)}</span></div>
      <p class="meta"><span>${ic('clock')}combinado ${hr(o.time)}</span><span>${ic('pin')}${esc(o.address)}</span><span class="tnum">${s.km.toFixed(1).replace('.',',')} km</span>${o.fee?`<span class="tnum">taxa ${brl(o.fee)}</span>`:''}</p>
      <p class="det">${esc(orderTitle(o))} · nº ${o.id} ${pill(o.status)}</p>
      <div class="order-actions">
        <a class="btn btn-ghost btn-sm" href="https://www.google.com/maps/dir/?api=1&destination=${gq(fullAddr(o))}&travelmode=driving" target="_blank" rel="noopener">${ic('nav')}Maps${NEWTAB}</a>
        <a class="btn btn-ghost btn-sm" href="https://waze.com/ul?q=${gq(fullAddr(o))}&navigate=yes" target="_blank" rel="noopener">${ic('nav')}Waze${NEWTAB}</a>
        <a class="btn btn-ghost btn-sm" href="${waLink(c.phone)}?text=${gq(msg)}" target="_blank" rel="noopener">${ic('chat')}Avisar que saiu${NEWTAB}</a>
        ${o.status!=='entregue'?`<button class="btn btn-primary btn-sm" data-r="done" data-id="${o.id}">${ic('check')}Entregue</button>`:''}
        <span class="mv"><button class="iconbtn" data-r="mv" data-id="${o.id}" data-k="-1" ${i===0?'disabled':''} aria-label="Subir ${esc(c.name)}">${ic('up')}</button><button class="iconbtn" data-r="mv" data-id="${o.id}" data-k="1" ${i===pl.ord.length-1?'disabled':''} aria-label="Descer ${esc(c.name)}">${ic('down')}</button></span>
      </div></div></li>`}).join('');
  return `<div class="adm-top"><div><h1>Rotas de entrega</h1><p class="muted small">As tele-entregas do dia em ordem, com horário previsto em cada parada. Abra no Maps ou no Waze e avise a cliente com um toque.</p></div></div>
  <div class="chips scroll" role="group" aria-label="Dia da rota">${chips}</div>
  ${pl.ord.length?`
  <div class="rbar">
    <div class="seg2" role="group" aria-label="Como ordenar"><button data-r="mode" data-k="horario" aria-pressed="${!man&&adm.rMode==='horario'}">Pelo horário combinado</button><button data-r="mode" data-k="distancia" aria-pressed="${!man&&adm.rMode==='distancia'}">Menor caminho</button>${man?`<button aria-pressed="true" data-r="reset">Ordem manual · desfazer</button>`:''}</div>
    <div class="field rdep"><label for="r-dep">Saída</label><input id="r-dep" type="time" data-rf="dep" value="${fmt(pl.dep)}"></div>
  </div>
  <div class="kpis"><div class="kpi hl"><span>Paradas</span><b>${pl.ord.length}</b><small>${pl.ord.filter(s=>s.o.status==='entregue').length} entregues</small></div>
    <div class="kpi"><span>Distância</span><b>${pl.km.toFixed(1).replace('.',',')} km</b><small>ida e volta, estimada</small></div>
    <div class="kpi"><span>Tempo na rua</span><b>${Math.floor(dur/60)}h${pad(Math.round(dur%60))}</b><small>com ${STOP_MIN} min por parada</small></div>
    <div class="kpi ${pl.ord.some(s=>s.late)?'warn':''}"><span>Volta prevista</span><b>${fmt(pl.end)}</b><small>${pl.ord.some(s=>s.late)?`${pl.ord.filter(s=>s.late).length} parada(s) atrasada(s)`:'tudo dentro do horário'}</small></div></div>
  <div class="cols2 rcols"><section class="panel" aria-labelledby="rm-h"><div class="panel-head"><h2 id="rm-h">Mapa da rota</h2><span class="small muted">saída ${fmt(pl.dep)}</span></div>${mapHTML(pl)}
      <p class="small muted">As linhas ligam as paradas em linha reta, na ordem da entrega. O caminho pelas ruas sai no Google Maps ou no Waze.</p>
      <div class="actions"><a class="btn btn-primary" href="${gmapsRoute(pl)}" target="_blank" rel="noopener">${ic('nav')}Abrir rota completa no Google Maps${NEWTAB}</a></div>
      <div class="actions"><button class="btn btn-ghost btn-sm" data-r="copy">${ic('copy')}Copiar roteiro</button><button class="btn btn-ghost btn-sm" data-r="pdf">${ic('download')}Baixar roteiro em PDF</button></div>
      <div class="field"><label for="r-org">Ponto de saída</label><input id="r-org" data-rf="origin" value="${esc(S.settings.origin)}"></div></section>
    <section class="panel" aria-labelledby="rs-h"><div class="panel-head"><h2 id="rs-h">Paradas</h2><span class="small muted">use as setas para trocar a ordem</span></div><ol class="stops">${stops}</ol></section></div>`
  :`<div class="panel" style="text-align:center;justify-items:center"><span class="logo-mark" style="width:56px;height:56px">${ic('truck')}</span><h2>Nenhuma tele-entrega em ${dShort(day)}</h2><p class="muted">Quando um pedido com tele-entrega for marcado para este dia, ele aparece aqui na ordem da rota. Escolha outro dia acima.</p></div>`}`;
};
async function routePDF(day,pl){
  const {jsPDF}=window.jspdf;const doc=new jsPDF({unit:'pt',format:'a4'});let y=56;
  doc.setFont('helvetica','bold');doc.setFontSize(18);doc.setTextColor(58,31,38);doc.text(pdfTxt('Tortas da Vera · Rota de entregas'),48,y);y+=22;
  doc.setFont('helvetica','normal');doc.setFontSize(11);doc.setTextColor(120,90,99);doc.text(pdfTxt(`${cap(dLong(day))} · saída ${fmt(pl.dep)} · ${pl.km.toFixed(1).replace('.',',')} km · volta ${fmt(pl.end)}`),48,y);y+=26;
  pl.ord.forEach((s,i)=>{const o=s.o,c=cust(o.customerId);if(y>760){doc.addPage();y=56}
    doc.setFillColor(226,59,134);doc.circle(60,y-4,11,'F');doc.setTextColor(255,255,255);doc.setFont('helvetica','bold');doc.setFontSize(11);doc.text(String(i+1),60,y,{align:'center'});
    doc.setTextColor(58,31,38);doc.setFontSize(12);doc.text(pdfTxt(`${fmt(s.eta)} · ${c.name} · ${c.phone}`),80,y);y+=16;
    doc.setFont('helvetica','normal');doc.setFontSize(10.5);doc.setTextColor(90,60,70);doc.text(pdfTxt(o.address),80,y);y+=14;
    doc.text(pdfTxt(`${orderTitle(o)} · nº ${o.id} · combinado ${hr(o.time)}`),80,y);y+=26});
  await saveFile(`rota-${day}.pdf`,doc.output('blob'),'Roteiro em PDF salvo');
}
admEl.addEventListener('click',e=>{const t=e.target.closest('[data-r]');if(!t)return;const r=t.dataset.r,day=adm.rDay;
  if(r==='day'){adm.rDay=t.dataset.k;renderAdmin();$(`[data-r="day"][data-k="${adm.rDay}"]`)?.focus();return}
  if(r==='mode'){adm.rMode=t.dataset.k;delete adm.rManual[day];renderAdmin();$(`[data-r="mode"][data-k="${adm.rMode}"]`)?.focus();toast(adm.rMode==='distancia'?'Rota reorganizada pelo menor caminho':'Rota pelo horário combinado');return}
  if(r==='reset'){delete adm.rManual[day];renderAdmin();return}
  if(r==='mv'){const pl=plan(day);const ids=pl.ord.map(s=>s.o.id);const i=ids.indexOf(+t.dataset.id),j=i+ +t.dataset.k;if(j<0||j>=ids.length)return;[ids[i],ids[j]]=[ids[j],ids[i]];adm.rManual[day]=ids;renderAdmin();$(`[data-r="mv"][data-id="${t.dataset.id}"][data-k="${t.dataset.k}"]:not([disabled])`)?.focus();return}
  if(r==='done'){setStatus(+t.dataset.id,'entregue');return}
  if(r==='onmap'){window.focusStopOnMap&&focusStopOnMap(+t.dataset.id);return}
  if(r==='copy'){copyText(routeText(day,plan(day)),'Roteiro copiado');return}
  if(r==='pdf'){routePDF(day,plan(day));return}
});
admEl.addEventListener('change',e=>{const f=e.target.dataset.rf;if(!f)return;
  if(f==='dep'&&e.target.value){adm.rDepart[adm.rDay]=e.target.value;renderAdmin();$('#r-dep')?.focus()}
  if(f==='origin'){S.settings.origin=e.target.value;const b=bairroOf(e.target.value);if(b)S.settings.originBairro=b;renderAdmin();toast('Ponto de saída atualizado')}});
