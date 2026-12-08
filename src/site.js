
/* ================= v2: fotos reais, dados da Vera, vitrine, galeria, rotas ================= */
const IMG='img/';
Object.assign(S.settings,{whatsapp:'(54) 9 9966-4760',instagram:'tortasdaveraa',email:'contato@tortasdavera.com.br',origin:'Bairro Cidade Nova, Caxias do Sul - RS',originBairro:'Cidade Nova'});
/* produtos com foto: cut = recorte sem fundo; photo = foto inteira */
const CAKE_STEPS={3:{title:'Massa',group:'massas',max:1},4:{title:'Recheio',group:'recheios',max:'size'},5:{title:'Cobertura e decoração',group:'coberturas',max:1,extras:'decoracoes'}};
(function upgradeProducts(){
  const upd={torta:{name:'Torta decorada',cut:'torta-borboletas',tint:'rosa',desc:'Massa fofinha, até dois recheios e decoração no tema da festa.'},
    andar:{cut:'torta-andar',tint:'creme'},'ovo-colher':{cut:'ovo-cookies',tint:'creme',cat:'Ovos de colher'},
    docinhos:{photo:'docinhos',tint:'rosa'},cone:{photo:'cone-trufado',tint:'menta'},alfajor:{tint:'creme'},
    'ovo-trad':{cut:'ovo-pascoa',tint:'rosa',name:'Ovo de Páscoa recheado',desc:'Casca de chocolate com bombons e recheio. Volta na Páscoa.'}};
  S.products.forEach(p=>Object.assign(p,upd[p.id]||{}));
  S.products=S.products.filter(p=>p.id!=='panetone');
  const add=[
    {id:'wafer',name:'Torta cercada de wafer',cat:'Tortas',cut:'torta-wafer',tint:'rosa',featured:true,visible:true,configurable:true,cake:true,
     desc:'Cercada de wafer de chocolate, coberta de confeitos coloridos e com laço de cetim.',
     sizes:[{id:'w15',label:'15 fatias',price:170,max:1},{id:'w25',label:'25 fatias',price:250,max:2}],steps:CAKE_STEPS},
    {id:'morango',name:'Torta de morango',cat:'Tortas',cut:'torta-morango',tint:'rosa',featured:true,visible:true,configurable:true,cake:true,
     desc:'Chantilly rosado, babados de glacê e morangos frescos por cima.',
     sizes:[{id:'m10',label:'10 fatias',price:130,max:1},{id:'m20',label:'20 fatias',price:220,max:2}],steps:CAKE_STEPS},
    {id:'coracao',name:'Coração trufado com morangos',cat:'Presentes',cut:'coracao-morango',tint:'creme',featured:true,visible:true,configurable:false,
     desc:'Coração de chocolate recheado, granulado e morangos frescos. Presente pronto.',sizes:[{id:'cr',label:'400 g',price:69}]},
    {id:'caixa-mae',name:'Caixa de docinhos presente',cat:'Presentes',cut:'docinhos-mae',tint:'lilas',visible:true,configurable:false,
     desc:'Nove docinhos com letras de chocolate para mandar um recado.',sizes:[{id:'cx9',label:'9 unidades',price:45}]},
    {id:'bolo',name:'Bolo caseiro',cat:'Bolos caseiros',photo:'bolo-caseiro',tint:'creme',visible:true,configurable:false,
     desc:'Laranja, cenoura com chocolate, amendoim ou iogurte. Para o café da tarde.',sizes:[{id:'bc',label:'Inteiro',price:25}]}
  ];
  S.products.splice(2,0,...add.slice(0,2));S.products.push(...add.slice(2));
  P('andar').featured=true;
})();
const pimg=(p,cls='')=>p.cut?`<img class="cut ${cls}" src="${IMG}${p.cut}.webp" alt="" loading="lazy">`:p.photo?`<img class="photo ${cls}" src="${IMG}${p.photo}.webp" alt="" loading="lazy">`:`<img class="logo-ph ${cls}" src="${IMG}logo-redondo.png" alt="" loading="lazy">`;
function pthumb(p){return pimg(p)}

