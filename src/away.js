
/* ===== الشيخ يعلّمه أول ما يدخل: كم غاب، وش زاد ونقص، وش صار، ووش الجديد في اللعبة =====
   مع كل حفظ نحفظ لقطة صغيرة (ls) من حال المخيم، ونقارن فيها يوم يرجع */
const NEWS=[{v:4,t:['كل إبلك صارت تتضارب تلقائي، حتى الفرديات والفحول المنتجة، والفحل ما يحتاج يرتاح، فكل النياق تروح لأجمل فحل عندك.','والمولود ياخذ أغلب جماله من أبوه، فالفحل المنتج ممكن يجيب فردية حتى من ناقة عادية.','الموسم الجديد كل واحد يبدأ بـ٣ فحول و٢٧ ناقة.','وإذا اخترت الفحل بنفسك من تبويب الإبل يمشي اختيارك. وزر «ضراب يدوي» يوقف التلقائي عن المتن اللي تبيه.']},{v:3,t:['الإبل الكبيرة صارت تموت من الكبر، حتى الفردية والفحل المنتج، وما أحد يدري متى.','الحوار ما عاد يصير فحل منتج، لازم يكبر ويجيب فرديتين.']},{v:2,t:['المزاين: تشوف الأشواط والجوايز ومين يدخل من إبلك قبل ما تبدأ، واللي ياخذ مركز يلبس وشاح ما ينشال.','في مخيم الشيوخ لوحة السلالة: كل فحل منتج وش جاب، وكل فردية من أمها وأبوها.','الفردية والفحل المنتج صاروا بالذهبي. الفردية جمالها ٨٠٪ وفوق، والفحل يصير منتج إذا جاب فرديتين.','المولود ياخذ جماله من أمه وأبوه. اختر الفحل الزين من تبويب الإبل.']},{v:1,t:['الشيخ صار يعلمك أول ما تدخل كم غبت ووش صار في غيابك.','الأسماء الطويلة على الخريطة ما عاد تنقص من طرف الشاشة.']}];
const NEWSV=NEWS[0].v,BUILD='@BUILD@',AWAY_MIN=5*6e4;
const snapMe=p=>({t:Date.now(),g:Math.round(p.gold),s:Math.floor(p.sheep),c:p.camels.length,m:sum(p.sol),l:(p.log||[]).slice(0,2)});
const cnt=(n,a,b,c,d)=>n===1?a:n===2?b:n<11?N(n)+' '+c:N(n)+' '+d;
function goneTxt(ms){const m=Math.floor(ms/6e4),d=Math.floor(m/1440),h=Math.floor(m%1440/60),q=m%60,o=[];if(d)o.push(cnt(d,'يوم','يومين','أيام','يوم'));if(h)o.push(cnt(h,'ساعة','ساعتين','ساعات','ساعة'));if(q&&!d)o.push(cnt(q,'دقيقة','دقيقتين','دقايق','دقيقة'));return o.join(' و')||'أقل من دقيقة'}
/* سطور السجل اللي انضافت بعد اللقطة */
function newLog(p,b){if(!b.l)return[];const l=p.log||[];if(!b.l.length)return l.slice();let i=l.findIndex((x,k)=>x===b.l[0]&&(b.l.length<2||l[k+1]===undefined||l[k+1]===b.l[1]));return i<0?l.slice():l.slice(0,i)}
const LOGI=[[/المركز (الأول|الثاني|الثالث) في شوط/,''+IC('maz')+''],[/هجم عليك|صددت هجوم/,''+IC('swords')+''],[/فرسان|أسر|أسير|فدية|نهب/,''+IC('chain')+''],[/^مات(ت)? .*(الجوع|الكبر)|جاع|ذُبح/,''+IC('skull')+''],[/^ولدت|فحل منتج!/,''+IC('camel')+''],[/اكتمل|اكتملت/,''+IC('hammer')+''],[/انباع|اشترى|بعت|ذهب/,''+IC('gold')+''],[/شيخ|زارك|عطاك|رسالة|تحالف|هدنة/,''+IC('sheikh')+'']];
function awayItems(p,b){const own=(p.reps||[]).length,seen={};let births=0;const o=[];for(const s of newLog(p,b)){const i=s.indexOf(': '),x=(i>0&&i<28?s.slice(i+2):s).replace(/^⚠\s*/,'');if(/^(ولدت ناقتك (بكرة جديدة|حوارة جديدة|حواراً جديداً))/.test(x)){births++;continue}if(own&&/^(انتصرت على|فشل هجومك|عاد جيشك|مات الشيخ)/.test(x))continue;
  if(seen[x]){seen[x].n++;continue}const bad=/هجم عليك|فرسان .*(نهبوا|أسروا)|من الجوع|من الكبر|ذُبح|موقوف|تنبيه/.test(x);o.push(seen[x]={x,n:1,bad,i:(LOGI.find(r=>r[0].test(x))||[0,'•'])[1]})}
 if(births)o.push({x:'صار عندك '+cnt(births,'مولود جديد','مولودين','مواليد','مولود'),n:1,i:''+IC('camel')+''});return o.filter(q=>q.bad).concat(o.filter(q=>!q.bad))}
