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
// Quotes go, "היייי" becomes "הי", and 16.30 becomes 16:30 (but 29.12 stays a date)
const clean=s=>String(s).toLowerCase().replace(/['"׳״`’]/g,'').replace(/[־–—]/g,'-').replace(/([א-ת])\1{2,}/g,'$1').replace(/(^|[^\d./])(\d{1,2})\.(\d{2})(?![\d./])/g,(m,p,a,b)=>+a<24&&+b<60&&(+b>12||+b===0)?p+a+':'+b:m).trim();
const words=s=>clean(s).replace(/[^\u05d0-\u05eaa-z0-9]+/g,' ').trim().split(' ').filter(Boolean).map(w=>w.replace(/[םןךףץ]/g,c=>FIN[c]));
const stem=w=>{const r=w.replace(/(יות|ית|ות|ימ|ה|ת)$/,'');return r.length>=3?r:w};
function lev(a,b){if(Math.abs(a.length-b.length)>2)return 9;if(a.length===b.length){const x=[...a].findIndex((c,i)=>c!==b[i]);if(x>=0&&a[x]===b[x+1]&&a[x+1]===b[x]&&a.slice(x+2)===b.slice(x+2))return 1}let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));p=c}return p[b.length]}
// Does the customer's word w mean the known word k? Allows prefixes, plurals and a typo.
const swapped=(a,b)=>{const x=[...a].findIndex((c,i)=>c!==b[i]);return x>=0&&a[x]===b[x+1]&&a[x+1]===b[x]&&a.slice(x+2)===b.slice(x+2)};
const EXACT=new Set(words('שלום תודה היום אפשר לקבוע מחיר לשלוח'));
function same(w,k){if(EXACT.has(w))return w===k;const v=[w];let x=w;for(let i=0;i<2&&/^[והבלכמש]/.test(x)&&x.length>2;i++){x=x.slice(1);v.push(x)}
 return v.some(a=>a===k||(a.length>3&&k.length>3&&stem(a)===stem(k))||(k.length>=6&&a.length>=5&&lev(a,k)<=(k.length>=8?2:1))||(k.length===5&&a.length===5&&swapped(a,k)))}
// Barbershop slang. "Fade" is a haircut, unless the owner sells it as its own service
const slang=(B,s)=>{const n=B.prices.map(p=>clean(p.n)).join(' ');return !/תספורת/.test(n)||/פייד/.test(n)?s:s.replace(/(^|[^\u05d0-\u05ea])(ו?)(?:(?:סקין|לואו|מיד|היי)[ -])?(?:פייד|דגרדה)(?=$|[^\u05d0-\u05ea])/g,'$1$2תספורת').replace(/תספורת( ו?תספורת)+/g,'תספורת').replace(/(^|[^\u05d0-\u05ea])להסתפר(?=$|[^\u05d0-\u05ea])/g,'$1לקבוע תספורת')};
function findItems(B,text){const W=words(text),all=B.prices.map(p=>words(p.n)),cnt={};all.flat().forEach(k=>cnt[k]=(cnt[k]||0)+1);
 const sc=all.map((ks,i)=>({i,s:ks.filter(k=>k.length>1&&W.some(w=>same(w,k))).reduce((a,k)=>a+(cnt[k]>1||/^(טיפול|החלפת|בדיקה|לפני|גדול|גדולה|עיצוב)$/.test(k)?1:3),0)}));
 const m=Math.max(0,...sc.map(a=>a.s));if(!m)return[];const l=sc.filter(a=>a.s===m).map(a=>a.i);
 // "Haircut" when the list also has "kids haircut": the one whose whole name was said wins
 const full=l.filter(i=>all[i].every(k=>W.some(w=>same(w,k))));if(l.length>1&&full.length===1)return full;
 const h=l.filter(i=>W.some(w=>same(w,all[i][0])));return h.length===1?h:l}
// Several services in one sentence. "sure" means the customer named each one, not that we could not tell them apart
function findMany(B,text){const out=[],T=words(text);
 // "Haircut and beard" sold as one service must not be read as two
 const pair=B.prices.map((p,i)=>[i,words(p.n)]).filter(([,k])=>k.length===2&&/^ו./.test(k[1])&&T.some((w,j)=>same(w,k[0])&&T.slice(j+1,j+3).some(v=>same(v,k[1])||same(v,k[1].slice(1)))));if(pair.length===1)return{l:[pair[0][0]],sure:false};
 for(const part of clean(text).split(/,|\+|\n|\s+ו(?=[\u05d0-\u05ea])|\s+גם\s+/)){const f=findItems(B,part);if(f.length===1&&!out.includes(f[0]))out.push(f[0])}return out.length?{l:out,sure:out.length>1}:{l:findItems(B,text),sure:false}}
const money=p=>/^\d+$/.test(String(p).trim())?p+' ₪':(p||'לפי בדיקה');
const num=p=>Number((String(p).match(/\d+/)||[0])[0]);
const dur=d=>d===30?'כחצי שעה':d<60?`כ-${d} דקות`:d===60?'כשעה':d===90?'כשעה וחצי':d===120?'כשעתיים':`כ-${+(d/60).toFixed(1)} שעות`;
const NUM={'אחת':1,'אחד':1,'שתיים':2,'שתי':2,'שני':2,'שניים':2,'שלוש':3,'שלושה':3,'ארבע':4,'ארבעה':4,'חמש':5,'חמישה':5};
const HR={'אחת עשרה':11,'שתים עשרה':12,'אחת':1,'שתיים':2,'שלוש':3,'ארבע':4,'חמש':5,'שש':6,'שבע':7,'שמונה':8,'תשע':9,'עשר':10};
const MON={'ינואר':1,'פברואר':2,'מרץ':3,'מרס':3,'אפריל':4,'מאי':5,'יוני':6,'יולי':7,'אוגוסט':8,'ספטמבר':9,'אוקטובר':10,'נובמבר':11,'דצמבר':12},MONS=Object.keys(MON).join('|');
const theDate=(d,mo,now)=>{if(!(d>0&&d<32&&mo>0&&mo<13))return null;let y=now.getFullYear();if(new Date(y,mo-1,d)<addDays(now,0))y++;const r=new Date(y,mo-1,d);return r.getDate()===d?ymd(r):null};
const nextSunday=now=>addDays(now,7-now.getDay());
function dayOf(t,now,loose){let m;
 if(/מחרתיים/.test(t))return ymd(addDays(now,2));if(/(^|\s)[ולמ]?מחר(\s|$|[?,.!])/.test(t))return ymd(addDays(now,1));if(/(^|\s)[ולמ]?היום(\s|$|[?,.!])/.test(t))return ymd(now);
 if(m=t.match(new RegExp('(\\d{1,2})\\s?-?\\s?[בל]?-?('+MONS+')'))){const r=theDate(+m[1],MON[m[2]],now);if(r)return r}
 if(m=t.match(/(?:^|\s|ב|ל|-)(\d{1,2})[./](\d{1,2})(?:[./]\d{2,4})?(?=\s|$|[?,!])/)){const r=theDate(+m[1],+m[2],now);if(r)return r}
 if(m=t.match(/(?:בעוד|עוד) (\d{1,2}|יומיים|שבועיים|שבוע)( ימים)?(?=\s|$|[?,.])/)){const n=m[1]==='יומיים'?2:m[1]==='שבוע'?7:m[1]==='שבועיים'?14:m[2]?+m[1]:0;if(n)return ymd(addDays(now,n))}
 const nextWeek=/שבוע הבא|הבא(?=\s|$|[?,.])/.test(t);let i=-1;
 for(let k=0;k<7;k++)if(new RegExp((loose?'(?:^|\\s)(?:ביום |ליום |יום )?[בל]?':'(?:^|\\s)(?:(?:ב|ל|ו|ש)?יום |[בל])')+DAYS[k]+'(?=\\s|$|[?,.!])').test(t))i=k;
 if(i<0&&(m=t.match(/(?:^|\s)[בל]?יום ([אבגדהוש])(?=\s|$|[?,.!])/)))i='אבגדהוש'.indexOf(m[1]);
 return i<0?null:ymd(nextWeek?addDays(nextSunday(now),i):addDays(now,(i-now.getDay()+7)%7))}
const HW=Object.keys(HR).join('|'),NT='(\\d{1,2}:\\d{2}|\\d{1,2}|'+HW+')(\\s?וחצי|\\s?ורבע)?',NE='(?=\\s|$|[?,.!])(?!\\s*(?:פיצ|₪|שקל|דק|אנש|נפש|ימים|פעמ))';
const T1=new RegExp('רבע ל-?\\s?'+NT+NE),T2=new RegExp('(?:בין|מ-?|משעה )\\s?(?:השעות )?'+NT+' ?(?:עד|ל-?|ו-?|-)\\s?'+NT+NE),T3=new RegExp('(?:אחרי|החל מ-?|לא לפני|מאוחר מ-?)\\s?(?:ה?שעה )?(?:ה-?)?'+NT+NE),T3b=new RegExp('(?:^|\\s)מ-?'+NT+' (?:והלאה|ומעלה|ואילך)'),TW=new RegExp('(?:עובדת?|לומדת?|עסוקה?|תפוסה?|בעבודה|בלימודים) עד\\s?(?:ה?שעה )?(?:ה-?)?'+NT+NE),T4=new RegExp('(?:עד|לפני|לא אחרי)\\s?(?:ה?שעה )?(?:ה-?)?'+NT+NE),
 T5=new RegExp('(?:^|\\s)(?:בשעה|לשעה|סביב|בסביבות|ב|ל)\\s?-?\\s?'+NT+NE),T6=/(?:^|\s)(\d{1,2}:\d{2})()(?=\s|$|[?,.!])/,T7=new RegExp('(?:^|\\s)'+NT+'(?= (?:ב?בוקר|בערב|בצהריים|אחרי הצהריים|אחהצ))'),T8=new RegExp('^'+NT+'$');
const tv=(a,b)=>{if(a==null)return null;const[h,m]=HR[a]?[HR[a],0]:a.split(':').map(Number);return h>23||h<1||m>59?null:h*60+(m||0)+(/חצי/.test(b||'')?30:/רבע/.test(b||'')?15:0)};
function timeOf(t,bare){const part=/בוקר/.test(t)&&!/בוקר טוב/.test(t)?'am':/אחרי ה?צהריים|אחהצ|אחר הצהריים/.test(t)?'pm':/בערב|לערב|(^|\s)ערב(?! טוב)/.test(t)?'eve':/צהריים/.test(t)&&!/צהריים טובים/.test(t)?'noon':null;
 const u=t.replace(new RegExp('\\d{1,2}\\s?-?\\s?[בל]?-?('+MONS+')','g'),' ').replace(/\d{1,2}[./]\d{1,2}([./]\d{2,4})?/g,' ').trim(),x={v:null,lo:null,hi:null,part};let m;
 if(m=u.match(T1)){const k=tv(m[1]);x.v=k==null?null:k-15}else if(m=u.match(T2)){x.lo=tv(m[1],m[2]);x.hi=tv(m[3],m[4])}else if(m=u.match(T3)||u.match(T3b))x.lo=tv(m[1],m[2]);else if(m=u.match(TW))x.lo=tv(m[1],m[2]);else if(m=u.match(T4))x.hi=tv(m[1],m[2]);
 else if(m=u.match(T6)||u.match(T5)||u.match(T7)||(bare&&u.match(T8)))x.v=tv(m[1],m[2]);
 x.any=x.v!=null||x.lo!=null||x.hi!=null;return x}