/* ===== bairros de Caxias do Sul (posição aproximada do centro do bairro) ===== */
const BAIRROS={"Centro":[-29.16819,-51.17994],"São Pelegrino":[-29.16894,-51.18922],"Lourdes":[-29.16682,-51.16154],"Exposição":[-29.17155,-51.17425],"Pio X":[-29.15834,-51.18793],"Rio Branco":[-29.17751,-51.19397],"Petrópolis":[-29.16669,-51.15587],"Cinquentenário":[-29.1694,-51.20621],"Panazzolo":[-29.1807,-51.17648],"Sanvitto":[-29.17747,-51.21541],"Kayser":[-29.18572,-51.19992],"Santa Catarina":[-29.15397,-51.19512],"Cidade Nova":[-29.16783,-51.23221],"Bela Vista":[-29.17637,-51.15132],"Madureira":[-29.15539,-51.17803],"Universitário":[-29.1523,-51.17917],"São Leopoldo":[-29.18189,-51.18625],"Medianeira":[-29.17144,-51.19832],"Jardim América":[-29.15558,-51.16802],"Desvio Rizzo":[-29.19336,-51.2358],"Interlagos":[-29.14878,-51.1652],"Fátima":[-29.14127,-51.17645],"Charqueadas":[-29.1835,-51.2075]};
/* endereços de exemplo com coordenada real (OpenStreetMap / Nominatim) */
const ADDR={"ruasinimbu1200":[-29.16858,-51.16664],"ruapinheiromachado455":[-29.16665,-51.16835],"avjuliodecastilhos3010":[-29.16747,-51.16362],"ruaosdezoitodoforte800":[-29.16996,-51.18698],"ruamarechalfloriano2100":[-29.17469,-51.18399],"ruagaribaldi640":[-29.17225,-51.18267],"ruaalfredochaves1880":[-29.16878,-51.17594],"avriobranco4100":[-29.18219,-51.20551],"ruaernestoalves300":[-29.1638,-51.17748],"ruatronca1500":[-29.17408,-51.18406]};
const addrKey=a=>String(a||'').split(' · ')[0].toLowerCase().replace('avenida','av').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'');
const BNAMES=Object.keys(BAIRROS).sort((a,b)=>a.localeCompare(b,'pt'));
const bairroOf=addr=>{const a=String(addr||'');return BNAMES.filter(b=>a.includes(b)).sort((x,y)=>y.length-x.length)[0]||''};
const rad=d=>d*Math.PI/180;
function kmBetween(a,b){const R=6371,dLa=rad(b[0]-a[0]),dLo=rad(b[1]-a[1]);const h=Math.sin(dLa/2)**2+Math.cos(rad(a[0]))*Math.cos(rad(b[0]))*Math.sin(dLo/2)**2;return 2*R*Math.asin(Math.sqrt(h))*1.35}
const originPt=()=>BAIRROS[S.settings.originBairro]||BAIRROS['Cidade Nova'];
const feeFor=b=>{const p=BAIRROS[b];if(!p)return 0;return Math.max(8,Math.round(6+kmBetween(originPt(),p)*1.8))};

