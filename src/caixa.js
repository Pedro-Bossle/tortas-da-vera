
/* ================= CAIXA v2: lançar em 3 toques no celular ================= */
adm.cx={open:false,type:'expense',val:'',cat:'Ingredientes',met:'Pix',desc:'',date:TODAY_ISO};adm.cxM=CUR_M;
const INC_CATS=['Encomendas','Sinal','Saldo','Outros'];
const mLabel=mk=>{const[y,m]=mk.split('-').map(Number);return cap(MES[m-1])+(y!==TODAY.getFullYear()?' '+y:'')};
const shiftM=(mk,d)=>{const[y,m]=mk.split('-').map(Number);const x=new Date(y,m-1+d,1);return iso(x).slice(0,7)};
function cxSheet(){const c=adm.cx;const cats=c.type==='income'?INC_CATS:EXP_CATS;
  return `<div class="sheet-bg cx-bg" data-cx="close"><form class="sheet cxs" role="dialog" aria-modal="true" aria-labelledby="cxs-h" onsubmit="return false">
    <span class="grab" aria-hidden="true"></span><h2 id="cxs-h" class="sr-only">Novo lançamento</h2>
    <div class="seg2 cx-type" role="group" aria-label="Tipo"><button type="button" data-cx="type" data-k="income" aria-pressed="${c.type==='income'}">${ic('plus')}Entrada</button><button type="button" data-cx="type" data-k="expense" aria-pressed="${c.type==='expense'}">Saída</button></div>
    <label class="cx-val ${c.type}"><span>R$</span><input id="cx-val" data-cxf="val" inputmode="decimal" autocomplete="off" placeholder="0,00" value="${esc(c.val)}" aria-label="Valor em reais"></label>
    <p class="sub">Categoria</p><div class="chips wrap" role="group" aria-label="Categoria">${cats.map(k=>`<button type="button" class="chip" data-cx="cat" data-k="${k}" aria-pressed="${c.cat===k}">${k}</button>`).join('')}</div>
    <p class="sub">Forma</p><div class="chips wrap" role="group" aria-label="Forma de pagamento">${METHODS.map(k=>`<button type="button" class="chip" data-cx="met" data-k="${k}" aria-pressed="${c.met===k}">${k}</button>`).join('')}</div>
    <div class="cx-row"><div class="field"><label for="cx-desc">Descrição <span class="muted">(opcional)</span></label><input id="cx-desc" data-cxf="desc" value="${esc(c.desc)}" placeholder="${c.type==='income'?'Ex.: torta da Ana':'Ex.: chocolate 2 kg'}"></div>
      <div class="field"><label for="cx-date">Data</label><input id="cx-date" type="date" data-cxf="date" value="${c.date}"></div></div>
    <button type="button" class="btn btn-primary cx-save" data-cx="save">${ic('check')}Salvar ${c.type==='income'?'entrada':'saída'}</button>
  </form></div>`}