/* اللي واقف الحين ويحتاج منه شي */
function awayNow(){const me=G.me,l=[],c=capOf(me),hd=holdOf(me);for(const a of G.att)if(a.to===me&&seenAtt(a))l.push(''+IC('swords')+' جيش '+esc(a.from.name)+' جاي عليك، يوصل بعد '+T(Math.max(0,a.at-G.now)));if(c)l.push(''+IC('chain')+' شيخك أسير عند '+esc(c.nm)+'، والفدية '+N(c.r)+' ذهب');if(hd)l.push(''+IC('horse')+' فرسان '+esc(hd.nm)+' جايين لشيخك');
 for(const v of G.vis)if(v.to===me&&!v.pre)l.push(''+IC('sheikh')+' شيخ '+esc(v.from.name)+(v.opt.mj?' له طلب في مخيم الشيوخ: ':v.state==='go'?' ساير عليك: ':' واقف عندك: ')+PURP[v.purpose]);for(const c of cpL(me))if(G.now>=(c.arr||0))l.push(''+IC('chain')+' '+whoN(c.w)+' '+esc(c.nm)+' مربوط عندك، باقي '+T(c.end-G.now));if(me.water<1||me.rodes<1)l.push(''+IC('wheat')+' إبلك جايعة، رقّ المرعى');return l}
function awayDiff(p,b){const l=[];if(b.g===undefined)return l;const d=(now,was,ic,nm,up,dn)=>{const x=Math.round(now-was);if(x)l.push(ic+' '+nm+' '+(x>0?up:dn)+' '+N(Math.abs(x))+'، وصار '+N(now))};d(Math.round(p.gold),b.g,''+IC('gold')+'','الذهب','زاد','نقص');d(Math.floor(p.sheep),b.s,''+IC('sheep')+'','الغنم','زاد','نقص');d(p.camels.length,b.c,''+IC('camel')+'','الإبل','زادت','نقصت');d(sum(p.sol),b.m,''+IC('swords')+'','الجنود في المخيم','زادوا','نقصوا');return l}
let AW=null,awUpd=false;
function showAway(b,force){const me=G.me;if(!me||!me.tourDone)return false;const ms=b?Math.max(0,Date.now()-b.t):0,it=b?awayItems(me,b):[],nw=awayNow(),nv=me.nwv||0,news=NEWS.filter(x=>x.v>nv).flatMap(x=>x.t).slice(0,6);
 if(!force&&ms<AWAY_MIN&&!it.length&&!news.length&&!awUpd)return false;
 const sec=(t,l)=>l.length?'<div style="margin-top:8px"><b style="color:#ffd36a">'+t+'</b>'+l.map(x=>'<div>'+x+'</div>').join('')+'</div>':'',df=b?awayDiff(me,b):[],top=it.slice(0,8);
 closeSheet();shMode='away';shSay('');$('shm').innerHTML='<div style="max-height:min(46vh,400px);overflow-y:auto;white-space:normal;overscroll-behavior:contain"><div>حيّاك الله يا '+esc(me.name)+'.'+(b?' غبت عنا <b>'+goneTxt(ms)+'</b>.':'')+'</div>'+sec(''+IC('sparkle')+' نزل تحديث',awUpd?['اضغط «حدّث اللعبة» عشان يوصلك الجديد.']:[])+sec(''+IC('sparkle')+' الجديد في اللعبة',news.map(x=>'• '+esc(x)))+(b&&b.g!==undefined?sec('مخيمك',df.length?df:['كل شي على ما تركته.']):'')+(b&&b.l?sec('اللي صار وأنت غايب',top.length?top.map(q=>(q.i)+' '+esc(q.x)+(q.n>1?' ('+N(q.n)+' مرات)':'')):['ما صار شي، الأمور طيبة.']):'')+(it.length>8?'<div class="mut" style="color:inherit;opacity:.8">وباقي '+N(it.length-8)+' في السجل.</div>':'')+sec('الحين',nw)+'</div>';
 $('shopts').innerHTML=(awUpd?'<button data-h="aw_up">'+IC('refresh')+' حدّث اللعبة</button>':'')+(it.length?'<button data-h="aw_log">'+IC('scroll')+' السجل</button>':'')+(unread()?'<button data-h="aw_note">'+IC('note')+' الرسايل ('+N(unread())+')</button>':'');$('shnext').hidden=false;$('shnext').textContent='تمام';$('shskip').hidden=true;return true}