/* mais clientes e tele-entregas para a demonstração de rotas */
(function seedRoutes(){
  const more=[[8,'Patrícia Rech','(54) 9 9871-2201','Rua Marechal Floriano, 2100 · Rio Branco'],[9,'Diego Formolo','(54) 9 9113-8845','Rua Garibaldi, 640 · Exposição'],
    [10,'Bruna Sartori','(54) 9 9402-1177','Rua Alfredo Chaves, 1880 · Centro'],[11,'Helena Boff','(54) 9 9655-3090','Avenida Rio Branco, 4100 · Charqueadas'],
    [12,'Tiago Mantovani','(54) 9 9318-6402','Rua Ernesto Alves, 300 · Centro'],[13,'Simone Poletto','(54) 9 9244-5180','Rua Tronca, 1500 · Rio Branco']];
  more.forEach(([id,name,phone,address])=>S.customers.push({id,name,phone,email:'',address,notes:''}));
  const FIX={'Rua Sinimbu, 1200':'Lourdes','Rua Pinheiro Machado, 455':'Centro','Rua Os Dezoito do Forte, 800':'São Pelegrino','Av. Júlio de Castilhos, 3010':'Lourdes'};
  const fx=x=>{const st=String(x.address||'').split(' · ')[0];if(FIX[st])x.address=st+' · '+FIX[st]};S.customers.forEach(fx);S.orders.forEach(fx);
  const mk=(id,cid,pid,sid,off,time,status,opts,theme)=>{const c=cust(cid);S.orders.push({id,customerId:cid,productId:pid,sizeId:sid,date:addDays(off),time,status,delivery:'Tele-entrega',address:c.address,opts,theme:theme||{},createdAt:addDays(-5)})};
  mk(1009,8,'morango','m20',2,'10:00','confirmado',{3:['Baunilha'],4:['Ninho com morango','Brigadeiro branco'],5:['Chantilly'],x:['Morangos frescos']},{tema:'Aniversário 30 anos'});
  mk(1010,9,'docinhos','d50',2,'11:00','confirmado',{3:['Brigadeiro','Beijinho','Ninho'],4:['Forminha simples'],x:[]});
  mk(1011,10,'wafer','w15',2,'14:00','confirmado',{3:['Chocolate'],4:['Brigadeiro'],5:['Ganache de chocolate'],x:['Laços de cetim']},{nome:'Theo',idade:'5'});
  mk(1012,11,'torta','t10',2,'16:00','pronto',{3:['Cenoura'],4:['Brigadeiro'],5:['Chantilly'],x:[]});
  mk(1013,12,'cone','c10',0,'15:00','pronto',{3:['Ao leite'],4:['Brigadeiro'],x:['Tag personalizada']});
  mk(1014,13,'torta','t20',0,'17:00','pronto',{3:['Chocolate'],4:['Prestígio','Brigadeiro'],5:['Chantilly'],x:['Topper personalizado']},{nome:'Lara',idade:'9'});
  // garante 3 por dia no limite: amplia o limite da demo
  S.settings.dailyLimit=5;
  S.orders.forEach(o=>{o.bairro=o.delivery==='Tele-entrega'?bairroOf(o.address):'';o.fee=o.bairro?feeFor(o.bairro):0});
})();

/* ===== persistência local da demonstração ===== */
const STORE='tortasdavera-demo-v2';
function saveState(){try{localStorage.setItem(STORE,JSON.stringify({d:TODAY_ISO,orders:S.orders,customers:S.customers,quotes:S.quotes,cash:S.cash,settings:S.settings,unavailable:[...S.unavailable],vis:S.products.map(p=>[p.id,p.visible])}))}catch(e){}}
(function loadState(){try{const j=JSON.parse(localStorage.getItem(STORE)||'null');if(!j||!j.orders)return;
  // só reaproveita se foi salvo há menos de 20 dias (as datas de exemplo são relativas a hoje)
  if((TODAY-parse(j.d))/864e5>20)return;
  Object.assign(S,{orders:j.orders,customers:j.customers,quotes:j.quotes,cash:j.cash});Object.assign(S.settings,j.settings);S.unavailable=new Set(j.unavailable);
  (j.vis||[]).forEach(([id,v])=>{const p=P(id);if(p)p.visible=v});}catch(e){}})();

