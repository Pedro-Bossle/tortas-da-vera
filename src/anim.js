
/* ================= animações discretas ================= */
(function anim(){
  if(RM)return;
  // 1) revelar ao rolar (só o que está abaixo da dobra no carregamento)
  const sel='.blk-head,.how li,.pc,.mcard,.gal button,.vals div,.info>div,.faq details,.frame,.vit-side,.case,.foot-cta';
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
  const arm=()=>document.querySelectorAll(sel).forEach(el=>{if(el.dataset.rv)return;el.dataset.rv=1;const r=el.getBoundingClientRect();if(r.top<innerHeight*.92){el.classList.add('in');return}
    const sib=[...el.parentElement.children].indexOf(el);el.style.setProperty('--d',(Math.min(sib,6)*70)+'ms');el.classList.add('rv');io.observe(el)});
  arm();window.armReveal=arm;
  new MutationObserver(()=>arm()).observe($('#cat-grid'),{childList:true});
  // 2) contador do número do hero
  const b=$('#facts b');if(b&&/^\d+$/.test(b.textContent)){const to=+b.textContent;let t0;const step=t=>{t0=t0||t;const k=Math.min(1,(t-t0)/1400);b.textContent=Math.round(to*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(step)};b.textContent='0';setTimeout(()=>requestAnimationFrame(step),500)}
  // 3) granulado caindo devagar no hero
  const hero=$('.hero2');if(!hero)return;const cv=document.createElement('canvas');cv.className='sprinkles';cv.setAttribute('aria-hidden','true');hero.prepend(cv);
  const ctx=cv.getContext('2d');const cols=['#f29ab4','#e0607e','#f6d34a','#9fd8c3','#7a4a2c','#ffffff','#c9a7e8'];let W,H,dpr,parts=[],vis=true;
  const size=()=>{dpr=Math.min(2,devicePixelRatio||1);W=hero.clientWidth;H=hero.clientHeight;cv.width=W*dpr;cv.height=H*dpr;cv.style.width=W+'px';cv.style.height=H+'px';ctx.setTransform(dpr,0,0,dpr,0,0)};
  size();addEventListener('resize',size);
  const N=W<600?16:30;for(let i=0;i<N;i++)parts.push({x:Math.random()*W,y:Math.random()*H,v:.15+Math.random()*.35,a:Math.random()*6.28,va:(Math.random()-.5)*.02,c:cols[i%cols.length],l:6+Math.random()*6,s:Math.random()*6.28});
  new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(hero);
  const loop=()=>{if(vis&&!$('#site').hidden){ctx.clearRect(0,0,W,H);parts.forEach(p=>{p.y+=p.v;p.a+=p.va;p.s+=.01;const x=p.x+Math.sin(p.s)*8;if(p.y>H+10){p.y=-10;p.x=Math.random()*W}
    ctx.save();ctx.translate(x,p.y);ctx.rotate(p.a);ctx.globalAlpha=.55;ctx.fillStyle=p.c;ctx.beginPath();ctx.roundRect?ctx.roundRect(-p.l/2,-1.6,p.l,3.2,1.6):ctx.rect(-p.l/2,-1.6,p.l,3.2);ctx.fill();ctx.restore()})}
    requestAnimationFrame(loop)};requestAnimationFrame(loop);
})();
