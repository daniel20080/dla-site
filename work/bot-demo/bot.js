// The bot's brain. No page code here, so the same file can run on the real server.
(function(root){
'use strict';
const DAYS=['ראשון','שני','שלישי','רביעי','חמישי','שישי','שבת'];
const FIN={'ם':'מ','ן':'נ','ך':'כ','ף':'פ','ץ':'צ'};
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const toDate=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c)};
const addDays=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
const H=(B,day)=>(B.off||[]).includes(day)?null:B.hours[toDate(day).getDay()]||null;
const mins=t=>{const[a,b]=t.split(':').map(Number);return a*60+b};
const hm=m=>pad(Math.floor(m/60))+':'+pad(m%60);
const clean=s=>String(s).toLowerCase().replace(/['"׳״`’]/g,'').replace(/־/g,'-').trim();
const words=s=>clean(s).replace(/[^\u05d0-\u05eaa-z0-9]+/g,' ').trim().split(' ').filter(Boolean).map(w=>w.replace(/[םןךףץ]/g,c=>FIN[c]));
const stem=w=>{const r=w.replace(/(יות|ית|ות|ימ|ה|ת)$/,'');return r.length>=3?r:w};
function lev(a,b){if(Math.abs(a.length-b.length)>2)return 9;if(a.length===b.length){const x=[...a].findIndex((c,i)=>c!==b[i]);if(x>=0&&a[x]===b[x+1]&&a[x+1]===b[x]&&a.slice(x+2)===b.slice(x+2))return 1}let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));p=c}return p[b.length]}
// Does the customer's word w mean the known word k? Allows prefixes, plurals and a typo.
function same(w,k){const v=[w];let x=w;for(let i=0;i<2&&/^[והבלכמש]/.test(x)&&x.length>2;i++){x=x.slice(1);v.push(x)}
 return v.some(a=>a===k||(a.length>3&&k.length>3&&stem(a)===stem(k))||(k.length>=5&&a.length>=4&&lev(a,k)<=(k.length>=8?2:1)))}
function findItems(B,text){const W=words(text),all=B.prices.map(p=>words(p.n)),cnt={};all.flat().forEach(k=>cnt[k]=(cnt[k]||0)+1);
 const sc=all.map((ks,i)=>({i,s:ks.filter(k=>k.length>1&&W.some(w=>same(w,k))).reduce((a,k)=>a+(cnt[k]>1||/^(טיפול|החלפת|בדיקה|לפני|גדול|גדולה|עיצוב)$/.test(k)?1:3),0)}));
 const m=Math.max(0,...sc.map(a=>a.s));return m?sc.filter(a=>a.s===m).map(a=>a.i):[]}
// Several services in one sentence
function findMany(B,text){const out=[];for(const part of clean(text).split(/,|\+|\n|\s+ו(?=[\u05d0-\u05ea])|\s+גם\s+/)){const f=findItems(B,part);if(f.length===1&&!out.includes(f[0]))out.push(f[0])}return out.length?out:findItems(B,text)}
const money=p=>/^\d+$/.test(String(p).trim())?p+' ₪':(p||'לפי בדיקה');
const num=p=>Number((String(p).match(/\d+/)||[0])[0]);
const dur=d=>d<60?`כ-${d} דקות`:d===60?'כשעה':d===90?'כשעה וחצי':d===120?'כשעתיים':`כ-${+(d/60).toFixed(1)} שעות`;
const NUM={'אחת':1,'אחד':1,'שתיים':2,'שתי':2,'שני':2,'שניים':2,'שלוש':3,'שלושה':3,'ארבע':4,'ארבעה':4,'חמש':5,'חמישה':5};
const HR={'אחת עשרה':11,'שתים עשרה':12,'אחת':1,'שתיים':2,'שלוש':3,'ארבע':4,'חמש':5,'שש':6,'שבע':7,'שמונה':8,'תשע':9,'עשר':10};
function dayOf(t,now,loose){let m;
 if(/מחרתיים/.test(t))return ymd(addDays(now,2));if(/(^|\s)[ול]?מחר(\s|$|[?,.])/.test(t))return ymd(addDays(now,1));if(/(^|\s)[ול]?היום(\s|$|[?,.])/.test(t))return ymd(now);
 if(m=t.match(/(?:^|\s|ב|ל|-)(\d{1,2})[./](\d{1,2})(?:[./]\d{2,4})?(?=\s|$|[?,])/)){const d=+m[1],mo=+m[2];if(d>0&&d<32&&mo>0&&mo<13){let y=now.getFullYear();if(new Date(y,mo-1,d)<addDays(now,0))y++;const r=new Date(y,mo-1,d);if(r.getDate()===d)return ymd(r)}}
 for(let i=0;i<7;i++)if(new RegExp((loose?'(?:^|\\s)(?:ביום |ליום |יום )?[בל]?':'(?:^|\\s)(?:(?:ב|ל|ו|ש)?יום |[בל])')+DAYS[i]+'(?=\\s|$|[?,.])').test(t)){return ymd(addDays(now,(i-now.getDay()+7)%7))}
 return null}
