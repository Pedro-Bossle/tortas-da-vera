
/* ===== prévia da torta montada v2: torta inteira com uma fatia tirada, mostrando as camadas ===== */
const COL={massa:{'Chocolate':'#6b3a24','Branca':'#f2d89d','Baunilha':'#f2d89d','Red velvet':'#a8263d','Nozes':'#b98a5e','Cenoura':'#ee9c47','Tradicional':'#e9c58c'},
  rech:{'Amendoim':'#c9965e','Beijinho':'#fbf6ea','Branquinho':'#f8f1e2','Café':'#8a5a3b','Churros':'#c98b4f','Dois amores':'#7a4a2c','Maracujá':'#f6d34a','Ninho':'#fbf3e3','Bombom':'#5a3020','Brigadeiro de nozes':'#5a3420','Frutas':'#f2a0a8','Geleia de ameixa':'#7b2c4a','Geleia de morango':'#d8324f','Ninho trufado':'#f3e6cf','Pêssego':'#f7b77a','Quatro leites':'#fbf5e8','Marta Rocha':'#e8c58f','Morango moreno':'#b8434d','Morango branco':'#f7cdd6','Nutella':'#5b3220','Nozes crocantes':'#a8784c','Seda':'#f3e2c4','Brigadeiro':'#4a2414','Brigadeiro branco':'#f7ecd6','Ninho com morango':'#f6bfd0','Doce de leite com nozes':'#c78a4c','Prestígio':'#faf5ea','Mousse de maracujá':'#f6d34a','Abacaxi com coco':'#f2dc6e','Doce de leite':'#c98b4f','Creme de avelã':'#7a4a2c'},
  cob:{'Chantilly':'#fffaf6','Ganache de chocolate':'#3f2015','Buttercream':'#fbd3e2'}};