/* ===== cartões do cardápio ===== */
function pcard(p){
  const action=p.configurable
    ?`<button class="btn btn-primary btn-sm" data-order="${p.id}" aria-label="Pedir ${esc(p.name)}">Pedir este</button>`
    :`<a class="btn btn-ghost btn-sm" target="_blank" rel="noopener" href="${waVera('Olá, Vera! Quero saber sobre: '+p.name)}">${ic('chat')} Perguntar${NEWTAB}</a>`;
  return `<article class="pc" role="listitem"><div class="ph tint-${p.tint}">${p.seasonal?`<span class="tag">Época · ${esc(p.seasonal)}</span>`:''}${pimg(p)}</div>
    <div class="body"><h3>${esc(p.name)}</h3><p class="muted small">${esc(p.desc)}</p></div>
    <div class="foot"><span class="price tnum"><small>${p.consult?'valor':'a partir de'}</small><b>${priceText(p)}</b></span>${action}</div></article>`;
}
const waVera=t=>`https://wa.me/55${digits(S.settings.whatsapp)}?text=${encodeURIComponent(t)}`;
function renderCatalog(){
  const vis=S.products.filter(p=>p.visible);
  const cats=['Todos',...new Set(vis.map(p=>p.cat))];
  if(!cats.includes(catFilter))catFilter='Todos';
  $('#cat-filtros').innerHTML=cats.map(c=>`<button class="chip" data-cat="${esc(c)}" aria-pressed="${c===catFilter}">${esc(c)}</button>`).join('');
  $('#cat-grid').innerHTML=vis.filter(p=>catFilter==='Todos'||p.cat===catFilter).map(pcard).join('');
  const t=P('morango');if(t)$('#hero-price').textContent=`a partir de ${priceText(t)}`;renderMenu();
  buildRing();
}
function renderInfo(){
  const s=S.settings;
  $('#facts').innerHTML=`<li><b>139</b><span>criações no Instagram</span></li><li><b>${s.minAdvance} dias</b><span>de antecedência</span></li><li><b>Tele</b><span>entrega em Caxias</span></li>`;
  $('#info-pedir').innerHTML=`
    <div><span class="ic">${ic('pin')}</span><b>Cidade Nova · Caxias do Sul</b><span class="muted small">Endereço de retirada combinado pelo WhatsApp.</span></div>
    <div><span class="ic">${ic('truck')}</span><b>Retirada ou tele-entrega</b><span class="muted small">Taxa calculada pelo bairro, já aparece no pedido.</span></div>
    <div><span class="ic">${ic('wallet')}</span><b>50% no pedido</b><span class="muted small">Pix ou cartão (Elo, Visa, Mastercard). O restante na entrega.</span></div>
    <div><span class="ic">${ic('clock')}</span><b>${s.minAdvance} dias de antecedência</b><span class="muted small">Tortas de andar: 7 dias. Datas lotadas não aparecem no calendário.</span></div>
    <div><span class="ic">${ic('chat')}</span><b class="tnum">${esc(s.whatsapp)}</b><span class="muted small">@${esc(s.instagram)}</span></div>`;
  $('#faq-antec').textContent=`Pelo menos ${s.minAdvance} dias. Tortas de andar pedem 7 dias. As datas já lotadas não aparecem no calendário do pedido.`;
  $('#foot-cols').innerHTML=`<a href="${waVera('Olá, Vera!')}" target="_blank" rel="noopener">${ic('chat')}<span class="tnum">${esc(s.whatsapp)}</span>${NEWTAB}</a><a href="https://instagram.com/${esc(s.instagram)}" target="_blank" rel="noopener">${ic('camera')}@${esc(s.instagram)}${NEWTAB}</a><span>${ic('pin')}Cidade Nova, Caxias do Sul</span>`;
  const fw=$('#foot-wa');if(fw){fw.href=waVera('Olá, Vera! Quero fazer uma encomenda.');fw.insertAdjacentHTML('afterbegin',ic('chat'))}
  const fab=$('#fab');fab.href=waVera('Olá, Vera! Vim pelo site.');fab.innerHTML=`${ic('chat')}WhatsApp`;
}