function timeOf(t){let m,v=null;const part=/בוקר/.test(t)?'am':/אחרי ה?צהריים|אחהצ|אחר הצהריים|ערב|לילה/.test(t)?'pm':/צהריים/.test(t)?'noon':null;
 const u=t.replace(/\d{1,2}[./]\d{1,2}([./]\d{2,4})?/g,' ');
 if(m=u.match(/(\d{1,2}):(\d{2})/)){if(+m[1]<24&&+m[2]<60)v=+m[1]*60+ +m[2]}
 else if(m=u.match(/(?:^|\s)(?:בשעה|לשעה|סביב|ב|ל)\s?-?\s?(\d{1,2})(?!\d)(\s?וחצי)?(?!\s*(?:פיצ|₪|שקל|דק))/)){if(+m[1]>0&&+m[1]<24)v=+m[1]*60+(m[2]?30:0)}
 else if(m=u.match(new RegExp('(?:^|\\s)(?:בשעה |לשעה |ב|ל)('+Object.keys(HR).join('|')+')(\\s?וחצי)?(?=\\s|$|[?,.])')))v=HR[m[1]]*60+(m[2]?30:0);
 return{v,part}}
const inPart=(m,p)=>p==='am'?m<720:p==='pm'?m>=930:p==='noon'?m>=690&&m<960:true;
// With several stations, a time is taken only when all of them are busy at some moment
function full(busy,m,d,cap){const l=busy.filter(b=>m<b.t+b.dur&&b.t<m+d);return l.some(b=>b.all)||l.length>=cap&&[m,...l.map(b=>b.t).filter(t=>t>m)].some(p=>l.filter(b=>b.t<=p&&p<b.t+b.dur).length>=cap)}
function slots(B,db,day,d,now,skip){const h=H(B,day);if(!h)return[];const r=[],a=mins(h[0]),z=mins(h[1]),busy=db.bookings.filter(b=>b.day===day&&b.kind==='slot'&&b.status!=='no'&&b.id!==skip),min=day===ymd(now)?now.getHours()*60+now.getMinutes()+30:0;
 if(day<ymd(now))return[];for(let m=a;m+d<=z;m+=30)if(m>=min&&!full(busy,m,d,Math.max(1,+B.cap||1)))r.push(m);return r}
function dayName(day,now){const k=Math.round((toDate(day)-addDays(now,0))/864e5),d=toDate(day);return k===0?'היום':k===1?'מחר':`יום ${DAYS[d.getDay()]} ${d.getDate()}.${d.getMonth()+1}`}
function nextDays(B,db,d,now,n){const r=[];for(let i=0;i<21&&r.length<n;i++){const k=ymd(addDays(now,i));if(slots(B,db,k,d,now).length)r.push(k)}return r}
function openState(B,now){const h=H(B,ymd(now)),m=now.getHours()*60+now.getMinutes();if(h&&m>=mins(h[0])&&m<mins(h[1]))return`כן, פתוח עכשיו עד ${h[1]}.`;
 for(let i=0;i<8;i++){const d=addDays(now,i),x=H(B,ymd(d));if(x&&(i||m<mins(x[0])))return`כרגע סגור. נפתחים ${dayName(ymd(d),now)} ב-${x[0]}.`}return'כרגע סגור.'}