const shade=(hex,f)=>{const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const t=f<0?0:255,p=Math.abs(f);r=Math.round((t-r)*p+r);g=Math.round((t-g)*p+g);b=Math.round((t-b)*p+b);return'#'+((1<<24)+(r<<16)+(g<<8)+b).toString(16).slice(1)};
function cakeState(){
  const p=P(cfg.product);const s=sizeOf(p,cfg.size);const idx=s?p.sizes.indexOf(s):0;
  const m=COL.massa[cfg.sel[3][0]];const r1=COL.rech[cfg.sel[4][0]];const r2=COL.rech[cfg.sel[4][1]]||r1;const cb=COL.cob[cfg.sel[5][0]];
  return{p,s,idx,m,r1,r2,cb,x:cfg.sel.x,tiers:p.id==='andar'?(idx>=2?3:2):1};
}
let CAKE_N=0;
function cakeSVG(){
  const UID=++CAKE_N;const st=cakeState();const{idx,tiers,x}=st;
  // cores "a escolher" ficam em tom neutro tracejado para ficar claro o que falta
  const M=st.m||'#f1d49a',R1=st.r1||'#e6c19a',R2=st.r2||R1,CB=st.cb||'#fffaf5';
  const dark=CB==='#3f2015';const PIPE=dark?'#6b3a24':'#f29ab4';const LINE='rgba(90,40,20,.22)';
  const hl={3:'massa',4:'rech',5:'cob'}[cfg.step]||'';
  const cx=180;let defs='',out='';const A1=58,A2=122;const rr=d=>d*Math.PI/180;
  const tier=(rx,h,by,wedge,ti)=>{
    const ry=rx*.3,ty=by-h;const pt=(a,y)=>[cx+rx*Math.cos(rr(a)),y+ry*Math.sin(rr(a))];
    const gid='side'+ti+'-'+UID;defs+=`<linearGradient id="${gid}" x1="0" x2="1"><stop offset="0" stop-color="${shade(CB,-.16)}"/><stop offset=".35" stop-color="${CB}"/><stop offset=".7" stop-color="${shade(CB,.25)}"/><stop offset="1" stop-color="${shade(CB,-.2)}"/></linearGradient>`;
    const seg=(a,b)=>{const[t1x,t1y]=pt(a,ty),[t2x,t2y]=pt(b,ty),[b2x,b2y]=pt(b,by),[b1x,b1y]=pt(a,by);return `<path d="M${t1x} ${t1y}A${rx} ${ry} 0 0 1 ${t2x} ${t2y}L${b2x} ${b2y}A${rx} ${ry} 0 0 0 ${b1x} ${b1y}Z" fill="url(#${gid})" stroke="${LINE}" stroke-width="1.2"/>`};
    let g='';
    if(wedge){
      g+=seg(0,A1)+seg(A2,180);
      const[lx,ly]=pt(A2,ty),[rx2,ry2]=pt(A1,ty);
      g+=`<path class="cob ${hl==='cob'?'hl':''}" d="M${cx} ${ty}L${lx} ${ly}A${rx} ${ry} 0 1 1 ${rx2} ${ry2}Z" fill="${shade(CB,.12)}" stroke="${LINE}" stroke-width="1.2"/>`;
      // camadas: cobertura, massa, recheio, massa, recheio, massa
      const L=[[0,.08,CB,'cob'],[.08,.3,M,'massa'],[.3,.43,R1,'rech'],[.43,.65,M,'massa'],[.65,.78,R2,'rech'],[.78,1,M,'massa']];
      const face=(ax,ay,dk)=>L.map(([z0,z1,c,k])=>`<path class="${k} ${hl===k?'hl':''}" d="M${cx} ${ty+z0*h}L${ax} ${ay+z0*h}L${ax} ${ay+z1*h}L${cx} ${ty+z1*h}Z" fill="${dk?shade(c,-.1):c}"/>`).join('');
      g+=`<g>${face(lx,ly,false)}</g><g>${face(rx2,ry2,true)}</g>`;
      g+=`<path d="M${cx} ${ty}V${by}" stroke="rgba(0,0,0,.12)" stroke-width="1"/>`;
    }else{
      g+=seg(0,180)+`<ellipse class="cob" cx="${cx}" cy="${ty}" rx="${rx}" ry="${ry}" fill="${shade(CB,.12)}" stroke="${LINE}" stroke-width="1.2"/>`;
    }
    // bicos de confeitar no topo e na base
    const nT=Math.round(rx/7);for(let i=0;i<nT;i++){const a=i*360/nT;if(wedge&&a>A1-4&&a<A2+4)continue;const[px,py]=pt(a,ty);g+=`<circle cx="${px}" cy="${py}" r="${Math.max(4,rx/22)}" fill="${PIPE}"/>`}
    const nB=Math.round(rx/8);for(let i=0;i<=nB;i++){const a=i*180/nB;if(wedge&&a>A1-2&&a<A2+2)continue;const[px,py]=pt(a,by);g+=`<circle cx="${px}" cy="${py}" r="${Math.max(4.5,rx/20)}" fill="${PIPE}"/>`}
    if(x.includes('Laços de cetim')&&ti===0){const[bx,bY]=pt(150,ty+h*.55);g+=`<g transform="translate(${bx},${bY})"><path d="M0 0l-16-9v18zM0 0l16-9v18z" fill="#e23b86"/><circle r="4.5" fill="#b01c5f"/><path d="M-2 3l-6 16M2 3l6 16" stroke="#e23b86" stroke-width="4" stroke-linecap="round"/></g>`}
    return{g,ty,ry,rx};
  };
  const baseRx=tiers>1?96+idx*6:104+idx*12,baseH=tiers>1?62+idx*4:86+idx*10;let by=262;
  out+=`<ellipse cx="${cx}" cy="${by+8}" rx="${baseRx+30}" ry="${(baseRx+30)*.3}" fill="#ffffff" stroke="#f0d3de" stroke-width="1.5"/><ellipse cx="${cx}" cy="${by+4}" rx="${baseRx+14}" ry="${(baseRx+14)*.28}" fill="#f8e8ef"/>`;
  let top;for(let t=0;t<tiers;t++){const rx=baseRx-t*30,h=t?baseH-12:baseH;top=tier(rx,h,by,t===0&&tiers===1||t===0,t);out+=top.g;by=top.ty+(t===0?top.ry*0.0:0)}
  const ty=top.ty,trx=top.rx,tRy=top.ry;let dec='';
  const onTop=(f,yo=0)=>[cx+trx*.62*Math.cos(rr(f)),ty+tRy*.55*Math.sin(rr(f))+yo];
  if((x.includes('Papel de arroz')||x.includes('Impressão comestível')))dec+=`<ellipse cx="${cx}" cy="${ty-tRy*.18}" rx="${trx*.42}" ry="${tRy*.4}" fill="#cdeee0" stroke="#fff" stroke-width="3"/><text x="${cx}" y="${ty-tRy*.12}" text-anchor="middle" font-size="11" font-weight="700" fill="#22664b" font-family="Outfit,sans-serif">papel de arroz</text>`;
  if(x.includes('Morangos frescos'))dec+=[200,235,270,305,340].map(a=>{const[mx,my]=onTop(a,-6);return `<g transform="translate(${mx},${my})"><path d="M0-11c7 0 11 5 9 12-2 5-6 9-9 10-3-1-7-5-9-10C-11-6-7-11 0-11z" fill="#d9233f"/><path d="M-6-11l6 4 6-4-6-3z" fill="#3d8b45"/><circle cx="-3" cy="-3" r="1" fill="#ffd"/><circle cx="3" cy="1" r="1" fill="#ffd"/></g>`}).join('');
  if((x.includes('Flores de chantilly')||x.includes('Flores naturais')))dec+=[215,270,325].map(a=>{const[fx,fy]=onTop(a,-4);return `<g transform="translate(${fx},${fy})">${[0,72,144,216,288].map(r=>`<ellipse rx="5.5" ry="9" transform="rotate(${r}) translate(0,-7)" fill="#f7a8c4"/>`).join('')}<circle r="4" fill="#f5d24a"/></g>`}).join('');
  if((x.includes('Topper')||x.includes('Topper personalizado'))){const nm=(cfg.theme.nome||'Parabéns').slice(0,12)+(cfg.theme.idade?' '+cfg.theme.idade:'');dec+=`<path d="M${cx-30} ${ty-tRy*.3}V${ty-64}M${cx+30} ${ty-tRy*.3}V${ty-64}" stroke="#c9a24a" stroke-width="2"/><text x="${cx}" y="${ty-68}" text-anchor="middle" font-family="Dancing Script, cursive" font-weight="700" font-size="30" fill="#c9a24a">${esc(nm)}</text>`}
  const topPad=(x.includes('Topper')||x.includes('Topper personalizado'))?96:tRy+24;const vy=Math.min(0,Math.floor(ty-topPad));
  return `<svg viewBox="0 ${vy} 360 ${300-vy}" role="img" aria-label="Prévia da torta com uma fatia cortada mostrando as camadas"><defs>${defs}</defs>${out}${dec}</svg>`;
}
function cakeLegend(){
  const st=cakeState();const row=(k,lab,val,col)=>`<li class="${({3:'massa',4:'rech',5:'cob'}[cfg.step]===k)?'now':''}"><i style="background:${col||'repeating-linear-gradient(45deg,#f3e6ec 0 4px,#fff 4px 8px)'}"></i><span><small>${lab}</small><b>${val?esc(val):'a escolher'}</b></span></li>`;
  return `<ul class="cake-leg">${row('cob','Cobertura',cfg.sel[5][0],st.cb)}${row('rech','Recheio'+(cfg.sel[4].length>1?'s':''),cfg.sel[4].join(' + '),st.r1)}${row('massa','Massa',cfg.sel[3][0],st.m)}</ul>`;
}
function summaryVisual(p){if(!p)return'';
  if(!p.cake)return `<div class="prod-prev tint-${p.tint}">${pimg(p)}</div>`;
  const s=sizeOf(p,cfg.size);
  return `<div class="cake-prev">${cakeSVG()}<span class="cut-tag">${cfg.sel[3].length||cfg.sel[4].length||cfg.sel[5].length?'sua torta':'exemplo'}</span>${s?`<span class="size-tag">${esc(s.label)}</span>`:''}</div>${cakeLegend()}`;
}