const inPart=(m,p)=>p==='am'?m<720:p==='pm'?m>=930:p==='eve'?m>=1020:p==='noon'?m>=690&&m<960:true;
// With several stations, a time is taken only when all of them are busy at some moment
function full(busy,m,d,cap){const l=busy.filter(b=>m<b.t+b.dur&&b.t<m+d);return l.some(b=>b.all)||l.length>=cap&&[m,...l.map(b=>b.t).filter(t=>t>m)].some(p=>l.filter(b=>b.t<=p&&p<b.t+b.dur).length>=cap)}
function slots(B,db,day,d,now,skip){const h=H(B,day);if(!h)return[];const r=[],a=mins(h[0]),z=mins(h[1]),busy=db.bookings.filter(b=>b.day===day&&b.kind==='slot'&&b.status!=='no'&&b.id!==skip),min=day===ymd(now)?now.getHours()*60+now.getMinutes()+30:0;
 if(day<ymd(now))return[];for(let m=a;m+d<=z;m+=30)if(m>=min&&!full(busy,m,d,Math.max(1,+B.cap||1)))r.push(m);return r}
function dayName(day,now){const k=Math.round((toDate(day)-addDays(now,0))/864e5),d=toDate(day);return k===0?'היום':k===1?'מחר':`יום ${DAYS[d.getDay()]} ${d.getDate()}.${d.getMonth()+1}`}
function nextDays(B,db,d,now,n,from,skip){const r=[],a=from&&from>ymd(now)?toDate(from):now;for(let i=0;i<35&&r.length<n;i++){const k=ymd(addDays(a,i));if(k===skip)continue;if(slots(B,db,k,d,now).length)r.push(k)}return r}
function openState(B,now){const h=H(B,ymd(now)),m=now.getHours()*60+now.getMinutes();if(h&&m>=mins(h[0])&&m<mins(h[1]))return`כן, פתוח עכשיו עד ${h[1]}.`;
 for(let i=0;i<8;i++){const d=addDays(now,i),x=H(B,ymd(d));if(x&&(i||m<mins(x[0])))return`כרגע סגור. נפתחים ${dayName(ymd(d),now)} ב-${x[0]}.`}return'כרגע סגור.'}