const isOpen=(B,now)=>openState(B,now).startsWith('כן');
function hoursText(B){const g=[];B.hours.forEach((h,i)=>{const v=h?h.join('-'):'סגור',l=g[g.length-1];if(l&&l.v===v)l.b=i;else g.push({a:i,b:i,v})});return g.map(x=>(x.a===x.b?DAYS[x.a]:DAYS[x.a]+' עד '+DAYS[x.b])+': '+x.v).join('\n')}
const STOP=new Set(words('אפשר האם יש לכם אתם של את זה עם על אם או גם מה איך כמה אני אנחנו לי שלכם הוא היא לא כן רוצה צריך בבקשה אצלכם להגיע לבוא להביא לקחת קטן קטנה גדול גדולה עושים'));
function faq(B,text){const W=words(text);let best=null,bs=0;for(const f of B.faq){if(!f.a.trim())continue;for(const alt of f.q.split(',')){const k=words(alt).filter(w=>!STOP.has(w)&&w.length>1);if(!k.length)continue;const s=k.filter(x=>W.some(w=>same(w,x))).length/k.length;if(s>=.65&&s*k.length>bs){bs=s*k.length;best=f}}}return best}
function read(B,raw,now,loose){const t=clean(raw),has=r=>r.test(t);return{raw,t,items:findMany(B,raw),day:dayOf(t,now,loose),time:timeOf(t),
 agent:has(/נציג|אנושי|בן אדם|בנאדם|לדבר עם (מישהו|אדם|בעל)|שיחזרו אלי|תחזרו אלי/),price:has(/מחיר|מחירון|עולה|עולים|עלות|כמה זה יוצא|כמה (ל|על|ה)?פיצ/),dur:has(/כמה זמן|לוקח|אורך/),
 now:has(/פתוח(ים)? (עכשיו|כרגע|היום)|(עכשיו|כרגע|היום).{0,12}פתוח/),hours:has(/שעות|פתוח|פותחים|סוגרים|עד מתי|ממתי/),addr:has(/כתובת|איפה|איך מגיעים|להגיע אליכם|מיקום|ווייז|waze/),
 book:has(/תור|לקבוע|מקום|פנוי|פנויה|פנויים|להזמין|הזמנה|לתאם|(להביא|להכניס) (את )?ה?(רכב|אוטו)|תשריינו|לשריין/),cancel:has(/ביטול|לבטל|תבטל|מבטל/),move:has(/לשנות|להזיז|לדחות|להקדים|להעביר (את )?ה?תור/),
 stop:has(/^(ביטול|לבטל|עזוב|עזבו|תפריט|התחלה|לא משנה)$/),yes:has(/^(כן|מאשר|מאשרת|מאשרים|אישור|סבבה|מעולה|יאללה|בסדר|אוקיי|אוקי|ok|נכון|מצוין)(\s|$|[!,.])/),no:has(/^(לא|לא תודה)$/),
 hi:has(/^(היי|הי|שלום|אהלן|הלו|בוקר טוב|ערב טוב|צהריים טובים|מה נשמע|מה קורה)/),thx:has(/תודה/),mine:has(/התור שלי|מתי התור|ההזמנה שלי|איפה ההזמנה/),q:has(/\?|^(כמה|מה|איפה|מתי|האם|יש|אפשר|איך|אתם)\b/)||/\?/.test(raw)}}
const newState=()=>({step:null,d:{},cart:[],human:false,last:null,name:null});
const menu=B=>B.mode==='order'?[['book','להזמין'],['prices','התפריט'],['hours','שעות'],['addr','כתובת'],['agent','לדבר עם נציג']]:[['book',B.bookLabel],['prices','מחירון'],['hours','שעות'],['addr','כתובת'],['agent','לדבר עם נציג']];
const total=(B,st)=>st.cart.reduce((a,c)=>a+num(B.prices[c.i].p)*c.q,0);
const cartText=(B,st)=>st.cart.map(c=>`${c.q} × ${B.prices[c.i].n}: ${num(B.prices[c.i].p)*c.q} ₪`).join('\n');
function greet(B,now){const h=now.getHours();return`${h<5?'לילה טוב':h<12?'בוקר טוב':h<17?'צהריים טובים':'ערב טוב'}, כאן המענה האוטומטי של ${B.name}.\nאפשר לכתוב חופשי, ואפשר לעבור לנציג בכל רגע.`}

