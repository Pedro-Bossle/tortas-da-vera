
/* ================= navbar no estilo Flow: vira pílula flutuante ao rolar ================= */
function setMenu(open){const n=$('#nav'),b=$('#menu-btn'),p=$('#menu-panel');if(!n||!b)return;
  n.dataset.menu=open;b.setAttribute('aria-expanded',open);b.setAttribute('aria-label',open?'Fechar menu':'Abrir menu');p.dataset.open=open;
  p.querySelectorAll('a').forEach((a,i)=>{a.tabIndex=open?0:-1;a.style.transitionDelay=open?(60+i*35)+'ms':'0ms'})}
(function nav(){
  const n=$('#nav');if(!n)return;setMenu(false);
  const wa=$('#nav-wa');if(wa)wa.href=waVera('Olá, Vera! Vim pelo site.');
  const prog=$('#nav-progress');let tick=0;
  const onScroll=()=>{tick=0;const y=scrollY;n.dataset.scrolled=y>24;const max=document.documentElement.scrollHeight-innerHeight;prog.style.transform=`scaleX(${max>0?Math.min(1,y/max):0})`};
  addEventListener('scroll',()=>{if(!tick)tick=requestAnimationFrame(onScroll)},{passive:true});onScroll();
  // pílula deslizante: segue o hover e marca a seção visível
  const links=[...n.querySelectorAll('.nav-links a')];const pill=n.querySelector('.nav-pill');let cur=null;
  const place=a=>{if(!a){pill.dataset.show=false;return}pill.dataset.show=true;pill.style.width=a.offsetWidth+'px';pill.style.transform=`translateX(${a.offsetLeft}px)`};
  links.forEach(a=>{a.addEventListener('mouseenter',()=>place(a));a.addEventListener('focus',()=>place(a))});
  n.querySelector('.nav-links').addEventListener('mouseleave',()=>place(cur));
  const io=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting){cur=links.find(a=>a.dataset.id===e.target.id)||null;links.forEach(a=>a.setAttribute('aria-current',a===cur));place(cur)}})},{rootMargin:'-45% 0px -50% 0px'});
  links.forEach(a=>{const s=document.getElementById(a.dataset.id);if(s)io.observe(s)});
  ['topo','monte','como-pedir'].forEach(id=>{const s=document.getElementById(id);if(s)io.observe(s)});
  document.addEventListener('click',e=>{if(n.dataset.menu==='true'&&!e.target.closest('#nav'))setMenu(false)});
  // links do menu: fecha e rola até a seção certa (descontando a barra)
  n.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;const t=document.getElementById(a.getAttribute('href').slice(1));if(!t)return;
    e.preventDefault();setMenu(false);const off=(n.querySelector('.nav-inner').offsetHeight||60)+12;const y=t.getBoundingClientRect().top+scrollY-off+ (n.dataset.scrolled==='true'?0:-10);
    scrollTo({top:Math.max(0,y),behavior:RM?'auto':'smooth'});setTimeout(()=>{const y2=t.getBoundingClientRect().top+scrollY-off;if(Math.abs(scrollY-y2)>8)scrollTo({top:Math.max(0,y2)})},900)});
})();
