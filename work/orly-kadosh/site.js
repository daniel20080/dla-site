(()=>{
 // color preview: ?c=b keeps across page links
 const cq=new URLSearchParams(location.search).get('c');
 if(cq&&/^[a-d]$/.test(cq)){document.documentElement.dataset.c=cq;document.querySelectorAll('a[href]').forEach(a=>{const h=a.getAttribute('href');if(h&&!/^(https?:|tel:|mailto:|#)/.test(h))a.setAttribute('href',h+(h.includes('?')?'&':'?')+'c='+cq)})}
 const $=s=>document.querySelector(s);
 // header border on scroll
 const hdr=$('#hdr');
 const onScroll=()=>hdr&&hdr.classList.toggle('scrolled',scrollY>8);
 addEventListener('scroll',onScroll,{passive:true});onScroll();

 // hamburger side menu
 const burger=$('#burger'),drawer=$('#drawer'),scrim=$('#scrim'),x=$('#drawer-x');
 const open=v=>{document.body.classList.toggle('menu-open',v);burger&&burger.setAttribute('aria-expanded',v);drawer&&drawer.setAttribute('aria-hidden',!v);if(v){drawer.removeAttribute('inert');x&&x.focus()}else{drawer&&drawer.setAttribute('inert','');burger&&burger.focus({preventScroll:true})}};
 if(burger&&drawer){
  burger.addEventListener('click',()=>open(true));
  x&&x.addEventListener('click',()=>open(false));
  scrim&&scrim.addEventListener('click',()=>open(false));
  addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('menu-open'))open(false)});
  drawer.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>document.body.classList.remove('menu-open')));
 }

 // before/after drag (RTL range is mirrored)
 const cmp=$('#cmp'),r=$('#cmpr');
 if(cmp&&r){
  const set=v=>cmp.style.setProperty('--cut',(100-v)+'%');
  r.addEventListener('input',()=>set(+r.value));set(50);
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&'IntersectionObserver' in window){
   let done=false;new IntersectionObserver((es,o)=>{if(es[0].isIntersecting&&!done){done=true;o.disconnect();
    const t0=performance.now();const step=t=>{const p=Math.min((t-t0)/1600,1);const v=50+Math.sin(p*Math.PI*2)*18*(1-p);r.value=v;set(v);if(p<1&&!r.matches(':active'))requestAnimationFrame(step)};requestAnimationFrame(step)}},{threshold:.6}).observe(cmp);
  }
 }

 // reveal on scroll
 const els=document.querySelectorAll('.reveal');
 if('IntersectionObserver' in window){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});els.forEach(e=>io.observe(e))}else els.forEach(e=>e.classList.add('in'));
})();