const isOpen=(B,now)=>openState(B,now).startsWith('כן');
function hoursText(B){const g=[];B.hours.forEach((h,i)=>{const v=h?h.join('-'):'סגור',l=g[g.length-1];if(l&&l.v===v)l.b=i;else g.push({a:i,b:i,v})});return g.map(x=>(x.a===x.b?DAYS[x.a]:DAYS[x.a]+' עד '+DAYS[x.b])+': '+x.v).join('\n')}
const STOP=new Set(words('אפשר האם יש לכם אתם של את זה עם על אם או גם מה איך כמה אני אנחנו לי שלכם הוא היא לא כן רוצה צריך בבקשה אצלכם להגיע לבוא להביא לקחת קטן קטנה גדול גדולה עושים'));
// Things customers ask every business. The owner answers a topic once, and every way of asking it is covered.
// [id, for whom (a all, b beauty, g garage, o other appointments, f food), the question, how people ask it, an example answer]
const TOPICS=[
['part','a','אפשר לשלם בתשלומים?',/(^|\s)[בל]?תשלומים/,'כן, עד 3 תשלומים באשראי.'],
['pay','a','איך אפשר לשלם?',/אשראי|מזומן|(^|\s)ב?ביט(?=\s|$|[?,.!])|פייבוקס|איך (אפשר )?(לשלם|משלמים)|אמצעי תשלום|אפל פיי|העברה בנקאית|לשלם במקום/,'במזומן, באשראי או בביט.'],
['receipt','a','מקבלים קבלה או חשבונית?',/(^|\s)ו?קבלה(?=\s|$|[?,.!])|חשבונית/,'כן, שולחים קבלה בוואטסאפ.'],
['parking','a','יש חניה?',/(^|\s)[בלוהמ]{0,2}חני{1,2}ה|(^|\s)[בלוהמ]{0,2}חניון|לחנות(?=\s|$|[?,.!])|חונים/,'יש חניה חינם ברחוב.'],
['access','a','המקום נגיש? יש מעלית?',/נגיש|נכים|נכות|כיסא גלגלים|(^|\s)ה?מעלית|מדרגות/,'כן, המקום נגיש ובלי מדרגות.'],
['late','bgo','מה קורה אם מאחרים?',/(^|\s)(ש?אני )?(מאחרת?|מאחרים|אאחר|נאחר|תאחר)(\s|$|[?,.!])|איחור|להתעכב/,'עד 10 דקות זה בסדר. ביותר מזה ייתכן שנצטרך לקצר או לקבוע מחדש.'],
['cancel','bgo','מה מדיניות הביטולים?',/דמי ביטול|מדיניות|קנס|(לבטל|מבטלים|ביטול).{0,25}(תשלום|חינם|כסף|עולה|רגע האחרון)|(עד מתי|כמה זמן).{0,16}לבטל/,'אפשר לבטל בלי תשלום עד 24 שעות לפני.'],
['walkin','bgo','אפשר לבוא בלי לקבוע מראש?',/בלי (לקבוע|תור|הזמנה|תיאום)|ללא (תור|תיאום)|חייבים (לקבוע|תור)|צריך לקבוע מראש/,'עדיף לקבוע מראש, כדי שלא תצטרכו לחכות.'],
['kids','bof','אפשר להגיע עם ילדים?',/(להביא|לבוא|להגיע|מגיעים|באים|באה|בא) .{0,14}(ילד|תינוק|עגלה|הבן שלי|הבת שלי)|(^|\s)עם (ה?ילד|תינוק|עגלה)|כיסא תינוק/,'כן, בשמחה.'],
['dog','a','אפשר להגיע עם כלב?',/כלב|חתול|חיות|חיית מחמד/,'כלבים קטנים מתקבלים בשמחה.'],
['home','bg','אתם מגיעים עד הבית?',/עד הבית|(מגיעים|תגיעו|להגיע|באים|תבואו|טיפול|שירות|אפשר) .{0,14}(הביתה|בבית|לבית|אליי הביתה|בית הלקוח)/,'לא, מקבלים רק במקום.'],
['who','bo','מי מבצע את הטיפול?',/מי (עושה|מטפלת?|יטפל|תטפל|מבצעת?|מקבלת?)|אצל מי/,'בעלת העסק בעצמה.'],
['exp','bgo','מה הניסיון שלכם?',/(^|\s)ה?ניסיון|תעודה|תעודות|מוסמכ|הסמכה|כמה שנים/,'מעל 5 שנים, עם תעודה מקצועית.'],
['men','b','מקבלים גם גברים?',/לגבר(?=\s|$|[?,.!])|גברים/,'כן, גם גברים.'],
['age','b','מאיזה גיל אפשר?',/מאיזה גיל|מגיל|(^|\s)(בת|בן) \d{1,2}(?=\s|$|[?,.!])|נערות|נוער|קטינ/,'מגיל 16, ומתחת לזה עם אישור הורה.'],
['last','b','כמה זמן זה מחזיק?',/מחזיק|(כמה זמן|כמה) .{0,12}(נשאר|יישאר)|כל כמה זמן/,'לק ג׳ל מחזיק בדרך כלל שבועיים עד שלושה.'],
['pain','b','זה כואב?',/כואב|כאב/,'לא, הטיפול לא אמור לכאוב. אם משהו לא נעים, עוצרים.'],
['prep','bo','צריך להתכונן או להביא משהו?',/להתכונן|הכנה לפני|מה (צריך |עלי[יי]? )?להביא|צריך להביא|לפני הטיפול/,'לא צריך כלום, רק להגיע בזמן.'],
['after','b','מה אסור אחרי הטיפול?',/אחרי הטיפול|(אסור|מותר) .{0,20}(אחרי|לעשות)|להתקלח/,'עדיף להימנע ממים חמים בשעתיים הראשונות.'],
['colors','b','איזה צבעים ודוגמאות יש?',/(^|\s)(ב?צבעים|גוונים|גוון|ורודה?|אדומה?|שחורה?|ניוד|פרנץ|בייבי בומר|עיטור|ציורים?|ציור|דוגמאות|קישוטים)(?=\s|$|[?,.!])|איזה צבע/,'יש מעל 100 גוונים, כולל פרנץ׳ וציורים עדינים.'],
['clean','b','הכלים מחוטאים?',/סטרילי|חיטוי|מחוטא|היגיינ|מעקר|חד פעמי/,'כן, כל הכלים עוברים חיטוי בין לקוחות.'],
['brand','b','באיזה חומרים אתם משתמשים?',/איזה (חומר|מוצר|מותג|חברה)|חומרים/,'חומרים מקצועיים ומאושרים.'],
['fix','bg','יש אחריות או תיקון?',/אחריות|תיקון (ל?ציפורן|חינם)|אם (זה )?(נשבר|יורד|מתקלף|נופל)|מתקלף|יורד לי/,'תיקון חינם תוך שבוע.'],
['replace','g','יש רכב חלופי?',/רכב חלופי|רכב חליפי|אוטו חלופי/,'יש רכב חלופי, בתיאום מראש.'],
['tow','g','יש לכם גרר?',/גרר|גוררים|לגרור|גרירה/,'יש, אפשר להתקשר ונשלח גרר.'],
['wait','g','צריך להשאיר את הרכב או שאפשר לחכות?',/להשאיר (את )?ה?(רכב|אוטו)|לחכות (במקום|אצלכם|שם)|אפשר לחכות/,'בטיפול קצר אפשר לחכות אצלנו. בטיפול ארוך עדיף להשאיר.'],
['cars','g','באיזה רכבים אתם מטפלים?',/איזה (סוגי )?רכבים|(מטפלים|עובדים) (גם )?(ב|על|עם) ?.{0,12}(רכב|היברידי|חשמלי|דיזל|יונדאי|טויוטה|מאזדה|קיה|סקודה)|היברידי|רכב חשמלי/,'בכל סוגי הרכבים הפרטיים, כולל היברידיים.'],
['parts','g','החלקים מקוריים?',/חלקים|חלפים|מקורי/,'מקוריים או תחליפיים, לפי מה שתבחרו.'],
['quote','g','נותנים הצעת מחיר לפני התיקון?',/הצעת מחיר|לפני התיקון|לפני שמתקנים|מתקשרים לפני/,'תמיד. לא מתחילים בלי אישור שלכם.'],
['kosher','f','האוכל כשר?',/כשר/,'כן, עם תעודת כשרות.'],
['gluten','f','יש ללא גלוטן?',/גלוטן|צליאק/,'אין כרגע מנות ללא גלוטן.'],
['vegan','f','יש מנות טבעוניות?',/טבעונ|צמחונ/,'כן, יש כמה מנות טבעוניות.'],
['area','f','לאן אתם שולחים?',/לאן .{0,10}(שולחים|מגיעים|משלוח)|(שולחים|מגיעים|משלוח(ים)?|עושים משלוח) (גם )?ל(?!י|כם)[א-ת]/,'לכל העיר וליישובים הקרובים.'],
['seat','f','אפשר לשבת במקום?',/לשבת|מקומות ישיבה|לאכול במקום|להזמין שולחן|שולחן/,'כן, יש כמה שולחנות.'],
['event','f','אתם עושים אירועים או מגשים?',/אירוע|מגשים|מגש|קייטרינג|יום הולדת/,'כן, בתיאום מראש.'],
['spicy','f','זה חריף? אפשר לשנות?',/חריף|חריפה/,'אפשר לבקש בלי חריף.'],
['deal','a','יש הנחות או מבצעים?',/הנחה|הנחות|מבצע|קופון|להוזיל|חיילת|לחיילים|סטודנטיות|כרטיסי(י)?ה|יותר זול/,'כרגע אין מבצע.'],
['gift','bof','יש שובר מתנה?',/גיפט|שובר|מתנה/,'כן, אפשר לקנות שובר במקום.'],
['insta','a','יש אינסטגרם או תמונות?',/אינסטגרם|אינסטה|פייסבוק|טיקטוק|תמונות|יש לכם אתר/,'כן, באינסטגרם: @'],
['branch','a','יש עוד סניפים?',/סניף|סניפים/,'לא, רק כאן.'],
['city','a','באיזו עיר אתם?',/ב?איז(ה|ו)? (עיר|ישוב|יישוב|אזור)(?=\s|$|[?,.!])/,'']];
const kindOf=B=>B.mode==='order'?'f':B.kind==='garage'||!B.kind&&/רכב/.test(B.ask||'')?'g':B.kind==='other'?'o':'b';
const topics=B=>{const k=kindOf(B);return TOPICS.filter(t=>t[1]==='a'||t[1].includes(k)).map(t=>({id:t[0],q:t[2],ex:t[4]}))};
function topicOf(B,text){const t=clean(text),k=kindOf(B);const h=TOPICS.find(a=>(a[1]==='a'||a[1].includes(k))&&a[3].test(t));return h?h[0]:null}
// An answer the owner wrote: by topic, or by the words of one specific question
function faq(B,text){const id=B.faq.some(f=>f.t)&&topicOf(B,text),T=id&&B.faq.find(f=>f.t===id&&f.a.trim()),S=faqWords(B,text);return S&&(!T||S.exact>1)?S.f:T||null}
function faqWords(B,text){const W=words(text);let best=null,bs=0;let ex=0;for(const f of B.faq){if(f.t||!f.a.trim())continue;for(const alt of f.q.split(',')){const k=words(alt).filter(w=>!STOP.has(w)&&w.length>1);if(!k.length)continue;const s=k.filter(x=>W.some(w=>same(w,x))).length/k.length;if(s>=.65&&s*k.length>bs){bs=s*k.length;best=f;ex=s===1?k.length:0}}}return best&&{f:best,exact:ex}}
// People forget to switch the keyboard: "FI" is "כן"
const KB={e:'ק',r:'ר',t:'א',y:'ט',u:'ו',i:'ן',o:'ם',p:'פ',a:'ש',s:'ד',d:'ג',f:'כ',g:'ע',h:'י',j:'ח',k:'ל',l:'ך',';':'ף',z:'ז',x:'ס',c:'ב',v:'ה',b:'נ',n:'מ',m:'צ',',':'ת','.':'ץ'};
const KBW=new Set(words('כן לא היי הי שלום תודה אפשר תור לקבוע כמה עולה מחיר מחירון מתי איפה יש מחר היום ביטול לבטל אני רוצה נציג שעות כתובת מה אתם'));
const ENG=/^(hi|hello|hey|thanks?|thank you|thx|ok|okay|yes|no|bye|good morning|good evening)\b/;
function unswap(B,raw){if(/[א-ת]/.test(raw)||!/[a-z]/i.test(raw)||ENG.test(raw.toLowerCase().trim()))return raw;const c=[...raw.toLowerCase()].map(a=>KB[a]||a).join('');return words(c).some(w=>KBW.has(w))||(words(c).length&&findItems(B,c).length&&words(c).some(w=>w.length>3))?c:raw}
const NOTNAME=new Set(words('רגע שניה שנייה דקה כן לא אוקיי אוקי סבבה היי הי שלום תודה מה למה איך כמה בסדר טוב מעולה יאללה חכה אפשר נו אין יש אולי בעצם סליחה לשמור תור לשלוח לקבוע מאשר מאשרת'));
const ASK=new Set(words('אהלן הלו היוש מה נשמע אח אחי שלי גבר נשמה מותק חברים כפרה מאמי עושים עושה יש קיים אצלכם מציעים שלום היי הי אפשר תור לקבוע רוצה אשמח טיפול בוקר טוב ערב צהריים טובים מישהי משהו עוד גם לעשות לקבל תורים בבקשה'));
function read(B,raw,now,step){raw=slang(B,raw);const t=clean(raw),W=words(raw),has=r=>r.test(t),many=findMany(B,raw),loose=step==='day'||step==='time'||step==='svc'&&W.length===1,one=W.length===1?W[0]:'';
 const time=timeOf(t,step==='time'),x={raw,t,W,items:many.l,multi:many.sure,day:dayOf(t,now,loose)||(step==='day'&&/^\d{1,2}$/.test(t)?theDate(+t,now.getMonth()+(+t<now.getDate()?2:1)>12?1:now.getMonth()+(+t<now.getDate()?2:1),now):null),time,from:has(/שבוע הבא/)?ymd(nextSunday(now)):null,
 bot:has(/(אתה|את|זה|מדברת?|מתכתבת?|כותבת?) .{0,6}(בוט|רובוט|אמיתית?|בן אדם|אנושית?|מכונה|מחשב|ai)(\s|$|[?])|^(בוט|רובוט)$|^מי (אתה|את|זה|זאת)(\s|$|[?])|מה השם שלך|איך קוראים לך/),
 agent:has(/נציג|אנושי|בן אדם|בנאדם|לדבר עם (מישהו|מישהי|אדם|בעל|מנהל)|(תחזרו|שיחזרו|תחזור|לחזור|חזרו) אלי|(תתקשרו|שיתקשרו|תתקשר|התקשרו) אלי|מישהו אמיתי|מנהלת?(\s|$)/),
 bad:has(/תלונה|לא מרוצ|התאכזב|אכזבה|זוועה|החזר כספי|פיצוי|התקלקל|נשבר לי|פגום|נפצע|דימום|זיהום|נשרף|לא הגיעה? (לי )?ה|הגיע(ה|ו)? .{0,12}(קר|שרו[פף]|חסר)|חסרה? לי|קיבלתי .{0,8}לא נכון/),oops:has(/^סליחה$|טעות במספר|(שלחתי|כתבתי) בטעות|לא אליכם/),rude:has(/מטומטם|מטומטמת|דפוק|נמאס|מעצבן|לא עוזר|גרוע|טיפש|אידיוט|מעפן|חרא|סתום/),
 health:has(/אלרג|רגישה? ל|רגישות|צליאק|היריון|הריון|מניקה|סוכרת|תרופ|סרטן|מדלל/),
 late:has(/(^|\s)(ש?אני )?(מאחרת?|מאחרים|אאחר|נאחר|תאחר)(\s|$|[?,.!])|איחור|מתעכבת?|להתעכב|אתעכב/),way:has(/(אני|אנחנו) (כבר )?(בדרך|פה|כאן|למטה|בחוץ|בכניסה)(?! כלל)|^בדרך$|הגעתי|הגענו|ליד הדלת/),
 cant:has(/לא (אוכל|יכולה?|נוכל|אצליח|אגיע|נגיע|מסתדר)|צץ לי|חולה|לא מרגיש/),
 can:has(/מ?ה? ?(אתה|את|הבוט) (יכול|יודע)ת? (לעשות|לעזור)|^עזרה$|איך זה עובד/),just:has(/לא (רוצה|רציתי|מעוניינת?) (לקבוע|להזמין|תור)|רק (רוצה |רציתי )?(לדעת|לשאול|לברר|שאלה|שואלת?|מתעניינת?|בודקת?)/),info:has(/פרטים|מידע|מה אתם (עושים|מציעים)|מה יש (לכם|אצלכם)|(איזה|אילו|מה ה?)\s?(טיפולים|שירותים|מוצרים|אפשרויות)|רשימת|(ב|את ה|ה)תפריט/),tel:has(/(מה|איזה|יש) .{0,8}(טלפון|מספר)|מספר (ה)?טלפון|להתקשר אליכם/),
 soon:has(/הכי (קרוב|מוקדם|מהר)|כמה שיותר (מהר|מוקדם|קרוב)|דחוף|בהקדם|תור קרוב|הקרוב ביותר|(להגיע|לבוא) עכשיו|בשעה הקרובה/),later:has(/(יותר|קצת) מאוחר|מאוחר יותר|אחרי זה/),early:has(/(יותר|קצת) מוקדם|מוקדם יותר/),
 other:has(/(משהו|שעות) אחר|לא (מתאים|טוב|נוח|מסתדר)|(אין|יש) עוד|אף אחת|אף אחד|לא יכולה?/),oday:step==='confirm'&&/^ה?(יום|תאריך)$/.test(t)||has(/(יום|תאריך|ימים) אחר/),osvc:step==='confirm'&&/^ה?טיפול$/.test(t)||has(/(טיפול|שירות|משהו) אחר(ת)? ?(לגמרי)?$/)&&has(/טיפול|שירות/),ohour:step==='confirm'&&/^ה?שעה$/.test(t)||has(/שעה אחרת|לשנות (את )?ה?שעה/),
 any:has(/לא משנה (לי|מתי|איזה|באיזה)|מתי ש(יש|נוח|פנוי|אפשר)|מה שיש|תבחר|תחליט|איזו? שעה שיש/),first:has(/^(ה?ראשונה?|הראשון|הכי מוקדם|המוקדם)$/)&&step==='time',last:has(/^(ה?אחרונה?|הכי מאוחר|המאוחר)$/)&&step==='time',
 rec:has(/ממליץ|ממליצ|מומלץ|המלצה|מה (הכי )?כדאי/),dear:has(/(^|\s)יקר(ה|ים)?(\s|$|[?,.!])/),
 deep:has(/הבדל|כואב|כואבת|מחזיק|נשאר|מתאימה? ל|להתכונן|הכנה|לפני הטיפול|אחרי הטיפול|חומר|מותג|סטרילי|הנחה|מבצע|להוזיל|יותר זול|ניסיון|תעודה|דמי|מדיניות|קנס|בלי תשלום|(^|\s)מה (עושים ב|כולל|כלול)|(עד מתי|כמה זמן).{0,14}לבטל/),
 someone:has(/(^|\s)(ל|בשביל |עבור )(אמא|אבא|הבת|הבן|אשתי|בעלי|אחותי|אחי|חברה שלי|חבר שלי|אמי|הילד|הילדה|בתי|בני|סבתא|סבא)(\s|$|[?,.!])/),pair:has(/שתינו|שנינו|לשניים|לשתיים|זוגי|(^|\s)לי ו?ל|אני ו(אמא|אחותי|חברה|בעלי|אשתי|הבת|אחי|חבר)|\d (אנשים|בנות|נשים)/),
 think:has(/^(רגע|שניה|שנייה|דקה|חכה|חכי|אחשוב|נחשוב|אבדוק|אני? ?(אחשוב|אבדוק|חושבת?|בודקת?|אחזור)|אחזור|תן לי|תני לי|(אני )?(עוד )?לא (יודעת?|בטוחה?|החלטתי))(\s|$|[,.!])/),bye:has(/^(ביי|להתראות|יום טוב|יום נעים|לילה טוב|שבת שלום|סופש נעים|חג שמח|שבוע טוב)/),
 how:has(/מה (נשמע|קורה|שלומך|שלומכם|המצב|איתך)/),nu:has(/^(נו|הלו|אתם פה|אתם שם|יש שם מישהו|מישהו פה)$|(אתם |לא )עונים|לענות לי/)||/^[?!.\s]+$/.test(raw),laugh:/ח{3,}/.test(raw)&&W.length<3,
 price:has(/כמה זה\??$|^ו?כמה\?*$|הכי (זול|יקר)|מחיר|מחירון|(^|[\sוהש])עול(ה|ים|ות)(?![א-ת])|עלות|תעריף|כמה זה יוצא|כמה יוצא|כמה (ל|על|ה)?פיצ|בכמה(?! דק| זמן)/),dur:has(/כמה זמן|כמה שעות|לוקח|אורך/)&&!has(/מחזיק|נשאר/),
 now:has(/פתוח(ים)? (עכשיו|כרגע|היום)|(עכשיו|כרגע|היום).{0,12}(פתוח|עובד)|עובדים (עכשיו|היום)/),hours:has(/שעות (ה?פתיחה|ה?פעילות|ה?עבודה)|(^|\s)(מה|איזה) (ה)?שעות|(^|\s)ו?מה השעות|^שעות$|פתוח|פותחים|סוגרים|עד מתי|ממתי|עובדים|אתם עובדות/)&&!has(/לבטל|ביטול/),city:has(/ב?איז(ה|ו)? (עיר|ישוב|יישוב|אזור|מקום אתם)/),addr:has(/ב?איז(ה|ו)? (עיר|ישוב|יישוב|אזור)|כתובת|איפה|איך מגיעים|להגיע אליכם|מיקום|ווייז|וויז|waze/)&&!has(/משלוח|הזמנה|שליח|(^|\s)ה?תור/),free:!has(/לבטל|ביטול|מגיע|מוכן|לאסוף|לקחת את/)&&has(/מתי .{0,14}(פנוי|אפשר|מקום|תור)|^ו?מתי (יש|אפשר|נוח)( לכם)?\??$|(איזה|אילו) (ימים|שעות) (יש|פנוי|אפשר|אתם)/),both:has(/(^|\s)(את )?(שניהם|שתיהן|שתיהם|שני הטיפולים)/),eta:has(/מתי .{0,10}(מגיע|יגיע|מוכן|תגיע)|איפה (המשלוח|ההזמנה|השליח)|כמה זמן .{0,12}(משלוח|הכנה)/),
 book:has(/אפשר (להגיע|לבוא) (עכשיו|היום|מחר)|תור(ים)?(\s|$|[?,.!])|לקבוע|תקבע|תקבעי|(^|\s)ל?קביעת|פנוי|פנויה|פנויים|להזמין|הזמנה|לתאם|(להביא|להכניס) (את )?ה?(רכב|אוטו)|תשריינו|לשריין|תרשום אותי|תרשמו אותי|(יש|נשאר|היה) (לכם )?מקום/),cancel:has(/ביטול|לבטל|תבטל|מבטל/)&&!has(/דמי|מדיניות|קנס|כמה|עד מתי/),move:has(/לשנות|להזיז|לדחות|להקדים|תזיז|תשנה|להעביר (את )?ה?(תור|פגישה)/),
 stop:has(/^(ביטול|לבטל|בטל|תבטל|עזוב|עזבו|עזבי|תעזוב|תפריט|התחלה|לא משנה|מההתחלה|לא רוצה|די|סטופ|לא חשוב)$/),yes:has(/^(כן|מאשרת?|מאשרים|אישור|סבבה|מעולה|מושלם|יאללה|בסדר|אוקיי|אוקי|ok|okay|yes|נכון|מצוין|בטח|ברור|סגור|מתאים|קדימה|אחלה)(\s|$|[!,.])/)||/^(👍|👌|✅|💯)/.test(raw.trim()),no:has(/^(לא|לא לא|לא תודה|לא צריך|אין צורך|no)$/),
 hi:has(/^(היי|הי|היוש|חי|שלום|אהלן|הלו|בוקר טוב|בוקר אור|ערב טוב|צהריים טובים|hi|hello|hey|good (morning|evening))(\s|$|[!,.])/)||/^👋/.test(raw.trim()),thx:has(/תודה|תודות|תנקס|טנקס|^(thanks?|thank you|thx)/)||(one.length>3&&one.length<6&&lev(one,'תודה')<2),
 mine:has(/התור שלי|מתי ה?תור|ההזמנה שלי|איפה ההזמנה|יש לי תור|(אישרו|אושר|התקבל)|מה (עם|קורה עם) ה(תור|בקשה|הזמנה)|לא קיבלתי (אישור|תשובה)|(מה|מתי|איזה|איזו) .{0,8}שקבעתי|קיבלתם את/),coming:has(/^(אני )?(מגיעה?|אגיע|אהיה( שם)?|נגיע|מגיעים)(\s|$|[!,.])/),
 q:has(/\?|^ו?[בלמ]?(כמה|מה|מי|איפה|מתי|האם|יש|אפשר|איך|אתם|למה|איזה|איזו)(\s|$)/)||/\?/.test(raw)};
 if(!x.price&&x.items.length&&/(^|[\s,])ו?כמה (?!זמן|אנשים|שעות|דקות)/.test(t)&&!/\d/.test(t))x.price=true;if(x.free&&!step)x.book=true;
 if(x.mine&&/אישרו|אושר/.test(t)&&!x.q)x.mine=false;
 const fz=k=>W.some(w=>w.length>4&&lev(w,k)<2);if(!x.book&&fz('לקבוע'))x.book=true;if(!x.price&&fz('מחירונ'))x.price=true;if(!x.addr&&fz('כתובת'))x.addr=true;if(!x.agent&&W.some(w=>w.length>4&&lev(w,'נציגה')<2))x.agent=true;
 x.left=W.filter(w=>w.length>1&&!STOP.has(w)&&!ASK.has(w)&&!many.l.some(i=>words(B.prices[i].n).some(k=>same(w,k))));x.emoji=!/[\p{L}\p{N}?!]/u.test(raw);
 return x}