function closeAway(){$('sheikh').hidden=true;shMode='';$('shopts').innerHTML='';if(G.me&&(G.me.nwv||0)<NEWSV)act(p=>{p.nwv=NEWSV})}
/* ننتظر لين توصل الهجمات والزيارات وتنحسم المتأخرة، وبعدها يتكلم */
function askAway(b){AW={b,at:Date.now()+2500,max:Date.now()+12000}}
function awayTick(){if(!AW||!G.me)return false;if(G.me.tourDone&&!shMode&&!sheet&&$('sheikh').hidden&&$('cpick').hidden&&Date.now()>=AW.at){const due=G.att.some(a=>(a.to===G.me||a.from===G.me)&&G.now>=a.at)||G.vis.some(v=>v.pre&&G.now>=v.at);if(!due||Date.now()>AW.max){const b=AW.b;AW=null;showAway(b)}}return!!AW}
/* فحص النسخة: عند بدء اللعبة، وكل ٣ دقايق، وكل ما رجع التبويب للظهور.
   عند الفتح أو الرجوع للعبة من الخلفية: إذا فيه نسخة أجدد نحدّث تلقائيًا مرة وحدة
   (مع حارس نصف ساعة لنفس النسخة عشان ما ندخل حلقة إذا الكاش مصرّ على القديمة)،
   لأن أغلب اللاعبين يرجعون للعبة من الخلفية بدون إقلاع بارد — والشريط اليدوي لحاله
   خلّاهم على نسخ قديمة ما وصلها إصلاح المزاين. أثناء اللعب المستمر ما فيه إعادة
   تحميل قسرية — الشريط بس. */
let hidB=null,verNew='',verAt=0;
const verDiff=(v,b)=>typeof v==='string'&&!!v&&v!==b;
function updTried(v){try{const o=JSON.parse(localStorage.getItem('updTry')||'null');return!!o&&o.v===v&&Date.now()-o.t<30*6e4}catch(e){return false}}
function updGo(){try{localStorage.setItem('updTry',JSON.stringify({v:verNew,t:Date.now()}))}catch(e){}if(typeof save==='function'&&G.me)try{save()}catch(e){}location.replace(location.pathname+'?v='+encodeURIComponent(verNew||Date.now()))}
function showUpd(){const el=$('updbar');if(!el)return;if(!awUpd){el.hidden=true;el.innerHTML='';return}
 el.innerHTML='<span>'+IC('sparkle')+' نزل تحديث للعبة'+(updTried(verNew)?' — إذا ما تغيّر شي، سكّر اللعبة وافتحها من جديد':'')+'</span><button type="button" id="updgo">حدّث اللعبة</button>';el.hidden=false;
 $('updgo').onclick=updGo}
async function checkVer(force,boot){if(BUILD==='@BUILD@')return;const now=Date.now();if(!force&&now-verAt<6e4)return;verAt=now;
 try{const r=await fetch('version.json?t='+now,{cache:'no-store'});if(!r.ok)return;const v=(await r.json()).v;
  if(verDiff(v,BUILD)){verNew=v;awUpd=true;if(boot&&!updTried(v)){updGo();return}}else{verNew='';awUpd=false}showUpd()}catch(e){}}
checkVer(true,true);setInterval(()=>{if(!document.hidden)checkVer()},3*6e4);
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(G.me)hidB=snapMe(G.me);return}checkVer(true,true);if(!G.me)return;const b=hidB;hidB=null;if(!b||Date.now()-b.t<AWAY_MIN)return;askAway(b)});
$('shopts').addEventListener('click',e=>{const x=e.target.closest('button[data-h]'),k=x&&x.dataset.h;if(!k||!k.startsWith('aw_'))return;e.stopImmediatePropagation();if(k==='aw_up'){updGo();return}closeAway();openTab(k==='aw_log'?'l':'n');refresh()},true);
GUIDE.push(['وش صار وأنت غايب؟','أول ما تدخل يعلمك الشيخ كم غبت، ووش زاد ونقص، ومن هجم عليك أو ساير عليك، ووش الجديد في اللعبة. وكل شي باقي في تبويب السجل.']);