/* ===== vitrine giratória 3D (vitrine de confeitaria com pedestal) ===== */
const ring={a:0,target:0,items:[],R:300,raf:0,idle:0,drag:null,hover:false,next:0};
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const AUTO_MS=4800;
function buildRing(){
  const el=$('#ring');if(!el)return;
  const base=S.products.filter(p=>p.visible&&p.cut&&(p.cake||p.id==='coracao'||p.id==='ovo-colher'));
  const extra=[['torta-lacos-vermelhos','Torta de laços vermelhos','Chantilly branco com laços de cetim vermelho e base dourada.'],['torta-parabens','Torta Parabéns rosa','Rosetas de chantilly rosa, pérolas e topper de Parabéns.'],['torta-rosetas-vermelhas','Torta de rosetas vermelhas','Borda de rosetas vermelhas e confeitos prateados.'],['torta-dia-das-maes','Torta Dia das Mães','Papel de arroz floral e rosas de chantilly.']];
  ring.items=[...base,...extra.map(([c,n,d])=>({id:'torta',name:n,cut:c,desc:d,cake:true,perKg:true,sizes:P('torta').sizes,configurable:true,style:true}))];
  const n=ring.items.length;
  el.innerHTML=ring.items.map((p,i)=>`<div class="it" style="transform:rotateY(${i*360/n}deg) translateZ(var(--rz))"><img src="${IMG}${p.cut}.webp" alt="" draggable="false"><button data-ringi="${i}" aria-label="${esc(p.name)}" tabindex="-1"></button></div>`).join('');
  $('#v3d-thumbs').innerHTML=ring.items.map((p,i)=>`<button data-thumb="${i}" aria-label="${esc(p.name)}" aria-pressed="false"><img src="${IMG}${p.cut}.webp" alt="" loading="lazy"></button>`).join('');
  const sw=$('#vswipe');if(sw)sw.innerHTML=ring.items.map(p=>`<article class="vs" role="listitem"><div class="vs-ph"><img src="${IMG}${p.cut}.webp" alt="" loading="lazy"><span class="vs-stand" aria-hidden="true"></span></div><div class="vs-b"><h3>${esc(p.name)}</h3><p class="vs-p"><small>${p.perKg?'a partir de':'valor'}</small> <b>${esc(priceText(p))}</b></p>${p.configurable?`<button class="btn btn-primary btn-sm" data-order="${p.id}">Montar esta</button>`:`<a class="btn btn-ghost btn-sm" target="_blank" rel="noopener" href="${waVera('Olá, Vera! Quero saber sobre: '+p.name)}">Perguntar${NEWTAB}</a>`}</div></article>`).join('');
  sizeRing();ringInfo(true);if(!ring.raf)ring.raf=requestAnimationFrame(tickRing);
}
function sizeRing(){const wr=$('#ring-wrap');const w=wr.clientWidth;if(!w)return;const hh=wr.clientHeight||360;const cw=Math.max(110,Math.min(240,w*.34,hh*.48));const n=ring.items.length||8;
  ring.R=Math.max(cw*1.1,(cw*.7)/Math.tan(Math.PI/n));const r=$('#ring');r.style.setProperty('--rz',ring.R+'px');r.style.setProperty('--cw',cw+'px');$('#case').style.setProperty('--cw',cw+'px')}