const pre3=/^(בוקר טוב|בוקר אור|ערב טוב|צהריים טובים|שלום|אהלן)/;
// Would the bot answer this for certain? Used to come back when nobody answered a customer for a while
const sure=(B,raw,now)=>{const x=read(B,unswap(B,raw),now,null);return!x.agent&&!x.bad&&!x.rude&&!x.health&&!!(x.price||x.book||x.hours||x.addr||x.cancel&&!x.deep||x.info||faq(B,raw))};
const newState=()=>({step:null,d:{},cart:[],human:false,last:null,name:null});
const menu=B=>B.mode==='order'?[['book','להזמין'],['prices','התפריט'],['hours','שעות'],['addr','כתובת'],['agent','לדבר עם נציג']]:[['book',B.bookLabel],['prices','מחירון'],['hours','שעות'],['addr','כתובת'],['agent','לדבר עם נציג']];
const total=(B,st)=>st.cart.reduce((a,c)=>a+num(B.prices[c.i].p)*c.q,0);
const cartText=(B,st)=>st.cart.map(c=>`${c.q} × ${B.prices[c.i].n}: ${num(B.prices[c.i].p)*c.q} ₪`).join('\n');
function greet(B,now){const h=now.getHours();return`${h<5?'לילה טוב':h<12?'בוקר טוב':h<17?'צהריים טובים':'ערב טוב'}! כאן הבוט של ${B.name} 👋`}
const onDay=n=>n.startsWith('יום')?'ב'+n:n;
const glue=(pre,t)=>{const p=pre.filter(Boolean).join('\n\n');return p?p+(p.includes('\n')||t.includes('\n')?'\n\n':'\n')+t:t};
const MISS={svc:'לא תפסתי.',day:'לא תפסתי איזה יום.',time:'לא תפסתי איזו שעה.',cart:'לא מצאתי את זה בתפריט.',ship:'לא תפסתי.',addr:'לא תפסתי את הכתובת.',extra:'לא תפסתי.'};