function respond(B,db,st,raw,id,now){
 const out=[],say=(t,o)=>{out.push({t,o:o||[]})};
 const done=()=>out;
 if(!B.on){db.leads.unshift({q:raw,why:'הבוט כבוי',at:+now});return done()}
 if(st.human){if(id==='menu'||/^תפריט$/.test(clean(raw))){st.human=false;say('חזרתי. במה אפשר לעזור?',menu(B));return done()}db.leads.unshift({q:raw,why:'ממתין לתשובה שלכם',at:+now});return done()}
 const x=read(B,id&&id!=='text'?'':raw,now,st.step==='day'||st.step==='time');
 const mine=()=>db.bookings.find(b=>b.me&&b.status!=='no'&&(b.kind==='order'||b.day>=ymd(now)));
 const reset=()=>{st.step=null;st.d={};st.cart=[]};
 const agent=()=>{reset();st.human=true;db.leads.unshift({q:raw,why:'ביקשו נציג',at:+now});say(`העברתי ל${B.name}, ויענו לך כאן.\n${isOpen(B,now)?(B.tel?`דחוף? ${B.tel}\n`:''):'עכשיו סגור, אז התשובה תגיע כשנפתח.\n'}אפשר לכתוב כבר עכשיו במה מדובר.`,[['menu','לחזור לבוט']])};
 const label=b=>b.kind==='order'?b.text:`${b.svc}, ${dayName(b.day,now)} ב-${hm(b.t)}`;
 // ---- information, also in the middle of an order
 function info(){const p=[],f=faq(B,raw);
  if(x.now)p.push(openState(B,now));else if(x.hours&&!x.book)p.push(hoursText(B)+(B.note?'\n'+B.note:''));
  if(x.addr)p.push(B.addr?`הכתובת: ${B.addr}.`:'את הכתובת עוד לא קיבלתי. אפשר לבקש נציג.');
  let its=x.items;if(!its.length&&st.last!==null&&(x.price||x.dur)&&/(^|\s)(זה|הוא|היא)(\s|$|[?])/.test(x.t))its=[st.last];
  if(x.dur&&its.length&&B.mode!=='order'&&!x.price)p.push(its.map(i=>`${B.prices[i].n}: ${dur(B.prices[i].d)}.`).join('\n'));
  else if(f&&!(x.price&&its.length))p.push(f.a);
  if(x.price)p.push(its.length?its.map(i=>`${B.prices[i].n}: ${money(B.prices[i].p)}${B.mode==='order'?'':', '+dur(B.prices[i].d)}`).join('\n'):list());
  if(its.length===1)st.last=its[0];return p}
 const list=()=>B.prices.filter(p=>p.n.trim()).map(p=>`${p.n}: ${money(p.p)}`).join('\n')||'המחירון יעודכן בקרוב.';
 // ---- appointments
 const D=()=>B.prices[st.d.i].d;
 function pick(l,want,part){let r=l.filter(m=>inPart(m,part));if(!r.length)r=l;if(want!=null)return[...r].sort((a,b)=>Math.abs(a-want)-Math.abs(b-want)).slice(0,4).sort((a,b)=>a-b);if(r.length<6)return r;return[0,1,2,3,4].map(i=>r[Math.round(i*(r.length-1)/4)])}
 function fix(v,day){const h=H(B,day);if(v==null||!h)return v;if(v<mins(h[0])&&v<720)return v+720;return v}
 function next(pre){pre=pre||[];const d=st.d,put=(t,o)=>say([...pre,t].filter(Boolean).join('\n\n'),[...o,['stop','ביטול']]);
  if(d.i==null){st.step='svc';return put(B.ask,B.prices.map((p,i)=>['svc:'+i,p.n]).filter(o=>o[1].trim()).slice(0,6))}
  if(!d.day){st.step='day';return put(`${B.prices[d.i].n}, ${money(B.prices[d.i].p)}. לאיזה יום?`,nextDays(B,db,D(),now,4).map(k=>['day:'+k,dayName(k,now)]))}
  if(d.t==null){const l=slots(B,db,d.day,D(),now,d.move),n=dayName(d.day,now);
   if(!l.length){const c=!H(B,d.day);d.day=null;st.step='day';return put(`${n} ${c?'סגור':'אין יותר מקום'}. הימים הקרובים שיש בהם מקום:`,nextDays(B,db,D(),now,4).map(k=>['day:'+k,dayName(k,now)]))}
   const w=fix(d.want,d.day);if(w!=null&&l.includes(w)){d.t=w;d.want=null;pre.push(`${n} ב-${hm(w)} פנוי.`);return next(pre)}
   st.step='time';const s=pick(l,w,d.part),miss=d.part&&!l.some(m=>inPart(m,d.part));d.want=null;
   const h=H(B,d.day);return put(w!=null?(w<mins(h[0])||w+D()>mins(h[1])?`${n} פתוח ${h.join('-')}. הכי קרוב שיש:`:`${n} ב-${hm(w)} לא פנוי. הכי קרוב שיש:`):miss?`${n} אין מקום בשעות שביקשת. מה שכן פנוי:`:`${n} פנוי בשעות האלה. מה מתאים?`,s.map(m=>['slot:'+m,hm(m)]))}
  if(B.extra&&!d.extra){st.step='extra';return put(B.extra,[])}
  if(!d.name&&!st.name){st.step='name';return put('על איזה שם לרשום?',[])}
  d.name=d.name||st.name;st.step='confirm';
  return put(`לסיכום:\n${B.prices[d.i].n}, ${money(B.prices[d.i].p)}\n${dayName(d.day,now)} ב-${hm(d.t)}\n${d.extra?d.extra+'\n':''}על שם ${d.name}\n\nלשלוח לאישור?`,[['ok','כן, לשלוח'],['time','שעה אחרת']])}
 // ---- food orders
 function addItems(){let n=0;const unclear=[];
  for(const part of clean(raw).split(/,|\+|\n|\s+ו(?=[\u05d0-\u05ea\d])|\s+עם\s+|\s+גם\s+/)){const f=findItems(B,part);if(!f.length)continue;if(f.length>1){unclear.push(f);continue}
   const w=part.split(/\s+/).map(a=>NUM[a]||NUM[a.replace(/^ו/,'')]).find(Boolean),g=part.match(/(?:^|\s)(\d{1,2})(?=\s|$)/),q=Math.min(20,g?+g[1]:w||1),c=st.cart.find(a=>a.i===f[0]);if(!q)continue;
   if(c)c.q=Math.min(20,c.q+q);else st.cart.push({i:f[0],q});n++}
  return{n,unclear:unclear[0]}}
 function nextOrder(pre){pre=pre||[];const d=st.d,put=(t,o)=>say([...pre,t].filter(Boolean).join('\n\n'),[...o,['stop','ביטול']]);
  if(!st.cart.length||!d.done){st.step='cart';return put(st.cart.length?`${cartText(B,st)}\nסך הכול: ${total(B,st)} ₪\n\nעוד משהו?`:B.ask,[...(st.cart.length?[['done','זה הכול']]:[]),...B.prices.map((p,i)=>['add:'+i,p.n]).filter(o=>o[1].trim()&&!st.cart.some(c=>'add:'+c.i===o[0])).slice(0,5)])}
  if(!d.ship){st.step='ship';return put(`משלוח או איסוף? משלוח עולה ${B.fee} ₪.`,[['ship:1','משלוח'],['ship:0','איסוף עצמי']])}
  if(d.ship==='1'&&total(B,st)<B.min){d.done=false;d.ship=null;st.step='cart';return put(`משלוח אפשרי מ-${B.min} ₪, וכרגע יש ${total(B,st)} ₪. להוסיף משהו, או לעבור לאיסוף?`,[['pick','איסוף עצמי'],...B.prices.map((p,i)=>['add:'+i,p.n]).slice(0,4)])}
  if(d.ship==='1'&&!d.addr){st.step='addr';return put('לאיזו כתובת? כולל קומה ודירה.',[])}
  if(!d.name&&!st.name){st.step='name';return put('על איזה שם?',[])}
  d.name=d.name||st.name;st.step='confirm';const s=total(B,st)+(d.ship==='1'?+B.fee:0);
  return put(`לסיכום:\n${cartText(B,st)}\n${d.ship==='1'?`משלוח אל ${d.addr}: ${B.fee} ₪`:'איסוף עצמי'}\nסך הכול: ${s} ₪\nעל שם ${d.name}${isOpen(B,now)?'':'\n\n'+openState(B,now)+' ההזמנה תחכה לפתיחה.'}\n\nלשלוח?`,[['ok','כן, לשלוח'],['more','להוסיף משהו']])}
 const go=p=>B.mode==='order'?nextOrder(p):next(p);
 function commit(){const d=st.d;st.name=d.name;let b;
  if(B.mode==='order')b={kind:'order',svc:'הזמנה',text:cartText(B,st),sum:total(B,st)+(d.ship==='1'?+B.fee:0),addr:d.ship==='1'?d.addr:'איסוף עצמי',name:d.name};
  else{if(!slots(B,db,d.day,D(),now,d.move).includes(d.t)){d.t=null;return next(['השעה הזאת נתפסה בינתיים.'])}
      b={kind:'slot',svc:B.prices[d.i].n,i:d.i,day:d.day,t:d.t,dur:D(),name:d.name,extra:d.extra||'',from:d.move||null}}
  Object.assign(b,{id:'b'+(++db.n),me:true,status:'new',at:+now});db.bookings.unshift(b);reset();if(B.auto){const m=decide(B,b,true,now,db);say(m.t,m.o)}else say(`נשלח. אעדכן אותך כאן ברגע ש${B.name} יאשרו.`,[])}
 // ---- buttons
 if(id&&id!=='text'){const[k,v]=[id.split(':')[0],id.slice(id.indexOf(':')+1)];
  const bad=(k==='svc'||k==='add')&&!(B.prices[+v]&&B.prices[+v].n.trim())||(k==='add'||k==='ship'||k==='done'||k==='more'||k==='pick')!==(B.mode==='order')&&/^(svc|day|slot|time|add|ship|done|more|pick)$/.test(k)||k==='day'&&!/^\d{4}-\d\d-\d\d$/.test(v)||/^(day|slot|time)$/.test(k)&&st.d.i==null||k==='slot'&&(!st.d.day||!slots(B,db,st.d.day,B.prices[st.d.i].d,now,st.d.move).includes(+v))||k==='ship'&&!/^[01]$/.test(v)||/^(ship|done|more|pick)$/.test(k)&&!st.cart.length||k==='ok'&&st.step!=='confirm';
  if(bad){if(st.step){say('הכפתור הזה כבר לא בתוקף.');B.mode==='order'?nextOrder():next()}else say('הכפתור הזה כבר לא בתוקף. במה אפשר לעזור?',menu(B));return done()}
  if(k==='menu'){reset();say('במה אפשר לעזור?',menu(B));return done()}
  if(k==='stop'){reset();say('בסדר, ביטלתי. במה עוד אפשר לעזור?',menu(B));return done()}
  if(k==='agent'){agent();return done()}
  if(k==='prices'){say(list(),[['book',B.mode==='order'?'להזמין':B.bookLabel],['menu','עוד אפשרויות']]);return done()}
  if(k==='hours'){say(hoursText(B)+'\n\n'+openState(B,now).replace(/^כן, /,'')+(B.note?'\n'+B.note:''),menu(B).filter(o=>o[0]!=='hours'));return done()}
  if(k==='addr'){say(B.addr?`הכתובת: ${B.addr}.`:'את הכתובת עוד לא קיבלתי. אפשר לבקש נציג.',menu(B).filter(o=>o[0]!=='addr'));return done()}
  if(k==='book'){reset();go();return done()}
  if(k==='come'){const b=mine();if(b)b.sure=true;say('מצוין, נתראה.',[]);return done()}
  if(k==='move'){const b=mine();reset();const at=b?B.prices.findIndex(p=>p.n===b.svc):-1;if(b&&b.kind==='slot'&&at>=0){st.d={i:at,move:b.id,name:b.name,extra:b.extra};next(['נמצא זמן אחר.'])}else say('אין תור פעיל לשינוי.',menu(B));return done()}
  if(k==='drop'){const b=mine();if(b){b.status='no';b.by='הלקוח ביטל';say(`בוטל: ${label(b)}.`,menu(B))}else say('אין משהו פעיל לבטל.',menu(B));return done()}
  if(k==='keep'){say('השארתי הכול כמו שהיה.',menu(B));return done()}
  if(k==='svc'){st.d.i=+v;st.last=+v;st.d.t=null;next();return done()}
  if(k==='day'){st.d.day=v;st.d.t=null;st.d.i==null?next():next();return done()}
  if(k==='slot'){st.d.t=+v;next();return done()}
  if(k==='time'){st.d.t=null;st.d.part=null;next();return done()}
  if(k==='add'){const c=st.cart.find(a=>a.i===+v);c?c.q++:st.cart.push({i:+v,q:1});st.d.done=false;nextOrder();return done()}
  if(k==='done'){st.d.done=true;nextOrder();return done()}
  if(k==='more'){st.d.done=false;nextOrder();return done()}
  if(k==='pick'){st.d.done=true;st.d.ship='0';nextOrder();return done()}
  if(k==='ship'){st.d.ship=v;nextOrder();return done()}
  if(k==='ok'&&st.step==='confirm'){commit();return done()}
  say('במה אפשר לעזור?',menu(B));return done()}
 // ---- free text
 if(x.agent){agent();return done()}
 if(x.stop){const a=st.step;reset();say(a?'בסדר, ביטלתי. במה עוד אפשר לעזור?':'במה אפשר לעזור?',menu(B));return done()}
 if(!st.step&&(x.cancel||x.move||x.mine)){const b=mine();if(!b){say('לא מצאתי אצלי משהו פעיל על המספר הזה.',menu(B));return done()}
  const at=B.prices.findIndex(p=>p.n===b.svc);if(x.move&&b.kind==='slot'&&at>=0){st.d={i:at,move:b.id,name:b.name,extra:b.extra,day:x.day,want:x.time.v,part:x.time.part};next();return done()}
  if(x.cancel){say(`לבטל את זה?\n${label(b)}`,[['drop','כן, לבטל'],['keep','לא, להשאיר']]);return done()}
  say(`${label(b)}\n${b.status==='new'?'עדיין מחכה לאישור.':'מאושר.'}`,b.kind==='slot'?[['move','לשנות'],['cancelq','לבטל']].map(o=>o[0]==='cancelq'?['drop','לבטל']:o):[]);return done()}
 if(st.step){const d=st.d,s=st.step;
  if(s==='confirm'&&x.yes){commit();return done()}
  const nm=s==='confirm'&&raw.match(/^(?:בעצם )?על שם\s+([^\d]{2,30})$/);if(nm){d.name=nm[1].trim();go();return done()}
  if(B.mode==='order'){
   if(s==='cart'||s==='confirm'){
    if(/תוריד|להוריד|תורידו|בלי|בלעדי/.test(x.t)&&x.items.length){st.cart=st.cart.filter(c=>!x.items.includes(c.i));d.done=false;nextOrder(['הורדתי.']);return done()}
    if(!x.price){const a=addItems();if(/משלוח/.test(x.t))d.ship='1';if(/איסוף/.test(x.t))d.ship='0';if(a.n&&!a.unclear){d.done=false;nextOrder();return done()}if(a.unclear){say('איזה מהם?',a.unclear.map(i=>['add:'+i,B.prices[i].n]));return done()}}
    if(/זהו|זה הכל|זה הכול|סיימתי|מספיק/.test(x.t)||x.no){d.done=st.cart.length>0;nextOrder();return done()}}
   if(s==='ship'&&/משלוח|איסוף|אאסוף|לאסוף/.test(x.t)){d.ship=/משלוח/.test(x.t)?'1':'0';nextOrder();return done()}
  }else{let ch=false;
   if(['svc','day','time','confirm'].includes(s)&&!x.price&&!x.dur){
    if(x.items.length===1&&(s==='svc'||x.items[0]!==d.i)){d.i=x.items[0];st.last=d.i;ch=true;if(s!=='svc'){if(d.t!=null)d.want=d.t;d.t=null}}
    else if(x.items.length>1&&s==='svc'){say('איזה מהם?',x.items.map(i=>['svc:'+i,B.prices[i].n]).concat([['stop','ביטול']]));return done()}
    if(x.day){d.day=x.day;d.t=null;ch=true}
    let v=x.time.v;const bare=x.t.match(/^(\d{1,2})$/);if(v==null&&bare&&s==='time'&&+bare[1]<24)v=+bare[1]*60;
    if(v!=null){d.want=v;d.t=null;ch=true}else if(x.time.part&&!/טוב/.test(x.t)){d.part=x.time.part;d.t=null;ch=true}
    if(ch){next();return done()}}}
  const p=info();if(p.length&&!(s==='addr'&&!x.q)){go(p);return done()}
  if(s==='addr'&&/[\u05d0-\u05ea]{2}/.test(raw)){d.addr=raw.trim().replace(/^(לכתובת|הכתובת|לרחוב)\s*:?\s*/,'');nextOrder();return done()}
  if(s==='extra'&&!x.q&&raw.trim().length>1){d.extra=raw.trim();next();return done()}
  if(s==='name'&&!x.q){const n=raw.replace(/^(שמי|השם שלי|השם|קוראים לי|על שם|אני)\s+/,'').replace(/[\d\-+]{7,}/g,'').replace(/[,.!]/g,'').trim();if(/[\u05d0-\u05eaa-z]{2}/i.test(n)&&n.split(/\s+/).length<5){d.name=n;go();return done()}}
  go([x.thx?'בשמחה.':'את זה לא הבנתי.']);return done()}
 // ---- new request
 const p=info(),wants=x.book||(x.items.length&&(x.day||x.time.v!=null||x.time.part));
 if(B.mode==='order'){if((x.items.length&&!x.price&&!(p.length&&x.q&&!x.book))||(x.book&&!p.length)){reset();const a=addItems(),m=raw.match(/משלוח ל(?:רחוב |כתובת )?([^,?\d]{2,25}\d{1,3}[^?]*)/);if(/משלוח/.test(x.t))st.d.ship='1';if(/איסוף/.test(x.t))st.d.ship='0';if(m)st.d.addr=m[1].trim();if(a.unclear){st.step='cart';say('איזה מהם?',a.unclear.map(i=>['add:'+i,B.prices[i].n]).concat([['stop','ביטול']]));return done()}nextOrder();return done()}}
 else if(wants||(x.items.length&&!p.length)){reset();st.d={i:x.items.length===1?x.items[0]:null,day:x.day,want:x.time.v,part:x.time.part};
  if(st.d.i==null&&!x.items.length&&st.last!==null&&/(^|\s)(לזה|אליו|אליה)(\s|$)/.test(x.t))st.d.i=st.last;if(st.d.i!=null)st.last=st.d.i;
  if(x.items.length>1){st.step='svc';say([...p,'על מה לקבוע?'].join('\n\n'),x.items.map(i=>['svc:'+i,B.prices[i].n]).concat([['stop','ביטול']]));return done()}
  next(p);return done()}
 if(p.length){say(p.join('\n\n'),menu(B).filter(o=>!((x.price&&o[0]==='prices')||(x.addr&&o[0]==='addr')||((x.hours||x.now)&&o[0]==='hours'))).map(o=>o[0]==='book'&&st.last!=null&&x.items.length===1?(B.mode==='order'?['add:'+st.last,'להזמין '+B.prices[st.last].n]:['svc:'+st.last,B.bookLabel]):o));return done()}
 if(x.hi&&x.t.length<22){say('שלום! במה אפשר לעזור?',menu(B));return done()}
 if(x.thx){say('בשמחה. אפשר לכתוב לי בכל שעה.',[]);return done()}
 if(x.yes||x.no||words(raw).length<2&&!x.q){say('לא בטוח שהבנתי. אפשר לכתוב במשפט, או לבחור:',menu(B));return done()}
 db.unknown.unshift({id:'u'+(++db.n),q:raw,at:+now});say(`על זה אין לי תשובה בטוחה, ואני לא רוצה לנחש. העברתי את השאלה ל${B.name}, והתשובה תגיע לכאן.`,menu(B));return done()}