VIEWS.caixa=function(){
  const mk=adm.cxM;const ms=monthSums(mk);const list=S.cash.filter(c=>monthKey(c.date)===mk).sort((a,b)=>b.date.localeCompare(a.date)||b.id-a.id);
  const Y=+mk.slice(0,4),M=+mk.slice(5)-1;const months=[5,4,3,2,1,0].map(k=>{const d=new Date(Y,M-k,1);return{label:MES[d.getMonth()].slice(0,3),...monthSums(iso(d).slice(0,7))}});
  const pend=[];S.quotes.forEach(q=>{const o=S.orders.find(x=>x.id===q.orderId);if(o&&o.status==='cancelado')return;const t=qTotals(q);const c=cust(q.customerId);
    if(!q.depositPaid)pend.push({q,part:'dep',v:t.dep,c,o});if(!q.balancePaid)pend.push({q,part:'bal',v:t.bal,c,o})});
  pend.sort((a,b)=>(a.o?a.o.date:'9').localeCompare(b.o?b.o.date:'9'));
  const groups={};list.forEach(c=>(groups[c.date]=groups[c.date]||[]).push(c));
  const inc=list.filter(c=>c.type==='income'),exp=list.filter(c=>c.type==='expense');
  const byC=EXP_CATS.map(k=>[k,exp.filter(x=>x.category===k).reduce((a,x)=>a+x.amount,0)]).filter(x=>x[1]>0);
  const byM=METHODS.map(m=>[m,inc.filter(c=>c.method===m).reduce((a,c)=>a+c.amount,0)]).filter(x=>x[1]>0);
  const bars=(arr,cls)=>{const mx=Math.max(1,...arr.map(a=>a[1]));return arr.map(([k,v])=>`<div class="cxbar"><span>${k}</span><i><b class="${cls}" style="width:${v/mx*100}%"></b></i><em class="tnum">${brl(v)}</em></div>`).join('')||'<p class="small muted">Nada neste mês.</p>'};
  const pct=ms.inc?Math.min(100,ms.exp/ms.inc*100):0;
  return `<div class="adm-top"><div><h1>Caixa</h1><p class="muted small">Sinais e saldos marcados como pagos entram sozinhos.</p></div><div class="actions hide-m"><button class="btn btn-ghost btn-sm" data-a="cxpdf">${ic('download')}Relatório em PDF</button></div></div>
  <div class="cxwrap">
  <div class="cx-main">
    <section class="cx-hero"><div class="cx-month"><button class="iconbtn" data-cx="m" data-k="-1" aria-label="Mês anterior">${ic('left')}</button><b>${mLabel(mk)}</b><button class="iconbtn" data-cx="m" data-k="1" aria-label="Próximo mês" ${mk>=CUR_M?'disabled':''}>${ic('right')}</button></div>
      <p class="cx-lbl">Saldo do mês</p><p class="cx-big tnum ${ms.inc-ms.exp<0?'neg':''}">${brl(ms.inc-ms.exp)}</p>
      <div class="cx-io"><div><small>Entrou</small><b class="tnum">${brl(ms.inc)}</b></div><div><small>Saiu</small><b class="tnum">${brl(ms.exp)}</b></div></div>
      <div class="cx-meter" aria-hidden="true"><i style="width:${pct}%"></i></div><p class="cx-note">${ms.inc?`As saídas foram ${Math.round(pct)}% do que entrou`:'Ainda sem entradas neste mês'}</p></section>
    <div class="cx-quick"><button class="cxq inc" data-cx="new" data-k="income">${ic('plus')}<span><b>Entrada</b><small>recebi um valor</small></span></button><button class="cxq exp" data-cx="new" data-k="expense"><span class="minus" aria-hidden="true">−</span><span><b>Saída</b><small>paguei uma conta</small></span></button></div>
    <section class="panel" aria-labelledby="lc-h"><div class="panel-head"><h2 id="lc-h">Lançamentos</h2><span class="small muted">${list.length} em ${mLabel(mk).toLowerCase()}</span></div>
      ${Object.keys(groups).map(d=>`<div class="cxday"><p class="cxd">${cap(relDay(d)||dLong(d))}</p>${groups[d].map(c=>`<div class="cxl"><span class="cxi ${c.type}" aria-hidden="true">${c.type==='income'?'+':'−'}</span><div class="cxt"><b>${esc(c.desc)}</b><small>${esc(c.category)} · ${esc(c.method)}</small></div><span class="cxv tnum ${c.type}">${c.type==='income'?'+':'−'} ${brl(c.amount)}</span><button class="cxdel" data-cx="del" data-id="${c.id}" aria-label="Apagar ${esc(c.desc)}">${ic('x')}</button></div>`).join('')}</div>`).join('')||'<p class="empty">Nenhum lançamento neste mês. Use Entrada ou Saída acima.</p>'}
    </section>
  </div>
  <aside class="cx-side">
    <section class="panel" aria-labelledby="ar-h"><div class="panel-head"><h2 id="ar-h">A receber</h2><b class="tnum">${brl(toReceive())}</b></div>
      ${pend.slice(0,6).map(p=>`<div class="cxl pend"><div class="cxt"><b>${esc(p.c.name)}</b><small>${p.part==='dep'?'Sinal':'Saldo'}${p.o?` · entrega ${dShort(p.o.date)}`:''}</small></div><button class="btn btn-primary btn-sm" data-a="pay" data-id="${p.q.id}" data-part="${p.part}">${ic('check')}${brl(p.v)}</button></div>`).join('')||'<p class="small muted">Nada pendente.</p>'}
      ${pend.length>6?`<button class="btn btn-text btn-sm" data-a="tab" data-k="orcamentos">Ver todos (${pend.length}) ${ic('right')}</button>`:''}</section>
    <section class="panel" aria-labelledby="gr-h"><h2 id="gr-h">Últimos 6 meses</h2><div class="chart">${chartSVG(months)}</div><div class="legend-row"><span><i class="sw" style="background:var(--menta-700)"></i>Entradas</span><span><i class="sw" style="background:var(--rosa)"></i>Saídas</span></div></section>
    <section class="panel" aria-labelledby="dt-h"><h2 id="dt-h">Para onde foi</h2><p class="sub" style="margin:0">Despesas por categoria</p>${bars(byC,'e')}<p class="sub" style="margin:8px 0 0">Recebido por forma</p>${bars(byM,'i')}</section>
    <button class="btn btn-ghost btn-sm" data-a="cxpdf">${ic('download')}Baixar relatório do mês em PDF</button>
  </aside></div>${adm.cx.open?cxSheet():''}`;
};
admEl.addEventListener('click',e=>{const t=e.target.closest('[data-cx]');if(!t)return;const a=t.dataset.cx,k=t.dataset.k,c=adm.cx;
  if(a==='close'&&e.target!==t)return;
  if(a==='m'){adm.cxM=shiftM(adm.cxM,+k);renderAdmin();return}
  if(a==='new'){Object.assign(c,{open:true,type:k,val:'',desc:'',date:TODAY_ISO,cat:k==='income'?'Encomendas':'Ingredientes'});renderAdmin();setTimeout(()=>$('#cx-val')?.focus(),60);return}
  if(a==='close'){c.open=false;renderAdmin();return}
  if(a==='type'){c.type=k;c.cat=k==='income'?'Encomendas':'Ingredientes';renderAdmin();$('#cx-val')?.focus();return}
  if(a==='cat'||a==='met'){c[a]=k;document.querySelectorAll(`[data-cx="${a}"]`).forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===k));return}
  if(a==='save'){const v=num(c.val);if(!(v>0)){toast('Digite o valor');const i=$('#cx-val');i.setAttribute('aria-invalid','true');i.focus();return}
    const en={id:Date.now(),type:c.type,amount:r2(v),category:c.cat,desc:c.desc.trim()||c.cat,method:c.met,date:c.date||TODAY_ISO};S.cash.push(en);c.open=false;adm.cxM=monthKey(en.date);renderAdmin();
    toast(`${c.type==='income'?'Entrada':'Saída'} de ${brl(en.amount)} salva`,{label:'Desfazer',fn:()=>{S.cash=S.cash.filter(x=>x!==en);renderAdmin()}});return}
  if(a==='del'){const id=+t.dataset.id;const i=S.cash.findIndex(x=>x.id==id);if(i<0)return;const en=S.cash.splice(i,1)[0];renderAdmin();toast('Lançamento apagado',{label:'Desfazer',fn:()=>{S.cash.splice(i,0,en);renderAdmin()}});return}
});
admEl.addEventListener('input',e=>{const f=e.target.dataset.cxf;if(!f)return;adm.cx[f]=e.target.value;if(f==='val')e.target.removeAttribute('aria-invalid')});
admEl.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.dataset.cxf){e.preventDefault();$('[data-cx="save"]')?.click()}if(e.key==='Escape'&&adm.cx.open){adm.cx.open=false;renderAdmin()}});
/* configurações: marca nova */
const _cfgView=VIEWS.config;
VIEWS.config=function(){return _cfgView().replace(/<section class="panel" aria-labelledby="mk-h">[\s\S]*?<\/section>/,`<section class="panel" aria-labelledby="mk-h"><h2 id="mk-h">Marca</h2><div class="actions" style="align-items:center"><img src="img/logo-redondo.png" alt="Logo da Tortas da Vera" style="width:64px;height:64px;border-radius:50%"><span class="pill" style="background:#ffe4eb;color:#b0344f">Rosa #F6B3C3</span><span class="pill" style="background:#f1e3dc;color:#4a2513">Chocolate #4A2513</span><span class="pill" style="background:#fde8ec;color:#b0344f">Coral #D9566F</span></div><p class="small muted">Logo e cores usados no site, no PDF e na imagem do orçamento.</p></section>`)};
/* atalho "+" some ao rolar para baixo e volta ao subir */
(function(){let ly=scrollY;addEventListener('scroll',()=>{const f=$('.afab');if(f){const down=scrollY>ly+4;if(Math.abs(scrollY-ly)>4){document.body.classList.toggle('fab-hide',down&&scrollY>120);ly=scrollY}}},{passive:true})})();
