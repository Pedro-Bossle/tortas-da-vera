
/* ================= PAINEL v3: rápido no celular, amplo no PC/iPad ================= */
ICONS.plus2='<path d="M12 5v14M5 12h14"/>';ICONS.board='<rect x="3" y="4" width="5" height="16" rx="1.5"/><rect x="10" y="4" width="5" height="10" rx="1.5"/><rect x="17" y="4" width="4" height="13" rx="1.5"/>';
ORDER_FILTERS.unshift(['hoje','Hoje',o=>o.date===TODAY_ISO&&o.status!=='cancelado'],['amanha','Amanhã',o=>o.date===addDays(1)&&o.status!=='cancelado'],['semana','7 dias',o=>o.date>=TODAY_ISO&&o.date<=addDays(7)&&!['cancelado','entregue'].includes(o.status)]);
adm.pview=null;adm.fab=false;
const isWide=()=>innerWidth>=1100;
const openOrders=()=>S.orders.filter(o=>!['cancelado','entregue'].includes(o.status));
function urgency(o){const d=Math.round((parse(o.date)-TODAY)/864e5);const w={novo:0,orcamento:1,sinal:1,confirmado:2,pronto:0}[o.status]??3;return d*10+w}
function quickCard(o){const c=cust(o.customerId);const rel=cap(relDay(o.date)||dShort(o.date));const act=nextAction(o);
  return `<article class="qcard ${o.date===TODAY_ISO?'today':''}"><div class="qc-top"><span class="qc-when"><b>${esc(rel)}</b> ${hr(o.time)}</span>${pill(o.status)}</div>
  <h3>${esc(c.name)}</h3><p class="qc-what">${esc(orderTitle(o))}${o.delivery==='Tele-entrega'?` · ${ic('truck')}${esc(o.bairro||'tele')}`:` · ${ic('bag')}retirada`}</p>
  <div class="qc-act">${act||''}<a class="iconbtn wa" href="${waLink(c.phone)}" target="_blank" rel="noopener" aria-label="WhatsApp de ${esc(c.name)}">${ic('chat')}</a></div></article>`}
