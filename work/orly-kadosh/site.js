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


 // before/after carousel: arrows + counter
 document.querySelectorAll('[data-car]').forEach(car=>{
  const track=car.querySelector('.ba-track'),slides=[...track.children],prev=car.querySelector('.ba-prev'),next=car.querySelector('.ba-next'),cnt=car.querySelector('.ba-count');
  let idx=0;const n=slides.length;
  const upd=()=>{cnt.textContent=(idx+1)+' / '+n;prev.disabled=idx===0;next.disabled=idx===n-1};
  const go=i=>{i=Math.max(0,Math.min(n-1,i));const s=slides[i];const tr=track.getBoundingClientRect(),sr=s.getBoundingClientRect();track.scrollBy({left:(sr.left+sr.width/2)-(tr.left+tr.width/2),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})};
  prev.addEventListener('click',()=>go(idx-1));next.addEventListener('click',()=>go(idx+1));
  track.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();go(idx+1)}if(e.key==='ArrowRight'){e.preventDefault();go(idx-1)}});
  if('IntersectionObserver' in window){const io=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting){idx=slides.indexOf(e.target);upd()}})},{root:track,threshold:.6});slides.forEach(s=>io.observe(s))}
  upd();
 });


 // before/after compare slider (arrow handle; drag the handle, tap the photo, or use arrow keys)
 document.querySelectorAll('[data-cmp]').forEach(c=>{
  const h=c.querySelector('.cmp-h');let cur=50;
  const set=v=>{cur=Math.max(2,Math.min(98,v));c.style.setProperty('--pos',cur+'%');h.setAttribute('aria-valuenow',Math.round(cur))};
  const fromX=x=>{const r=c.getBoundingClientRect();set((x-r.left)/r.width*100)};
  h.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();try{h.setPointerCapture(e.pointerId)}catch(_){};c.classList.add('drag');c.dataset.used=1;
   const mv=ev=>fromX(ev.clientX);const up=()=>{h.removeEventListener('pointermove',mv);c.classList.remove('drag')};
   h.addEventListener('pointermove',mv);h.addEventListener('pointerup',up,{once:true});h.addEventListener('pointercancel',up,{once:true})});
  c.addEventListener('click',e=>{if(e.target.closest('.cmp-h'))return;c.dataset.used=1;fromX(e.clientX)});
  h.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();e.stopPropagation();c.dataset.used=1;set(cur+(e.key==='ArrowRight'?5:-5))}});
  set(50);
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&'IntersectionObserver' in window){
   const o=new IntersectionObserver(es=>{if(es[0].isIntersecting){o.disconnect();if(c.dataset.used)return;const t0=performance.now();
    const step=t=>{if(c.dataset.used)return;const p=Math.min((t-t0)/1500,1);set(50+Math.sin(p*Math.PI*2)*16*(1-p));if(p<1)requestAnimationFrame(step);else set(50)};requestAnimationFrame(step)}},{threshold:.7});
   o.observe(c);
  }
 });

 // reveal on scroll
 const els=document.querySelectorAll('.reveal');
 if('IntersectionObserver' in window){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});els.forEach(e=>io.observe(e))}else els.forEach(e=>e.classList.add('in'));
})();