const front=()=>{const n=ring.items.length;return((Math.round(-ring.target/(360/n))%n)+n)%n};
function ringInfo(first){const i=front();const p=ring.items[i];if(!p)return;
  const box=$('#v3d-info');
  const tags=[p.perKg?'Vendida por kg':'',p.cake?'Tema e nome do seu jeito':'',p.id==='andar'?'Casamentos e 15 anos':'',p.style?'Estilo da Torta decorada':''].filter(Boolean);
  box.innerHTML=`<p class="eyebrow">Na vitrine · ${i+1} de ${ring.items.length}</p><h3>${esc(p.name)}</h3><p class="vdesc">${esc(p.desc||'')}</p>
    <ul class="vtags">${tags.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>
    <div class="vprice"><small>${p.perKg?'a partir de':'valor'}</small><b>${esc(priceText(p))}</b>${p.perKg?`<span>tradicional · especiais R$ ${TIERS.esp.kg} · premium R$ ${TIERS.prem.kg}</span>`:''}</div>
    <div class="actions">${p.configurable?`<button class="btn btn-primary" data-order="${p.id}">Montar esta torta</button>`:''}<a class="btn btn-ghost" target="_blank" rel="noopener" href="${waVera('Olá, Vera! Vi no site e quero saber sobre: '+p.name)}">${ic('chat')}Perguntar${NEWTAB}</a></div>`;
  if(!first&&!RM&&box.animate)box.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:380,easing:'cubic-bezier(.2,.8,.2,1)'});
  document.querySelectorAll('#v3d-thumbs button').forEach((b,k)=>b.setAttribute('aria-pressed',k===i));
  const bar=$('#v3d-bar');if(bar){bar.classList.remove('run');void bar.offsetWidth;if(!RM)bar.classList.add('run')}
  ring.next=performance.now()+AUTO_MS;
}
function tickRing(now){
  const n=ring.items.length||1;
  if(!ring.drag&&!ring.hover&&!RM&&now>ring.next&&!$('#site').hidden){const v=$('#vitrine3d').getBoundingClientRect();if(v.top<innerHeight&&v.bottom>0)ringGo(1,true);else ring.next=now+AUTO_MS}
  ring.a+=(ring.target-ring.a)*(RM?1:.08);
  const el=$('#ring');if(el&&!$('#site').hidden){el.style.transform=`translateZ(${-ring.R}px) rotateY(${ring.a}deg)`;
    [...el.children].forEach((it,i)=>{const ang=rad(i*360/n+ring.a);const c=Math.cos(ang);it.style.filter=`brightness(${.55+.45*(c+1)/2}) saturate(${.65+.35*(c+1)/2})`;it.style.opacity=Math.max(0,Math.min(1,(c+.5)/.7));it.classList.toggle('front',c>.97)});}
  const f=front();if(f!==ring.lastF){ring.lastF=f;ringInfo()}
  ring.raf=requestAnimationFrame(tickRing);
}
function ringGo(d,auto){const n=ring.items.length;const step=360/n;ring.target=Math.round(ring.target/step)*step-d*step;if(!auto)ring.idle=performance.now()}
function ringTo(i){const n=ring.items.length;let d=i-front();if(d>n/2)d-=n;if(d<-n/2)d+=n;if(d)ringGo(d)}
(function ringEvents(){
  const w=$('#ring-wrap');if(!w)return;
  const cs=$('#case');cs.addEventListener('pointerenter',()=>ring.hover=true);cs.addEventListener('pointerleave',()=>{ring.hover=false;ring.next=performance.now()+AUTO_MS});
  w.addEventListener('pointerdown',e=>{ring.drag={x:e.clientX,t:ring.target,moved:0};w.setPointerCapture(e.pointerId)});
  w.addEventListener('pointermove',e=>{if(!ring.drag)return;const dx=e.clientX-ring.drag.x;ring.drag.moved=Math.abs(dx);ring.target=ring.drag.t+dx*.35});
  const end=e=>{if(!ring.drag)return;const moved=ring.drag.moved;ring.drag=null;const n=ring.items.length,step=360/n;ring.target=Math.round(ring.target/step)*step;ring.next=performance.now()+AUTO_MS;
    if(moved<6){const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-ringi]');if(b)ringTo(+b.dataset.ringi)}};
  w.addEventListener('pointerup',end);w.addEventListener('pointercancel',()=>{ring.drag=null});
  w.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){ringGo(-1);e.preventDefault()}if(e.key==='ArrowRight'){ringGo(1);e.preventDefault()}});
  w.tabIndex=0;
  document.querySelectorAll('[data-v3d]').forEach(b=>{b.innerHTML=ic(+b.dataset.v3d<0?'left':'right');b.addEventListener('click',()=>ringGo(+b.dataset.v3d))});
  $('#v3d-thumbs').addEventListener('click',e=>{const b=e.target.closest('[data-thumb]');if(b)ringTo(+b.dataset.thumb)});
  addEventListener('resize',()=>{sizeRing()});try{new ResizeObserver(()=>sizeRing()).observe(w)}catch(e){}
})();
/* ===== galeria com ampliação ===== */
const GAL=[['021','Torta com rosas e borboletas'],['104','Torta cercada de wafer com confeitos'],['003','Torta de casamento de dois andares'],['076','Torta de morango com babados'],['026','Ovo de colher de coco'],['124','Torta de flores lilás'],['039','Torta de borboletas douradas'],['121','Coração trufado com morangos'],['014','Torta rosa com o quadro da Tortas da Vera'],['048','Torta de rosas vermelhas'],['015','Docinhos de festa'],['097','Torta dourada de 18 anos'],['018','Torta de wafer branco'],['125','Torta de rosas em tons de vinho'],['081','Ovo de colher com biscoitos'],['005','Torta branca com laços'],['136','Torta vinho com rosas'],['059','Caixa de docinhos'],['117','Torta floral de aniversário'],['033','Torta de nozes com cereja'],['108','Torta azul com pérolas'],['135','Torta de rosetas coloridas'],['054','Torta rosa com prata'],['128','Cone trufado']];
const GDIM={"021": [1000, 985], "104": [1000, 977], "003": [1000, 1000], "076": [1000, 886], "026": [562, 1000], "124": [1000, 1000], "039": [800, 1000], "121": [1000, 770], "014": [750, 1000], "048": [1000, 1000], "015": [1000, 829], "097": [800, 1000], "018": [936, 1000], "125": [1000, 1000], "081": [800, 1000], "005": [1000, 1000], "136": [1000, 996], "059": [1000, 923], "117": [949, 1000], "033": [1000, 903], "108": [999, 999], "135": [1000, 1000], "054": [1000, 983], "128": [1000, 1000]};
function renderGal(){const g=$('#gal');if(!g)return;const mb=$('#gal-more');if(mb&&!mb.dataset.on){mb.dataset.on=1;mb.addEventListener('click',()=>{g.classList.add('all');mb.parentElement.remove()})}g.innerHTML=GAL.map(([k,a],i)=>`<button data-gal="${i}" aria-label="Ampliar: ${esc(a)}"><img src="${IMG}g/${k}.webp" alt="${esc(a)}" loading="lazy" decoding="async" width="${GDIM[k][0]}" height="${GDIM[k][1]}"></button>`).join('')}
let lbI=0;
function openLb(i){lbI=(i+GAL.length)%GAL.length;const[k,a]=GAL[lbI];
  $('#modal-root').innerHTML=`<div class="lb" role="dialog" aria-modal="true" aria-label="${esc(a)}" data-lbbg="1"><img src="${IMG}g/${k}.webp" alt="${esc(a)}"><button class="iconbtn x" data-lb="x" aria-label="Fechar">${ic('x')}</button><button class="iconbtn pv" data-lb="-1" aria-label="Anterior">${ic('left')}</button><button class="iconbtn nx" data-lb="1" aria-label="Próxima">${ic('right')}</button></div>`;
  $('.lb [data-lb="x"]').focus()}
document.addEventListener('click',e=>{const g=e.target.closest('[data-gal]');if(g){openLb(+g.dataset.gal);return}
  const l=e.target.closest('[data-lb]');if(l){if(l.dataset.lb==='x'){$('#modal-root').innerHTML='';$(`[data-gal="${lbI}"]`)?.focus()}else openLb(lbI+ +l.dataset.lb);return}
  if(e.target.dataset&&e.target.dataset.lbbg){$('#modal-root').innerHTML=''}});
document.addEventListener('keydown',e=>{if(!$('.lb'))return;if(e.key==='ArrowRight')openLb(lbI+1);if(e.key==='ArrowLeft')openLb(lbI-1)});
renderGal();
/* esconde o botão flutuante enquanto o configurador está na tela (não cobre o "Continuar") */
try{new IntersectionObserver(es=>{es.forEach(e=>$('#fab').classList.toggle('off',e.isIntersecting))},{threshold:.15}).observe($('#monte'))}catch(e){}