const NAMED=/(?:^|\s)על שם\s+([^\d?,.!]{2,30})[.!]?$/;
function respond(B,db,st,raw,id,now){
 const out=[],say=(t,o)=>{out.push({t,o:o||[]})};
 const asked=st.side;st.side=0;const done=()=>out,turn=st.turn=(st.turn||0)+1,missed=st.miss||0,ask=st.ask;st.miss=0;st.ask=null;const help=()=>st.miss>1?[['agent','לדבר עם נציג']]:[];
 if(!B.on){db.leads.unshift({q:raw,why:'הבוט כבוי',at:+now});return done()}
 if(st.human){if(id==='menu'||/^(תפריט|חזרה לבוט|לחזור לבוט)$/.test(clean(raw))){st.human=false;say('חזרתי 🙂 במה אפשר לעזור?',menu(B));return done()}db.leads.unshift({q:raw,why:'ממתין לתשובה שלכם',at:+now});return done()}
 const order=B.mode==='order';if(!['name','extra','addr'].includes(st.step)||ENG.test(raw))raw=unswap(B,raw);
 const x=read(B,id&&id!=='text'?'':raw,now,st.step);
 const F=faq(B,x.raw);if(F){x.deep=false;if(F.t==='cancel')x.cancel=false;if(F.t==='home'||F.t==='walkin')x.addr=false;if(F.t==='city')x.city=false}
 const tid=F?null:topicOf(B,x.raw);
 // ---- this customer's own bookings, the soonest first
 const nowM=now.getHours()*60+now.getMinutes(),act=db.bookings.filter(b=>b.me&&b.status!=='no'&&(b.kind==='order'||b.day>ymd(now)||b.day===ymd(now)&&b.t+b.dur>nowM));
 const mineAll=()=>act.filter(b=>b.status!=='no'&&!act.some(o=>o.from===b.id&&o.status!=='no')).sort((a,b)=>a.kind==='order'||b.kind==='order'?0:a.day<b.day?-1:a.day>b.day?1:a.t-b.t);
 const mine=v=>v&&v.length>5?act.find(b=>b.id===v&&b.status!=='no'):mineAll()[0];
 const label=b=>b.kind==='order'?b.text:`${b.svc}, ${dayName(b.day,now)} ב-${hm(b.t)}`,short=b=>b.kind==='order'?`הזמנה, ${b.sum} ₪`:`${dayName(b.day,now)} ב-${hm(b.t)}`;
 const isOf=b=>{const l=(b.is||[B.prices.findIndex(p=>p.n===b.svc)]).filter(i=>B.prices[i]);return l.length&&l.map(i=>B.prices[i].n).join(' + ')===b.svc?l:null};
 const reset=()=>{if(st.step&&!order&&st.d.i!=null)st.old={...st.d};st.step=null;st.d={};st.cart=[]};
 const agent=(pre)=>{reset();st.human=true;db.leads.unshift({q:raw,why:'ביקשו נציג',at:+now});say(`${pre||''}העברתי ל${B.name}, יענו לך כאן.\n${isOpen(B,now)?(B.tel?`דחוף? ${B.tel}\n`:''):'עכשיו סגור, אז התשובה תגיע כשנפתח.\n'}אפשר לכתוב בינתיים במה מדובר.`,[['menu','לחזור לבוט']])};
 const pass=q=>{if(!db.unknown.some(u=>u.q===q))db.unknown.unshift({id:'u'+(++db.n),q,at:+now})};
 const more=()=>[menu(B)[0],['menu','עוד אפשרויות']];
 const first=()=>st.name?' '+st.name.trim().split(/\s+/)[0]:'';
 const DONT=`את זה אני לא יודע, אז העברתי את השאלה ל${B.name}. התשובה תגיע לכאן.`;
 // ---- information, also in the middle of an order
 function info(){const p=[],f=x.deep&&x.items.length?null:faq(B,raw);
  if(x.now&&!x.items.length)p.push(openState(B,now));
  else if(x.hours&&!x.book&&!f){const n=x.day&&dayName(x.day,now),h=x.day&&H(B,x.day);p.push(n?`${/היום|מחר/.test(x.t)?n:'ביום '+DAYS[toDate(x.day).getDay()]} ${h?`פתוח ${h.join('-')}`:'סגור'}.`:hoursText(B)+(B.note?'\n'+B.note:''))}
  if(order&&x.price&&/משלוח/.test(x.t)&&!x.items.length)return[`משלוח עולה ${B.fee} ₪${+B.min?`, בהזמנה מ-${B.min} ₪`:''}.`];
  if(order&&x.eta&&!f)return[`משלוח מגיע תוך כ-${B.eta||40} דקות, ואיסוף מוכן תוך כ-${B.prep||20} דקות.`];
  if(x.city&&!f&&B.addr&&!/,\s*[א-ת\s"'-]+$/.test(B.addr.replace(/,?\s*(ליד|מול|קומה|כניסה|דירה)[^,]*/g,''))){pass(raw);return[`הכתובת היא ${B.addr}. שאלתי את ${B.name} באיזו עיר, והתשובה תגיע לכאן.`]}
  if(x.addr&&!f)p.push(B.addr?`${B.addr}.`:'את הכתובת עוד לא קיבלתי. אפשר לבקש נציג.');
  if(x.tel&&!f)p.push(B.tel?`הטלפון: ${B.tel}`:'הכי נוח לכתוב כאן, ואני מעביר הלאה.');
  let its=x.items;if(!its.length&&st.last!==null&&(x.price||x.dur)&&/(^|\s)(זה|הוא|היא)(\s|$|[?])/.test(x.t))its=[st.last];if(!its.length&&x.dur&&!x.price&&st.d.i!=null)its=[st.d.i];
  if(x.dur&&!its.length&&!order&&!x.price&&!f&&(x.book||x.left.length<2))p.push(B.prices.filter(q=>q.n.trim()).map(q=>`${q.n}: ${dur(q.d)}`).join('\n'));
  if(x.dur&&its.length&&!order&&!x.price)p.push(its.map(i=>`${B.prices[i].n}: ${dur(B.prices[i].d)}.`).join('\n'));
  else if(f&&!(x.price&&its.length))p.push(f.a);
  if(x.price&&!(f&&!its.length))p.push(its.length?its.map(i=>`${B.prices[i].n}: ${money(B.prices[i].p)}${order?'':', '+dur(B.prices[i].d)}`).join('\n'):list());
  else if(x.info&&!p.length)p.push(list());
  if(its.length===1){st.last=its[0];st.lastAt=turn}if(x.multi)st.lastm=x.items;return p}
 const list=()=>B.prices.filter(p=>p.n.trim()).map(p=>`${p.n}: ${money(p.p)}`).join('\n')||'המחירון יעודכן בקרוב.';
 // ---- appointments. d.i is the service, d.more are services added to the same visit
 const its=d=>[d.i,...(d.more||[])],D=()=>its(st.d).reduce((a,i)=>a+B.prices[i].d,0),svcN=d=>its(d).map(i=>B.prices[i].n).join(' + ');
 const cost=d=>{const l=its(d).map(i=>String(B.prices[i].p).trim());return l.length>1&&l.every(p=>/^\d+$/.test(p))?l.reduce((a,p)=>a+ +p,0)+' ₪':l.map(money).join(' + ')};
 const free=()=>slots(B,db,st.d.day,D(),now,st.d.move);
 const spread=l=>l.length<9?l:[0,1,2,3,4,5].map(i=>l[Math.round(i*(l.length-1)/5)]);
 const fx=(v,h,part)=>v==null?null:v<720&&(part==='pm'||part==='eve'||v<mins(h[0]))&&v+720<=mins(h[1])+60?v+720:v;
 const days=n=>nextDays(B,db,D(),now,n,st.d.from,st.d.not).map(k=>['day:'+k,dayName(k,now)]);
 const shut=k=>toDate(k).getDay()===6&&!/מחר|היום/.test(x.t)?'בשבת':onDay(dayName(k,now));
 function next(pre){pre=pre||[];const d=st.d,put=(t,o)=>say(glue(pre,t),[...o,...help(),['stop','ביטול']]);
  if(d.i==null&&B.prices.filter(p=>p.n.trim()).length===1)d.i=B.prices.findIndex(p=>p.n.trim());
  if(d.day&&d.i==null&&!H(B,d.day)){pre.push(`${shut(d.day)} סגור.`);d.day=null}
  if(d.i==null){st.step='svc';const l=B.prices.map((p,i)=>['svc:'+i,p.n]).filter(o=>o[1].trim());return put(B.ask+(l.length>8?'\nאפשר גם לכתוב במילים.':''),l.slice(0,8))}
  if(d.day&&d.day>ymd(addDays(now,90))){d.day=null;pre.push('אפשר לקבוע עד שלושה חודשים קדימה.')}
  if(d.soon&&!d.day){const k=nextDays(B,db,D(),now,1,d.from)[0];d.soon=false;if(k){d.day=k;pre.push(`הכי קרוב שיש: ${dayName(k,now)}.`)}}
  if(!d.day){st.step='day';const f=!pre.length&&!d.seen;d.seen=true;const l=days(5);if(!l.length)return put('אין לי כרגע ימים פנויים. להעביר ל'+B.name+'?',[['agent','כן, להעביר']]);return put(f?`${svcN(d)}, ${cost(d)}.\nלאיזה יום?`:'לאיזה יום?',l)}
  if(d.t==null){const l=free(),n=dayName(d.day,now),h=H(B,d.day);
   if(!l.length){const k0=d.day;d.day=null;st.step='day';const today=n==='היום'&&h&&nowM>=mins(h[1])-D();return put(`${h?onDay(n):shut(k0)} ${!h?'סגור':today?'כבר אין זמן פנוי':'כבר מלא'}. אולי יום אחר?`,days(5))}
   const w=fx(d.want,h,d.part),lo=fx(d.lo,h,d.part),hi=fx(d.hi,h,d.part),part=d.part,any=d.any;d.want=d.lo=d.hi=null;d.any=false;
   if(w!=null&&l.includes(w)){d.t=w;pre.push(`${n} ב-${hm(w)} פנוי.`);return next(pre)}
   const fit=part=>l.filter(m=>inPart(m,part)&&(lo==null||m>=lo)&&(hi==null||m<=hi)),ev=fit(part),ok=ev.length||part!=='eve'?ev:fit('pm');if(any){d.t=(ok.length?ok:l)[0];pre.push(`${n} ב-${hm(d.t)} פנוי.`);return next(pre)}
   st.step='time';const s=w!=null?[...l].sort((a,b)=>Math.abs(a-w)-Math.abs(b-w)).slice(0,4).sort((a,b)=>a-b):spread(ok.length?ok:l);st.offer=s;st.sug=null;
   const close=mins(h[1]),q=w!=null?(w<mins(h[0])||w>close?`${onDay(n)} פתוח ${h.join('-')}. אולי אחת מאלה?`:w+D()>close?(st.sug=l[l.length-1],`סוגרים ב-${h[1]}, אז התור האחרון הוא ב-${hm(l[l.length-1])}. מתאים?`):`${n} ב-${hm(w)} לא פנוי. אולי אחת מאלה?`)
    :!ok.length?`${onDay(n)} אין מקום בשעות האלה. מה שכן פנוי:`:`${onDay(n)} יש מקום. איזו שעה נוחה?${ok.length>s.length?'\nאפשר גם לכתוב שעה אחרת.':''}`;
   return put(q,s.map(m=>['slot:'+m,hm(m)]))}
  if(B.extra&&!d.extra){st.step='extra';return put(B.extra,[])}
  if(!d.name&&(!st.name||d.who)){st.step='name';return put(st.miss?'לא תפסתי את השם. איך לרשום אותך?':d.who?'על איזה שם לרשום?':pre.length?'על איזה שם לרשום?':'מעולה. על איזה שם לרשום?',[])}
  d.name=d.name||st.name;st.step='confirm';pre=pre.filter(a=>!a.endsWith(' פנוי.'));
  if(st.miss)return put('לא תפסתי. לשלוח את הבקשה, או לשנות משהו?',[['ok','כן, לשלוח'],['time','שעה אחרת']]);
  return put(`${svcN(d)}, ${cost(d)}\n${dayName(d.day,now)} ב-${hm(d.t)}\n${d.extra?d.extra+'\n':''}על שם ${d.name}\n\n${B.auto?'לקבוע?':'לשלוח לאישור?'}`,[['ok',B.auto?'כן, לקבוע':'כן, לשלוח'],['time','שעה אחרת']])}
 // ---- food orders. "בלי בצל" is kept as a note for the kitchen
 function addItems(txt){let n=0;const unclear=[];
  for(const part of clean(txt).split(/,|\+|\n|\s+ו(?=[\u05d0-\u05ea\d])|\s+עם\s+|\s+גם\s+/)){const f=findItems(B,part);if(!f.length)continue;if(f.length>1){unclear.push(f);continue}
   const w=part.split(/\s+/).map(a=>NUM[a]||NUM[a.replace(/^ו/,'')]).find(Boolean),g=part.match(/(?:^|\s)(\d{1,2})(?=\s|$)/),q=Math.min(20,g?+g[1]:w||1),c=st.cart.find(a=>a.i===f[0]);if(!q)continue;
   if(c)c.q=Math.min(20,c.q+q);else st.cart.push({i:f[0],q});n++}
  return{n,unclear:unclear[0]}}
 function takeNotes(){let rest=raw,off=0;for(const m of raw.matchAll(/(^|[\s,])ו?((?:בלי|ללא|חצי|בלעדי|תורידו? את|להוריד את|תורידי את)\s+[^,.+?\n]+)/g)){const what=m[2],f=findItems(B,what),hit=st.cart.filter(c=>f.includes(c.i));rest=rest.replace(what,' ');if(hit.length){st.cart=st.cart.filter(c=>!hit.includes(c));off++}else if(!/^(תוריד|להוריד)/.test(what))st.d.note=[st.d.note,what.trim()].filter(Boolean).join(', ').slice(0,200)}if(x.time.v!=null&&/בשעה|לשעה/.test(x.t)&&st.step!=='addr'){const v=x.time.v<mins('11:00')?x.time.v+720:x.time.v,n='לשעה '+hm(v);if(!(st.d.note||'').includes(n))st.d.note=[st.d.note,n].filter(Boolean).join(', ')}return{rest,off}}
 const note=()=>st.d.note?`\nהערה: ${st.d.note}`:'';
 function nextOrder(pre){pre=pre||[];const d=st.d,put=(t,o)=>say(glue(pre,t),[...o,...help(),['stop','ביטול']]);
  if(!st.cart.length||!d.done){st.step='cart';return put(st.cart.length?`${cartText(B,st)}${note()}\nסך הכול: ${total(B,st)} ₪\n\nעוד משהו?`:B.ask,[...(st.cart.length?[['done','זה הכול']]:[]),...B.prices.map((p,i)=>['add:'+i,p.n]).filter(o=>o[1].trim()&&!st.cart.some(c=>'add:'+c.i===o[0])).slice(0,7)])}
  if(!d.ship){st.step='ship';return put(pre.some(a=>/משלוח עולה/.test(a))?'משלוח או איסוף?':`משלוח או איסוף? משלוח עולה ${B.fee} ₪.`,[['ship:1','משלוח'],['ship:0','איסוף עצמי']])}
  if(d.ship==='1'&&total(B,st)<B.min){d.done=false;d.ship=null;st.step='cart';return put(`משלוח אפשרי מ-${B.min} ₪, וכרגע יש ${total(B,st)} ₪. להוסיף משהו, או לעבור לאיסוף?`,[['pick','איסוף עצמי'],...B.prices.map((p,i)=>['add:'+i,p.n]).slice(0,4)])}
  if(d.ship==='1'&&!d.addr){st.step='addr';return put('לאיזו כתובת? כולל קומה ודירה.',[])}
  if(!d.name&&!st.name){st.step='name';return put(st.miss?'לא תפסתי את השם. איך לרשום אותך?':'על איזה שם?',[])}
  d.name=d.name||st.name;st.step='confirm';const s=total(B,st)+(d.ship==='1'?+B.fee:0);
  if(st.miss)return put('לא תפסתי. לשלוח את ההזמנה, או לשנות משהו?',[['ok','כן, לשלוח'],['more','להוסיף משהו']]);
  return put(`${cartText(B,st)}${note()}\n${d.ship==='1'?`משלוח אל ${d.addr}: ${B.fee} ₪`:'איסוף עצמי'}\nסך הכול: ${s} ₪\nעל שם ${d.name}${isOpen(B,now)?'':'\n\n'+openState(B,now)+' ההזמנה תחכה לפתיחה.'}\n\nלשלוח?`,[['ok','כן, לשלוח'],['more','להוסיף משהו']])}
 const go=p=>order?nextOrder(p):next(p);
 // A customer who keeps asking gets answers, not the same question again and again
 const side=p=>{st.side=(asked||0)+1;if(st.side<2||st.step==='confirm')return go(p);say(p.filter(Boolean).join('\n\n'),[['cont',order?'להמשיך בהזמנה':'להמשיך לקבוע'],['stop','לא עכשיו']])}
 function commit(){const d=st.d;if(!d.who)st.name=d.name;let b;
  if(order)b={kind:'order',svc:'הזמנה',text:cartText(B,st)+note(),sum:total(B,st)+(d.ship==='1'?+B.fee:0),addr:d.ship==='1'?d.addr:'איסוף עצמי',name:d.name};
  else{if(!free().includes(d.t)){d.t=null;return next(['השעה הזאת נתפסה בינתיים.'])}
      b={kind:'slot',svc:svcN(d),i:d.i,is:its(d),day:d.day,t:d.t,dur:D(),name:d.name,extra:d.extra||'',from:d.move||null}}
  Object.assign(b,{id:'b'+(++db.n),me:true,status:'new',at:+now});db.bookings.unshift(b);reset();st.old=null;if(B.auto){const m=decide(B,b,true,now,db);say(m.t,m.o)}else say('הבקשה נשלחה 👍\nאעדכן אותך כאן ברגע שיאשרו.',[])}
 function startMove(b,extra){const at=b&&b.kind==='slot'&&isOf(b);if(!at){say('אין תור פעיל לשינוי.',menu(B));return}reset();st.d={i:at[0],more:at.slice(1),move:b.id,name:b.name,extra:b.extra,seen:true,...extra};next(extra&&(extra.day||extra.want!=null)?[]:['אין בעיה.'])}
 function drop(b){b.status='no';b.by='הלקוח ביטל';const o=b.from&&db.bookings.find(q=>q.id===b.from&&q.status!=='no');if(o){o.status='no';o.by='הלקוח ביטל'}say(`ביטלתי: ${label(b)}.`,[['book',order?'להזמין':B.bookLabel]])}
 const stopped=()=>{const a=st.step,b=mineAll()[0],mv=st.d.move&&mine(st.d.move);if(mv){reset();say(`לבטל את התור לגמרי, או להשאיר אותו?\n${label(mv)}`,[['keep','להשאיר'],['drop:'+mv.id,'לבטל לגמרי']]);return}reset();st.ask='more';say(!a?'במה אפשר לעזור?':b&&b.kind==='slot'?`אין בעיה, עצרתי כאן. התור הקיים נשאר: ${short(b)}.`:'אין בעיה, ביטלתי. לעזור במשהו אחר?',a&&b&&b.kind==='slot'?more():menu(B))};
 const again=()=>{const b=!order&&db.bookings.find(q=>q.me&&q.kind==='slot'&&q.status==='no'&&q.by!=='הלקוח ביטל'&&q.by!=='הוחלף בתור אחר'&&isOf(q));if(!b)return false;const l=isOf(b);reset();st.d={i:l[0],more:l.slice(1),name:b.name,extra:b.extra,seen:true};next(['בשמחה.']);return true};
 const which=(k,l)=>say(k==='drop'?'מה לבטל?':'איזה תור לשנות?',l.slice(0,8).map(b=>[k+':'+b.id,short(b)]).concat([['keep','להשאיר הכול']]));
 // ---- buttons
 if(id&&id!=='text'){const k=id.split(':')[0],v=id.includes(':')?id.slice(id.indexOf(':')+1):'';
  const bad=(k==='svc'||k==='add')&&!(B.prices[+v]&&B.prices[+v].n.trim())||(k==='add'||k==='ship'||k==='done'||k==='more'||k==='pick')!==order&&/^(svc|day|slot|time|add|ship|done|more|pick)$/.test(k)||k==='day'&&!/^\d{4}-\d\d-\d\d$/.test(v)||/^(day|slot|time)$/.test(k)&&st.d.i==null||k==='slot'&&(!st.d.day||v===''||!free().includes(+v))||k==='ship'&&!/^[01]$/.test(v)||/^(ship|done|more|pick)$/.test(k)&&!st.cart.length||k==='ok'&&st.step!=='confirm';
  if(bad){if(st.step){go([k==='slot'&&st.d.day?'השעה הזאת כבר לא פנויה.':'הכפתור הזה כבר לא בתוקף.'])}else say('הכפתור הזה כבר לא בתוקף. במה אפשר לעזור?',menu(B));return done()}
  if(k==='menu'){reset();say('במה אפשר לעזור?',menu(B));return done()}
  if(k==='stop'){st.step=st.step||'x';stopped();return done()}
  if(k==='agent'){agent();return done()}
  if(k==='cont'){if(st.step)go();else{reset();go()}return done()}
  if(k==='again'){if(!again()){reset();go()}return done()}
  if(k==='prices'){say(list(),more());return done()}
  if(k==='hours'){say(hoursText(B)+'\n\n'+openState(B,now).replace(/^כן, /,'')+(B.note?'\n'+B.note:''),more());return done()}
  if(k==='addr'){say(B.addr?`${B.addr}.`:'את הכתובת עוד לא קיבלתי. אפשר לבקש נציג.',more());return done()}
  if(k==='book'){reset();go();return done()}
  if(k==='come'){const b=mine(v);if(b)b.sure=true;say(b?'מעולה, נתראה 🙂':'לא מצאתי תור פעיל. לקבוע חדש?',b?[]:[menu(B)[0]]);return done()}
  if(k==='move'){startMove(mine(v));return done()}
  if(k==='drop'){const b=mine(v);b?drop(b):say('אין משהו פעיל לבטל.',menu(B));return done()}
  if(k==='keep'){say('מעולה, הכול נשאר כמו שהיה.',[]);return done()}
  if(k==='svc'){const same_=st.d.i===+v;st.d.i=+v;st.last=+v;st.d.t=null;if(!same_)st.d.more=[];next();return done()}
  if(k==='day'){st.d.day=v;st.d.t=null;next();return done()}
  if(k==='slot'){st.d.t=+v;next();return done()}
  if(k==='time'){st.d.t=null;st.d.part=null;next();return done()}
  if(k==='osvc'){Object.assign(st.d,{i:null,more:[],want:st.d.t,t:null});next();return done()}
  if(k==='oday'){st.d.want=st.d.t;st.d.day=null;st.d.t=null;st.d.seen=true;next();return done()}
  if(k==='oname'){st.d.name=null;st.d.who=true;next();return done()}
  if(k==='add'){const c=st.cart.find(a=>a.i===+v);c?c.q=Math.min(20,c.q+1):st.cart.push({i:+v,q:1});st.d.done=false;nextOrder();return done()}
  if(k==='done'){st.d.done=true;nextOrder();return done()}
  if(k==='more'){st.d.done=false;nextOrder();return done()}
  if(k==='pick'){st.d.done=true;st.d.ship='0';nextOrder();return done()}
  if(k==='ship'){st.d.ship=v;nextOrder();return done()}
  if(k==='ok'&&st.step==='confirm'){commit();return done()}
  say('במה אפשר לעזור?',menu(B));return done()}
 // ---- free text: first the things that matter more than any order
 if(x.emoji&&!x.hi&&!x.yes)return done();
 if(x.bot){const t=`${/בוט|אדם|אמיתי|אנושי|מחשב|מכונה/.test(x.t)?'כן, ':''}אני הבוט של ${B.name} 🙂 אפשר גם לעבור לנציג.`;if(st.step)go([t]);else say(t,[['agent','לדבר עם נציג'],['menu','מה אפשר לעשות']]);return done()}
 if(x.agent){agent();return done()}
 const CAN=order?`אפשר לשאול אותי על התפריט, השעות והכתובת, או פשוט לכתוב מה להזמין.`:`אפשר לשאול אותי על מחירים, שעות וכתובת, ולקבוע, לשנות או לבטל תור.`;
 if(x.can){reset();say(`${CAN}\nמה שאני לא יודע, אני מעביר ל${B.name}.`,menu(B));return done()}
 if(x.just&&!x.price&&!x.dur){reset();say('אין בעיה, אפשר פשוט לשאול 🙂',[]);return done()}
 if(x.bad){agent('אני מצטער לשמוע. ');return done()}
 if(x.rude){say('סליחה, אני רוצה לעזור. להעביר לנציג?',[['agent','כן, לנציג'],['menu','לנסות שוב']]);return done()}
 const lang=!/[א-ת]/.test(raw)&&(/[\u0600-\u06ff]/.test(raw)?'ar':/[\u0400-\u04ff]/.test(raw)?'ru':/[a-z]{2,}\W+[a-z]{2,}/i.test(raw)&&!ENG.test(raw.toLowerCase().trim())&&!['name','addr','extra'].includes(st.step)?'en':null);
 if(lang){pass(raw);say({ar:`مرحبًا! أفهم العبرية فقط، لذلك حوّلت رسالتك إلى ${B.name}. سيصلك الرد هنا.`,ru:`Здравствуйте! Я понимаю только иврит, поэтому передал сообщение в ${B.name}. Вам ответят здесь.`,en:`Hi! I only understand Hebrew, so I passed your message to ${B.name}. They will reply here.`}[lang]);return done()}
 if(st.step&&x.cancel&&/(ה|את )(תור|פגישה|הזמנה)/.test(x.t)&&mineAll().length&&!x.q)reset();
 if(x.stop&&!(!st.step&&x.cancel&&mineAll().length)||st.step&&x.cancel&&!x.q&&!x.items.length&&x.W.length<8){stopped();return done()}
 if(x.health&&!(faq(B,raw)&&!/אלרג|היריון|הריון|תרופ/.test(x.t))){pass(raw);const t=`זה חשוב, אז אני לא עונה על זה לבד. העברתי ל${B.name}, התשובה תגיע לכאן.`;if(st.step&&!['name','addr','extra'].includes(st.step)){if(order)st.d.note=[st.d.note,raw.trim()].filter(Boolean).join(', ').slice(0,200);go([t])}else if(st.step)go([t]);else say(t,[]);return done()}
 // ---- a question about a topic every business is asked about
 const tk=F?F.t:tid,when0=x.day||x.time.any||x.soon||x.from;if(tk==='last')x.dur=false;
 if(tk&&(x.q||!['name','addr','extra'].includes(st.step))&&!(x.price&&(x.items.length||tk!=='part'))&&!(x.dur&&x.items.length)&&!(when0&&!['late','walkin','cancel'].includes(tk))&&!(x.book&&!['walkin','who','cancel','late'].includes(tk))&&!(tk==='city'&&!F)&&!(tk==='late'&&!st.step&&mineAll().length)){
  if(x.items.length===1){st.last=x.items[0];st.lastAt=turn}
  if(!F){pass(raw);st.step?(asked?side([DONT]):(st.side=1,go([`את זה אני לא יודע, אז העברתי ל${B.name}. בינתיים נמשיך:`]))):say(DONT,x.items.length===1&&!order?[['svc:'+x.items[0],B.bookLabel]]:[]);return done()}
  st.step?side([F.a]):say(F.a,x.items.length===1&&!order?[['svc:'+x.items[0],B.bookLabel],['menu','עוד אפשרויות']]:more());return done()}
 // ---- an existing booking
 if(!st.step){const l=mineAll(),b=l[0],nm=raw.match(NAMED);
  if(b&&x.late){pass(raw);say(F?`${F.a}\n\nעדכנתי את ${B.name} שיש איחור.`:`עדכנתי את ${B.name} שיש איחור. אם זו בעיה, יכתבו לך כאן.`,[]);return done()}
  if(b&&b.kind==='order'&&(x.eta&&!/כמה זמן/.test(x.t)||/להזמנה|שהזמנתי/.test(x.t)&&/להוסיף|לשנות|להוריד|תוסיפ|תורידו/.test(x.t))){pass(raw);say(x.eta&&!/להוסיף|לשנות|להוריד/.test(x.t)?`${b.status==='new'?'ההזמנה עוד מחכה לאישור. ':''}שאלתי את ${B.name}, התשובה תגיע לכאן.`:`העברתי את השינוי ל${B.name}. יאשרו לך כאן.`,[]);return done()}
  if(b&&x.way){pass(raw);say(`עדכנתי את ${B.name} 🙂`,[]);return done()}
  if(b&&b.kind==='slot'&&x.cant&&!x.q){say(`אין בעיה. מה לעשות עם התור?\n${label(b)}`,[['move:'+b.id,'למצוא זמן אחר'],['drop:'+b.id,'לבטל'],['keep','להשאיר']]);return done()}
  if(b&&b.kind==='slot'&&(x.coming||x.yes&&b.rem===1&&!b.sure&&!ask)){b.sure=true;say('מעולה, נתראה 🙂',[]);return done()}
  if((x.cancel||x.move||x.mine)&&!(x.deep&&!x.move)){if(!b){say('לא מצאתי משהו על המספר הזה.',menu(B));return done()}
   const sl=l.filter(q=>q.kind==='slot'),hit=x.day&&l.find(q=>q.day===x.day);
   if(x.cancel){if(l.length>1&&!hit){which('drop',l);return done()}const c=hit||b;say(`לבטל את זה?\n${label(c)}`,[['drop:'+c.id,'כן, לבטל'],['keep','לא, להשאיר']]);return done()}
   if(x.move&&sl.length){if(sl.length>1){which('move',sl);return done()}startMove(sl[0],{day:x.day||(x.time.any?sl[0].day:null),want:x.time.v,lo:x.time.lo,hi:x.time.hi,part:x.time.part,from:x.from});return done()}
   say(l.map(q=>`${label(q)}\n${q.status==='new'?'עדיין מחכה לאישור.':'מאושר 👍'}`).join('\n\n'),b.kind==='slot'?[['move:'+b.id,'לשנות'],['drop:'+b.id,'לבטל']]:[]);return done()}
  if(!order&&nm&&!x.items.length){const o=st.old&&st.old.i!=null&&its(st.old).every(i=>B.prices[i])?st.old:{};st.name=nm[1].trim();st.d={...o,name:st.name};st.old=null;next(['בשמחה.']);return done()}
  if(!order&&st.old&&/^(בעצם כן|תמשיך|תמשיכי|נמשיך|להמשיך|התחרטתי|טעיתי|סליחה טעיתי|לא התכוונתי)/.test(x.t)&&its(st.old).every(i=>B.prices[i])){st.d=st.old;st.old=null;next(['אין בעיה, ממשיכים.']);return done()}}
 // ---- in the middle of something
 const T=x.time,chat=x.hi||x.laugh||x.nu||x.think||x.thx||x.how||x.bye;
 if(st.step){const d=st.d,s=st.step;
  const nm=['confirm','name','time','day'].includes(s)&&raw.match(/^(?:בעצם |לא, |תרשום |תרשמו |תקבע |תקבעי )?(?:זה )?על שם\s+([^\d?]{2,30})$/);if(nm){d.name=nm[1].trim();if(!d.who)st.name=d.name;go();return done()}
  if(x.think){say('אין לחץ, אני כאן 🙂',[]);return done()}
  const change=!order&&(x.day||T.any||T.part&&!/טוב/.test(x.t)||x.items.length&&!its(d).includes(x.items[0])||x.oday||x.osvc||x.ohour||x.later||x.early);
  if(s==='confirm'&&x.yes&&!change&&!x.left.some(w=>/^(אבל|רק|חוצ)$/.test(w))&&!(order&&x.items.length)){commit();return done()}
  if(s==='confirm'&&x.no){say('אין בעיה. מה לשנות?',order?[['more','להוסיף משהו'],['stop','לבטל הכול']]:[['time','שעה'],['oday','יום'],['osvc','טיפול'],['oname','שם'],['stop','לבטל הכול']]);return done()}
  if(order){
   if(s==='cart'||s==='confirm'||s==='ship'){
    const before=st.d.note,n=takeNotes(),one=x.t.match(/^(?:עוד (אחד|אחת)|(?:תעשה|תעשו|שיהיו|סליחה) ?(\d{1,2}|[א-ת]+)|(\d{1,2}|[א-ת]+))$/),lastC=st.cart[st.cart.length-1];
    if(one&&lastC){const w=one[2]||one[3],q=one[1]?lastC.q+1:+w||NUM[w];if(q){lastC.q=Math.min(20,q);d.done=false;nextOrder();return done()}}
    if(!x.price||/תוסיפ|להוסיף|אני רוצה/.test(x.t)){const a=addItems(n.rest);if(/משלוח/.test(x.t))d.ship='1';if(/איסוף|אאסוף|לאסוף/.test(x.t))d.ship='0';if(a.unclear){say('איזה מהם?',a.unclear.map(i=>['add:'+i,B.prices[i].n]));return done()}
     if(a.n||n.off||before!==st.d.note){if(s==='cart')d.done=false;nextOrder(n.off&&!a.n?['הורדתי.']:before!==st.d.note&&!a.n?['רשמתי.']:[]);return done()}}
    if(!x.price&&/משלוח|איסוף|אאסוף|לאסוף/.test(x.t)&&st.cart.length&&!x.q){d.done=true;nextOrder();return done()}
    if(s==='cart'&&x.yes&&st.cart.length){say('מה להוסיף?',B.prices.map((p,i)=>['add:'+i,p.n]).filter(o=>o[1].trim()).slice(0,7).concat([['done','זה הכול'],['stop','ביטול']]));return done()}
    if(s!=='ship'&&(/זהו|זה הכל|זה הכול|סיימתי|מספיק|(^|\s)(הכל|הכול)$/.test(x.t)||x.no)){d.done=st.cart.length>0;nextOrder();return done()}
    if(st.cart.length&&x.price&&!x.items.length&&/יוצא|סך|הכל|הכול/.test(x.t)){nextOrder();return done()}}
   if(s==='ship'&&!x.price&&/משלוח|איסוף|אאסוף|לאסוף/.test(x.t)){d.ship=/משלוח/.test(x.t)?'1':'0';nextOrder();return done()}
  }else{let ch=false;const nameLike=s==='name'&&!x.day&&!T.any&&!/בעצם|במקום|עדיף|רוצה|אפשר/.test(x.t),ask_=x.price||x.dur||x.hours&&!T.any||x.addr;
   if(!nameLike&&s!=='extra'&&!ask_&&!(x.deep&&x.q)){
    if(/וגם |להוסיף|תוסיפ|ובנוסף/.test(x.t+' ')&&x.items.length===1&&d.i!=null&&!its(d).includes(x.items[0])){d.more=[...(d.more||[]),x.items[0]];if(d.t!=null)d.want=d.t;d.t=null;next([`הוספתי ${B.prices[x.items[0]].n}.`]);return done()}
    if(s==='svc'&&x.both&&st.lastm){d.i=st.lastm[0];d.more=st.lastm.slice(1);ch=true}
    else if(x.multi&&(s==='svc'||s==='day')){d.i=x.items[0];d.more=x.items.slice(1);d.t=null;ch=true}
    else if(x.items.length===1&&(s==='svc'||!its(d).includes(x.items[0]))&&(s==='svc'||x.left.length<4)){d.i=x.items[0];d.more=[];st.last=d.i;ch=true;if(s!=='svc'){if(d.t!=null)d.want=d.t;d.t=null}}
    else if(x.items.length>1&&s==='svc'){say('איזה מהם?',x.items.slice(0,8).map(i=>['svc:'+i,B.prices[i].n]).concat([['stop','ביטול']]));return done()}
    if(x.osvc&&!ch){Object.assign(d,{i:null,more:[],t:null});next();return done()}
    if(x.day){if(d.t!=null&&!T.any)d.want=d.t;d.day=x.day;d.t=null;ch=true}else if(x.from){d.from=x.from;d.day=null;d.t=null;ch=true;d.seen=true}
    if(T.any){d.want=T.v;d.lo=T.lo;d.hi=T.hi;d.part=T.part||(T.v!=null?null:d.part);d.t=null;ch=true}else if(T.part&&!/טוב/.test(x.t)){d.part=T.part;d.t=null;ch=true}
    if(!ch&&s==='time'&&x.yes&&st.sug!=null){d.want=st.sug;ch=true}
    if(!ch&&d.i!=null){
     if(s==='time'&&x.first&&st.offer&&st.offer.length&&/הכי/.test(x.t)){d.want=free()[0];ch=true}
     else if(x.soon){d.day=null;d.soon=true;d.t=null;d.part=null;ch=true}
     else if(x.oday){d.not=d.day;d.day=null;d.t=null;d.seen=true;ch=true}
     else if(x.ohour){d.t=null;d.part=null;ch=true}
     else if(s==='time'&&(x.first||x.last)&&st.offer&&st.offer.length){d.want=x.first?st.offer[0]:st.offer[st.offer.length-1];ch=true}
     else if((s==='time'||s==='confirm')&&(x.later||x.early)&&d.day){const l=free(),e=d.t!=null?[d.t]:st.offer||l,r=l.filter(m=>x.later?m>Math.max(...e):m<Math.min(...e));d.t=null;d.part=null;if(!r.length){d.not=d.day;const n=onDay(dayName(d.day,now));d.day=null;d.seen=true;next([`${n} אין ${x.later?'מאוחר':'מוקדם'} יותר.`]);return done()}if(x.later)d.lo=Math.min(...r);else d.hi=Math.max(...r);ch=true}
     else if(x.any){d.any=true;if(!d.day)d.soon=true;ch=true}
     else if(s==='time'&&(x.no||x.other)&&!x.q){d.not=d.day;d.day=null;d.seen=true;next(['אין בעיה.']);return done()}
     else if(s==='day'&&(x.no||x.other)&&!x.q){say('אפשר לכתוב לי יום או תאריך שנוח, גם רחוק יותר. למשל: 12.1',[['agent','לדבר עם נציג'],['stop','ביטול']]);return done()}}
    if(ch){next(d.i==null&&x.day&&H(B,x.day)?[`${dayName(x.day,now)}, בסדר.`]:(d.i==null||!d.day)&&(T.any||T.part)&&!x.items.length?['בסדר, רשמתי.']:[]);return done()}
    if(x.free&&(s==='day'||s==='time')){next([s==='day'?'אלה הימים הקרובים שיש בהם מקום.':'']);return done()}
    if(s==='confirm'&&/^ה?שם$/.test(x.t)){d.name=null;d.who=true;next();return done()}}}
  if(x.mine&&mineAll().length&&s!=='name'){const b=mineAll()[0];go([`${label(b)}: ${b.status==='new'?'מחכה לאישור':'מאושר'}.`]);return done()}
  if(x.late&&!F&&!['name','addr','extra'].includes(s)){pass(raw);go([mineAll().length?`עדכנתי את ${B.name} שיש איחור.`:`את זה אני לא יודע, אז העברתי ל${B.name}. בינתיים נמשיך:`]);return done()}
  const p=info();if(p.length&&!(s==='addr'&&!x.q)&&!(s==='name'&&!x.q&&!ask_name(x))){side(p);return done()}
  if(s==='addr'&&!x.q&&/[\u05d0-\u05eaa-z]{2}/i.test(raw)&&!chat&&!x.yes&&!x.no){d.addr=raw.trim().replace(/^(לכתובת|הכתובת|הכתובת היא|לרחוב)\s*:?\s*/,'');nextOrder();return done()}
  if(s==='extra'&&!x.q&&!chat&&!x.yes&&raw.trim().length>1){d.extra=raw.trim();next();return done()}
  if(s==='name'&&!x.q&&!x.laugh&&!x.thx){const n=raw.replace(/^(היי|שלום|אוקיי|טוב|כן)[, ]+/,'').replace(/^(שמי|השם שלי|השם|קוראים לי|על שם|אני|זה|תרשום|תרשמו|ל)\s+/,'').replace(/[\d\-+]{7,}/g,'').replace(/[,.!]/g,'').replace(/\p{Extended_Pictographic}/gu,'').trim(),W=words(n);if(/[\u05d0-\u05eaa-z\u0400-\u04ff\u0600-\u06ff]{2}/i.test(n)&&W.length<5&&!W.some(w=>NOTNAME.has(w))){d.name=n;if(!d.who)st.name=n;go();return done()}}
  if(x.book&&!x.q){go();return done()}
  if(chat||x.yes){go([x.thx?'בשמחה.':x.hi?'היי!':'']);return done()}
  if(x.q&&!['name','addr'].includes(s)||x.q&&x.left.length>1||['confirm','day','time','cart'].includes(s)&&x.left.length>2){pass(raw);if(x.q&&asked){side([DONT]);return done()}st.side=1;go([x.q?`את זה אני לא יודע, אז העברתי ל${B.name}. בינתיים נמשיך:`:`העברתי את זה ל${B.name}. בינתיים נמשיך:`]);return done()}
  st.miss=missed+1;go(MISS[s]?[MISS[s]]:[]);return done()}
 // ---- a new request
 const p=x.rec||x.late&&!F||x.deep&&!x.price?[]:info(),f=p.length&&faq(B,raw),when=x.day||T.any||T.part||x.soon||x.from,oddQ=x.q&&x.items.length&&!x.price&&!x.dur&&!x.book&&!when&&(x.deep||(order?/^(האם|אתם|מה|למה|איך)/.test(x.t):true)&&x.left.length>0);
 if(x.rec){say(`את זה עדיף לשאול את ${B.name}. זה מה שיש:\n\n${list()}`,[menu(B)[0],['agent','לדבר עם נציג']]);return done()}
 if(x.dear&&!x.q){say(order?'מבין. אפשר לראות את כל התפריט, או לדבר עם נציג.':'מבין. אפשר לראות את כל המחירים, או לדבר עם נציג.',[['prices',order?'התפריט':'מחירון'],['agent','לדבר עם נציג']]);return done()}
 if(x.pair&&!order&&(x.book||when||x.items.length)){pass(raw);say(`תור לכמה אנשים צריך לתאם עם ${B.name}. העברתי, והתשובה תגיע לכאן.`,[]);return done()}
 if(oddQ||x.deep&&!p.length&&!x.book&&(x.q||x.items.length)){if(x.items.length===1){st.last=x.items[0];st.lastAt=turn}pass(raw);say(DONT,x.items.length===1&&!order?[['svc:'+x.items[0],B.bookLabel]]:[]);return done()}
 if(!order&&x.both&&st.lastm){x.items=st.lastm;x.multi=true}
 if(!order&&!x.items.length&&!p.length&&st.last!=null&&B.prices[st.last]&&turn-(st.lastAt??-9)<3&&(when||x.free||x.book&&x.W.length<5))x.items=[st.last];
 const wants=x.book&&!(p.length&&x.dur&&!x.items.length&&!when)&&!(f&&!x.items.length&&!when)&&!(x.hours&&!x.items.length)||x.items.length&&when||when&&x.soon;
 if(order){if(x.items.length&&!x.price&&!(p.length&&x.q&&!x.book)||x.book&&!p.length){reset();const n=takeNotes(),a=addItems(n.rest),m=raw.match(/משלוח ל(?:רחוב |כתובת )?([^,?\d]{2,25}\d{1,3}[^?]*)/);if(/משלוח/.test(x.t))st.d.ship='1';if(/איסוף/.test(x.t))st.d.ship='0';if(m)st.d.addr=m[1].trim();{const nm=raw.match(NAMED);if(nm)st.name=st.d.name=nm[1].trim()}if(a.unclear){st.step='cart';say('איזה מהם?',a.unclear.map(i=>['add:'+i,B.prices[i].n]).concat([['stop','ביטול']]));return done()}nextOrder();return done()}}
 else if(wants||x.items.length&&!p.length){reset();st.old=null;st.d={i:x.items.length===1||x.multi?x.items[0]:null,more:x.multi?x.items.slice(1):[],day:x.day,want:T.v,lo:T.lo,hi:T.hi,part:T.part,from:x.from,soon:x.soon,any:x.any,who:x.someone};{const nm=raw.match(NAMED);if(nm){st.d.name=nm[1].trim();if(!x.someone)st.name=st.d.name}}
  if(st.d.i==null&&!x.items.length&&st.last!==null&&B.prices[st.last]&&/(^|\s)(לזה|אליו|אליה)(\s|$)/.test(x.t))st.d.i=st.last;if(st.d.i!=null)st.last=st.d.i;
  if(x.items.length>1&&!x.multi){st.step='svc';say(glue(p,'על מה לקבוע?'),x.items.slice(0,8).map(i=>['svc:'+i,B.prices[i].n]).concat([['stop','ביטול']]));return done()}
  if(!p.length&&x.q&&x.items.length&&!when&&/עוש(ים|ה|ות)|יש (לכם|אצלכם)|מציעים/.test(x.t)){st.d.seen=true;p.push(`כן 🙂 ${svcN(st.d)}, ${cost(st.d)}.`)}
  next(p);return done()}
 if(p.length){say((x.info&&!x.price&&!f?'בשמחה, זה מה שיש:\n\n':'')+p.join('\n\n'),more().map(o=>o[0]==='book'&&st.last!=null&&x.items.length===1?(order?['add:'+st.last,'להזמין '+B.prices[st.last].n]:['svc:'+st.last,B.bookLabel]):o));return done()}
 if(x.how&&x.W.length<6){say(`הכול טוב${first()?`,${first()}`:''} 🙂 במה אפשר לעזור?`,menu(B));return done()}
 if(x.bye){const m=x.t.match(/^(שבת שלום|חג שמח|לילה טוב|שבוע טוב)/);say(m?m[1]+' 🙂':'יום נעים 🙂',[]);return done()}
 if(x.thx){say('בשמחה 🙂',[]);return done()}
 if(x.hi&&(!x.left.length||ENG.test(raw.toLowerCase().trim()))&&x.W.length<7||x.laugh||x.nu){const m=x.t.match(pre3);say(`${x.laugh?'😄':x.nu?'אני כאן 🙂':(m?m[1]:'היי')+first()+'!'} במה אפשר לעזור?`,menu(B));return done()}
 if(x.think){say('אין לחץ, אני כאן 🙂',[]);return done()}
 if(x.oops){say('הכול בסדר 🙂',[]);return done()}
 if(x.yes){if(!ask&&!mineAll().length&&again())return done()
  if(ask==='more'||!mineAll().length)say('במה אפשר לעזור?',menu(B));else say('🙂 אם צריך עוד משהו, אני כאן.',[]);return done()}
 if(x.no){say('בסדר גמור, אני כאן אם צריך 🙂',[]);return done()}
 if(x.W.length<2&&!x.q){st.miss=missed+1;say('לא תפסתי. אפשר לכתוב במילים אחרות, או לבחור:',menu(B));return done()}
 pass(raw);say(x.q?DONT:`העברתי את זה ל${B.name}, והתשובה תגיע לכאן.`,x.q?[]:[menu(B)[0]]);return done()}
const ask_name=x=>x.price||x.hours||x.addr||x.dur;

function decide(B,b,ok,now,db){b.status=ok?'ok':'no';const old=b.from&&db&&db.bookings.find(o=>o.id===b.from&&o.status!=='no');if(old){if(ok){old.status='no';old.by='הוחלף בתור אחר'}else return{t:`השעה החדשה לא מסתדרת, סליחה. התור המקורי נשאר: ${old.svc}, ${dayName(old.day,now)} ב-${hm(old.t)}.`,o:[['move','שעה אחרת'],['agent','לדבר עם נציג']]}}if(!ok)return b.kind==='order'?{t:'סליחה, אי אפשר להכין את ההזמנה כרגע.',o:[['agent','לדבר עם נציג']]}:{t:`סליחה, ${dayName(b.day,now)} ב-${hm(b.t)} לא מסתדר. למצוא שעה אחרת?`,o:[['again','כן, שעה אחרת'],['agent','לדבר עם נציג']]};
 return b.kind==='order'?{t:`ההזמנה אושרה, מתחילים להכין 🙂\n${b.addr==='איסוף עצמי'?`מוכנה לאיסוף בעוד כ-${B.prep||20} דקות, ${B.addr}.`:`המשלוח יגיע בעוד כ-${B.eta||40} דקות.`}\nסך הכול: ${b.sum} ₪`,o:[]}:{t:`אושר! נתראה 🙂\n${b.svc}, ${dayName(b.day,now)} ב-${hm(b.t)}${B.addr?`\n${B.addr}`:''}\n\nצריך לשנות? פשוט לכתוב לי.`,o:[]}}
const remind=(B,b,now)=>({t:`תזכורת מ${B.name}: ${b.svc}, ${dayName(b.day,now)} ב-${hm(b.t)}.\nמגיעים?`,o:[['come:'+b.id,'כן, מגיעים'],['move:'+b.id,'לשנות שעה'],['drop:'+b.id,'לבטל']]});
root.Bot={faq,topics,topicOf,sure,read,H,openState,hoursText,respond,decide,remind,newState,greet,menu,hm,mins,ymd,toDate,addDays,dayName,money,slots,DAYS};
})(typeof globalThis!=='undefined'?globalThis:self);