VIEWS.inicio=function(){
  const ms=monthSums(CUR_M);const open=openOrders().sort((a,b)=>urgency(a)-urgency(b));
  const fila=open.filter(o=>o.date<=addDays(3)||o.status==='novo').slice(0,8);
  const hoje=S.orders.filter(o=>o.date===TODAY_ISO&&o.status!=='cancelado').sort((a,b)=>a.time.localeCompare(b.time));
  const tele=hoje.filter(o=>o.delivery==='Tele-entrega'&&o.status!=='entregue');
  const novos=S.orders.filter(o=>o.status==='novo').length;
  const semana=Array.from({length:7},(_,i)=>{const d=addDays(i);const n=S.orders.filter(o=>o.date===d&&o.status!=='cancelado').length;return{d,n}});
  const mx=Math.max(1,...semana.map(x=>x.n));
  return `<div class="adm-top"><div><p class="eyebrow">${cap(dLong(TODAY_ISO))}</p><h1>Olá, Vera</h1></div><div class="actions hide-m"><button class="btn btn-ghost btn-sm" data-a="tab" data-k="orcamentos">${ic('file')}Novo orçamento</button><button class="btn btn-primary btn-sm" data-a="tab" data-k="pedidos">${ic('list')}Ver pedidos</button></div></div>
  <div class="kpis kscroll"><div class="kpi hl"><span>Saldo do mês</span><b>${brl(ms.inc-ms.exp)}</b><small>entrou ${brl(ms.inc)}</small></div>
    <div class="kpi"><span>A receber</span><b>${brl(toReceive())}</b><small>sinais e saldos</small></div>
    <button class="kpi kbtn" data-a="pf2" data-k="novo"><span>Novos</span><b>${novos}</b><small>esperando orçamento</small></button>
    <button class="kpi kbtn" data-a="pf2" data-k="hoje"><span>Hoje</span><b>${hoje.length}</b><small>${tele.length} tele-entrega${tele.length===1?'':'s'}</small></button></div>
  <div class="dash">
    <section class="panel fila" aria-labelledby="fila-h"><div class="panel-head"><h2 id="fila-h">Fazer agora</h2><span class="small muted">o botão rosa faz o próximo passo</span></div>
      <div class="qgrid">${fila.map(quickCard).join('')||'<p class="empty">Tudo em dia por aqui.</p>'}</div></section>
    <aside class="dash-side">
      <section class="panel" aria-labelledby="hj-h"><div class="panel-head"><h2 id="hj-h">Hoje</h2>${tele.length?`<button class="btn btn-primary btn-sm" data-a="tab" data-k="rotas">${ic('route')}Rota (${tele.length})</button>`:''}</div>
        <ol class="tline">${hoje.map(o=>`<li class="${o.status==='entregue'?'done':''}"><span class="t">${hr(o.time)}</span><div><b>${esc(cust(o.customerId).name)}</b><small>${esc(orderTitle(o))} · ${o.delivery==='Tele-entrega'?'tele':'retira'}</small></div></li>`).join('')||'<li class="none">Nenhuma entrega hoje.</li>'}</ol></section>
      <section class="panel" aria-labelledby="sm-h"><div class="panel-head"><h2 id="sm-h">Próximos 7 dias</h2><button class="btn btn-text btn-sm" data-a="tab" data-k="agenda">Agenda ${ic('right')}</button></div>
        <div class="week">${semana.map(x=>`<button data-a="calgo" data-k="${x.d}" aria-label="${dLong(x.d)}: ${x.n} encomendas"><i style="height:${Math.max(6,x.n/mx*64)}px" class="${x.n>=S.settings.dailyLimit?'full':''}"></i><b>${x.n}</b><small>${WD[parse(x.d).getDay()].slice(0,3)}</small></button>`).join('')}</div></section>
    </aside>
  </div>`;
};
const _pedidos=VIEWS.pedidos;
VIEWS.pedidos=function(){
  const board=(adm.pview||(isWide()?'board':'list'))==='board';
  const f=ORDER_FILTERS.find(x=>x[0]===adm.pf)||ORDER_FILTERS[3];
  const tog=`<div class="seg2 hide-m" role="group" aria-label="Visualização"><button data-a="pview" data-k="board" aria-pressed="${board}">${ic('board')}Quadro</button><button data-a="pview" data-k="list" aria-pressed="${!board}">${ic('list')}Lista</button></div>`;
  if(!board)return _pedidos().replace('</p></div></div>',`</p></div>${tog}</div>`);
  const cols=[['novo','Novos',o=>o.status==='novo'],['sinal','Orçamento e sinal',o=>['orcamento','sinal'].includes(o.status)],['confirmado','Confirmados',o=>o.status==='confirmado'],['pronto','Prontos',o=>o.status==='pronto'],['entregue','Entregues (7 dias)',o=>o.status==='entregue'&&o.date>=addDays(-7)]];
  const q=adm.q.trim().toLowerCase();const match=o=>!q||String(o.id).includes(q)||cust(o.customerId).name.toLowerCase().includes(q);
  return `<div class="adm-top"><div><h1>Pedidos</h1><p class="muted small">Cada coluna é uma etapa. O botão do cartão leva o pedido para a próxima.</p></div>${tog}</div>
  <div class="field searchbox"><label for="o-q" class="sr-only">Buscar pedido</label>${ic('search')}<input id="o-q" data-f="oq2" type="search" value="${esc(adm.q)}" placeholder="Buscar por cliente ou nº do pedido"></div>
  <div class="board">${cols.map(([k,l,fn])=>{const list=S.orders.filter(fn).filter(match).sort((a,b)=>a.date.localeCompare(b.date)||a.time.localeCompare(b.time));
    return `<section class="bcol" aria-label="${l}"><header>${pill(k)}<span class="n">${list.length}</span></header><div class="bcards">${list.map(quickCard).join('')||'<p class="bempty">vazio</p>'}</div></section>`}).join('')}</div>`;
};
// ações extras + atalho flutuante no celular
admEl.addEventListener('click',e=>{const t=e.target.closest('[data-a]');if(!t)return;const a=t.dataset.a,k=t.dataset.k;
  if(a==='pf2'){adm.tab='pedidos';adm.pf=k;adm.pview='list';renderAdmin();scrollTo({top:0});return}
  if(a==='pview'){adm.pview=k;renderAdmin();return}
  if(a==='calgo'){adm.tab='agenda';adm.calDay=k;const d=parse(k);adm.calM=new Date(d.getFullYear(),d.getMonth(),1);renderAdmin();scrollTo({top:0});return}
  if(a==='fab'){adm.fab=!adm.fab;renderAdmin();return}
  if(a==='fabgo'){adm.fab=false;adm.tab=k;if(k==='orcamentos')adm.draft=null;renderAdmin();scrollTo({top:0});if(k==='caixa')setTimeout(()=>$('#e-val')?.focus(),50);return}
},true);
admEl.addEventListener('input',e=>{if(e.target.dataset.f==='oq2'){adm.q=e.target.value;const pos=e.target.selectionStart;renderAdmin();const i=$('#o-q');i.focus();i.setSelectionRange(pos,pos)}});
const _renderAdmin=renderAdmin;
renderAdmin=function(){_renderAdmin();if(!adm.logged)return;const root=$('#admin .adm');if(!root)return;
  root.insertAdjacentHTML('beforeend',`<button class="afab" data-a="fab" aria-expanded="${adm.fab}" aria-label="Atalhos">${ic(adm.fab?'x':'plus')}</button>${adm.fab?`<div class="fabmenu" role="menu"><button data-a="fabgo" data-k="orcamentos">${ic('file')}Novo orçamento</button><button data-a="fabgo" data-k="caixa">${ic('wallet')}Lançar despesa</button><button data-a="fabgo" data-k="rotas">${ic('route')}Rota do dia</button><button data-a="fabgo" data-k="clientes">${ic('users')}Buscar cliente</button></div>`:''}`);
  document.querySelectorAll('.side button[data-k]').forEach(b=>b.title=b.textContent.trim());
  if(adm.tab==='rotas')initRouteMap();
};
addEventListener('resize',()=>{if(!$('#admin').hidden&&adm.tab==='pedidos'&&!adm.pview){clearTimeout(window._rz);window._rz=setTimeout(renderAdmin,200)}});
/* próximo passo: só pede orçamento quando ainda faz sentido */
function nextAction(o){
  const q=quoteOf(o);if(o.status==='cancelado')return'';
  const st=(k,l)=>`<button class="btn btn-primary btn-sm" data-a="setst" data-id="${o.id}" data-k="${k}">${ic('check')}${l}</button>`;
  if(!q){if(['novo','orcamento'].includes(o.status))return `<button class="btn btn-primary btn-sm" data-a="gerar" data-id="${o.id}">${ic('file')}Gerar orçamento</button>`;
    if(o.status==='sinal')return st('confirmado','Sinal recebido');if(o.status==='confirmado')return st('pronto','Marcar como pronto');if(o.status==='pronto')return st('entregue',o.delivery==='Tele-entrega'?'Entregue':'Retirado');return''}
  const t=qTotals(q);
  if(!q.depositPaid&&['novo','orcamento','sinal'].includes(o.status))return `<button class="btn btn-primary btn-sm" data-a="pay" data-id="${q.id}" data-part="dep">${ic('check')}Sinal pago · ${brl(t.dep)}</button>`;
  if(o.status==='confirmado')return st('pronto','Marcar como pronto');
  if(!q.balancePaid&&['pronto','entregue'].includes(o.status))return `<button class="btn btn-primary btn-sm" data-a="pay" data-id="${q.id}" data-part="bal">${ic('check')}Saldo recebido · ${brl(t.bal)}</button>`;
  if(o.status==='pronto')return st('entregue',o.delivery==='Tele-entrega'?'Entregue':'Retirado');
  return '';
}
