
/* ================= CARDÁPIO 2027 da Vera (valores reais) ================= */
const TIERS={trad:{label:'Tradicionais',kg:66},esp:{label:'Especiais',kg:72},prem:{label:'Premium',kg:73}};
const RECHEIOS={trad:['Amendoim','Brigadeiro','Beijinho','Branquinho','Café','Churros','Dois amores','Maracujá','Ninho','Prestígio'],
  esp:['Abacaxi com coco','Bombom','Brigadeiro de nozes','Creme de avelã','Doce de leite','Frutas','Geleia de ameixa','Geleia de morango','Ninho trufado','Pêssego','Quatro leites'],
  prem:['Marta Rocha','Morango moreno','Morango branco','Nutella','Nozes crocantes','Seda']};
const TORTA_FRIA_KG=72;
const EXTRA_PRICE={'Papel de arroz':16,'Topper':22};
const tierOf=r=>Object.keys(RECHEIOS).find(t=>RECHEIOS[t].includes(r));
(function applyMenu(){
  S.options.recheios.items=[...RECHEIOS.trad,...RECHEIOS.esp,...RECHEIOS.prem];
  S.options.massas.items=['Branca','Chocolate'];
  S.options.coberturas.items=['Chantilly','Ganache de chocolate'];
  S.options.decoracoes.items=['Papel de arroz','Topper','Morangos frescos','Flores de chantilly','Laços de cetim'];
  S.unavailable=new Set([...S.unavailable].filter(k=>!k.startsWith('recheios:')));
  S.settings.depositPct=50;
  S.settings.terms='50% do valor é pago na hora do pedido para confirmar a data. O restante é pago na entrega ou na retirada.';
  const kgSizes={torta:[[ 't10',1,1],['t15',1.5,2],['t20',2,2],['t30',3,2],['t40',4,3]],andar:[['a40',4,2],['a60',6,2],['a80',8,3]],wafer:[['w15',1.5,1],['w25',2.5,2]],morango:[['m10',1,1],['m20',2,2]]};
  Object.entries(kgSizes).forEach(([id,arr])=>{const p=P(id);if(!p)return;p.perKg=true;
    p.sizes=arr.map(([sid,kg,max])=>({id:sid,kg,max,label:`${String(kg).replace('.',',')} kg · ~${Math.round(kg*10)} ${id==='andar'?'pessoas':'fatias'}`,price:kg*TIERS.trad.kg}))});
  P('andar').desc='Dois ou três andares para casamentos, 15 anos e festas grandes. Valor pelo peso e pelos recheios.';
  P('torta').desc='Massa fofinha, recheio generoso e decoração no tema da festa. Valor pelo peso e pelos recheios.';
  ['ovo-colher','docinhos','cone','alfajor','coracao','caixa-mae','ovo-trad'].forEach(id=>{const p=P(id);if(!p)return;p.consult=true;p.sizes.forEach(s=>s.price=0)});
  S.products.push({id:'fria',name:'Torta fria',cat:'Tortas frias',tint:'menta',visible:true,configurable:false,perKgFixed:TORTA_FRIA_KG,
    desc:'A torta salgada de festa. Peça pelo peso e combine o recheio com a Vera.',sizes:[{id:'f1',label:'1 kg',price:TORTA_FRIA_KG}]});
})();
function priceText(p){if(p.perKg)return `R$ ${TIERS.trad.kg}/kg`;if(p.perKgFixed)return `R$ ${p.perKgFixed}/kg`;if(p.consult)return'Sob consulta';return brl(fromPrice(p))}
function kgPrice(){const ts=cfg.sel[4].map(tierOf).filter(Boolean);const order=['trad','esp','prem'];const t=ts.sort((a,b)=>order.indexOf(b)-order.indexOf(a))[0]||'trad';return TIERS[t].kg}
const extrasTotal=()=>cfg.sel.x.reduce((a,i)=>a+(EXTRA_PRICE[i]||0),0);
function estimate(){const p=P(cfg.product);if(!p)return 0;if(p.consult)return 0;const s=sizeOf(p,cfg.size);
  if(p.perKg)return s?s.kg*kgPrice()+extrasTotal():0;return s?s.price:fromPrice(p)}