function decide(B,b,ok,now,db){b.status=ok?'ok':'no';const old=b.from&&db&&db.bookings.find(o=>o.id===b.from&&o.status!=='no');if(old){if(ok){old.status='no';old.by='הוחלף בתור אחר'}else return{t:`לצערנו השעה החדשה לא מסתדרת. התור המקורי נשאר: ${old.svc}, ${dayName(old.day,now)} ב-${hm(old.t)}.`,o:[['move','שעה אחרת'],['agent','לדבר עם נציג']]}}if(!ok)return b.kind==='order'?{t:'לצערנו אי אפשר להכין את ההזמנה כרגע. סליחה על זה.',o:[['agent','לדבר עם נציג']]}:{t:`לצערנו ${dayName(b.day,now)} ב-${hm(b.t)} לא מסתדר. למצוא שעה אחרת?`,o:[['svc:'+b.i,'כן, שעה אחרת'],['agent','לדבר עם נציג']]};
 return b.kind==='order'?{t:`ההזמנה אושרה ונכנסה להכנה.\n${b.addr==='איסוף עצמי'?`מוכנה לאיסוף בעוד כ-${B.prep||20} דקות, ${B.addr}.`:`המשלוח יגיע בעוד כ-${B.eta||40} דקות.`}\nסך הכול: ${b.sum} ₪`,o:[]}:{t:`אושר: ${b.svc}, ${dayName(b.day,now)} ב-${hm(b.t)}.\n${B.addr?`הכתובת: ${B.addr}.\n`:''}צריך לשנות? פשוט לכתוב לי.`,o:[]}}
const remind=(B,b,now)=>({t:`תזכורת מ${B.name}: ${b.svc}, ${dayName(b.day,now)} ב-${hm(b.t)}.\nמגיעים?`,o:[['come','כן, מגיעים'],['move','לשנות שעה'],['drop','לבטל']]});
root.Bot={H,openState,hoursText,respond,decide,remind,newState,greet,menu,hm,mins,ymd,toDate,addDays,dayName,money,slots,DAYS};
})(typeof globalThis!=='undefined'?globalThis:self);