function estText(){const p=P(cfg.product);if(!p)return'';if(p.consult)return'valor sob consulta';const s=sizeOf(p,cfg.size);
  if(p.perKg){if(!s)return `a partir de R$ ${TIERS.trad.kg}/kg`;return `≈ ${brl(estimate())}`}return `a partir de ${brl(estimate())}`}
function estDetail(){const p=P(cfg.product);const s=p&&sizeOf(p,cfg.size);if(!p||!p.perKg||!s)return'';const ex=extrasTotal();
  return `${String(s.kg).replace('.',',')} kg × R$ ${kgPrice()}/kg${ex?` + adicionais ${brl(ex)}`:''}`}
function estLabel(){const p=P(cfg.product);return `<small>${p&&p.perKg&&sizeOf(p,cfg.size)?'valor estimado':p&&p.consult?'valor':'a partir de'}</small><b class="tnum">${esc(estText().replace(/^a partir de /,'').replace(/^≈ /,''))}</b>${estDetail()?`<small class="tnum">${esc(estDetail())}</small>`:''}`}
function sizeText(p,s){if(p.perKg)return `a partir de ${brl(s.kg*TIERS.trad.kg)}`;if(p.consult)return'valor sob consulta';return `a partir de ${brl(s.price)}`}
/* recheios agrupados por categoria, como no cardápio */
function optBtns(group,n,max){
  const chosen=cfg.sel[n];
  const btn=i=>{const on=chosen.includes(i);const dis=!on&&max>1&&chosen.length>=max;
    return `<button class="opt" data-pick="${n}" data-val="${esc(i)}" aria-pressed="${on}" ${dis?'aria-disabled="true"':''}><b>${esc(i)}</b></button>`};
  if(group==='recheios'){const p=P(cfg.product);
    return Object.entries(RECHEIOS).map(([t,list])=>{const items=list.filter(i=>isAvail(group,i));if(!items.length)return'';
      return `<div class="rgroup"><p class="rg-h"><b>${TIERS[t].label}</b>${p&&p.perKg?`<span>R$ ${TIERS[t].kg},00 o kg</span>`:''}</p><div class="opts" role="group" aria-label="Recheios ${TIERS[t].label.toLowerCase()}">${items.map(btn).join('')}</div></div>`}).join('')+(p&&p.perKg?`<p class="small muted">O valor do kg segue o recheio mais especial escolhido.</p>`:'');}
  const items=S.options[group].items.filter(i=>isAvail(group,i));
  return `<div class="opts" role="group" aria-label="${esc(stepTitle(n))}">${items.map(btn).join('')}</div>`;
}
/* seção "Recheios e valores" */
function renderMenu(){const el=$('#menu-cards');if(!el)return;
  el.innerHTML=Object.entries(RECHEIOS).map(([t,list],k)=>`<details class="mcard m-${t}" open><summary><h3>Recheios ${TIERS[t].label.toLowerCase()}</h3><p class="kg"><small>o kg</small><b>R$ ${TIERS[t].kg},00</b></p></summary><ul>${list.map(r=>`<li>${esc(r)}</li>`).join('')}</ul></details>`).join('')+
  `<article class="mcard m-fria"><header><h3>Torta fria</h3><p class="kg"><small>o kg</small><b>R$ ${TORTA_FRIA_KG},00</b></p></header><p>A torta salgada que não pode faltar na festa. Combine o recheio com a Vera.</p><a class="btn btn-ghost btn-sm" target="_blank" rel="noopener" href="${waVera('Olá, Vera! Quero encomendar uma torta fria.')}">${ic('chat')}Encomendar${NEWTAB}</a></article>
  <article class="mcard m-add"><header><h3>Adicionais</h3></header><dl><div><dt>Papel de arroz</dt><dd>R$ 16,00</dd></div><div><dt>Topper</dt><dd>a partir de R$ 22,00</dd></div></dl>
  <p class="pay"><b>50% do valor</b> é pago na hora do pedido.</p><p class="cards"><span>Pix</span><span>Elo</span><span>Visa</span><span>Mastercard</span></p></article>`;}

/* no celular os recheios começam fechados */
if(matchMedia('(max-width:720px)').matches)document.querySelectorAll('#menu-cards details').forEach(d=>d.open=false);
