/* ================= الرجوع اليومي والأحداث اليومية =================
   «اليوم» هنا يوم اللعبة (٢٤ ساعة لعب من G.now)، فتتوافق المكافآت والمهام
   والحدث مع سرعة الموسم الحالية: بالسرعة ×١ اليوم يوم حقيقي، وبفترة
   التجربة ×١٠ يمر يوم اللعبة في ساعتين و٢٤ دقيقة حقيقية. */
const dayIdx=(h=G.now)=>Math.floor(Math.max(0,h)/24);
const DAILY_EVENTS=[
 {k:'rain',bg:'#14507a',fg:'#ffffff',t:''+IC('rain')+' مطر وربيع',d:'المرعى ينتج الضعف اليوم: ماء ورودس أكثر لقطيعك.'},
 {k:'caravan',bg:'#f2c94c',fg:'#2a1c10',t:''+IC('basket')+' قافلة تجار',d:'أسعار السوق أحسن اليوم: الخروف أرخص، وإبل السوق مخفّضة، والبيع السريع أغلى.'},
 {k:'gift',bg:'#14663a',fg:'#ffffff',t:''+IC('handshake')+' يوم العطا',d:'العرف من الزيارات والعطا مضاعف اليوم (ضمن السقف اليومي).'},
 {k:'storm',bg:'#6b4f35',fg:'#ffffff',t:''+IC('storm')+' عاصفة رملية',d:'السفر أبطأ اليوم بـ٣٠٪: الشيخ وشوير والجيش يأخذون وقت أطول.'},
 {k:'drought',bg:'#a34d08',fg:'#ffffff',t:''+IC('sun')+' جفاف',d:'إنتاج المرعى النص اليوم. انتبه للماء والرودس.'},
 {k:'guest',bg:'#6d3b8a',fg:'#ffffff',t:''+IC('sheikh')+' ضيف عابر',d:'مرّ ضيف بمخيمك. أكرمه بخروفين من بطاقة اليوم ويرجع لك بخبر وذهب.'}];
const dailyEvent=(d=dayIdx())=>DAILY_EVENTS[((G.season.num*3+d)%DAILY_EVENTS.length+DAILY_EVENTS.length)%DAILY_EVENTS.length];
const evIs=k=>dailyEvent().k===k;
const evProdMul=()=>evIs('rain')?2:evIs('drought')?.5:1;
const evTravelMul=()=>evIs('storm')?1.3:1;
const evRelMul=()=>evIs('gift')?2:1;
const sheepPrice=()=>evIs('caravan')?12:SHEEP_G;
const camelBuyPrice=c=>Math.round(c.listP*(evIs('caravan')?.85:1));
const camelSellPrice=c=>Math.round(price(c)*(evIs('caravan')?.7:.6));
/* مكافآت السلسلة: الذهب اليومي الأساسي ~١٥٠ وإنتاج المرعى يبدأ ٢٠،
   فالمكافآت محفزة بدون ما تنافس دخل اللعب نفسه. */
const STREAK_R=[{g:30},{w:20,r:20},{s:3},{g:50},{w:40,r:40},{s:5},{g:100,s:3}];
const rewardTxt=r=>[r.g?N(r.g)+' ذهب':'',r.w?N(r.w)+' ماء':'',r.r?N(r.r)+' رودس':'',r.s?(r.s===1?'خروف':r.s===2?'خروفين':N(r.s)+' خرفان'):''].filter(Boolean).join(' و');
const DAILY_TASKS=[['up','رقّ مبنى',15],['train','درّب جنود',10],['visit','سيّر الشيخ أو شوير',15]];
const DAILY_BONUS=20;
function dailyOf(p){const d=dayIdx();if(!p.daily||p.daily.d!==d){const old=p.daily||{};p.daily={d,streak:old.streak||0,last:old.last===undefined?-9:old.last,tasks:{},guest:0}}return p.daily}
function streakNext(p){const dy=dailyOf(p);return dy.last===dayIdx()-1?dy.streak+1:1}
function claimDaily(p){const dy=dailyOf(p),d=dayIdx();if(dy.last===d)return false;dy.streak=streakNext(p);dy.last=d;const r=STREAK_R[(dy.streak-1)%7];
 if(r.g)p.gold+=r.g;if(r.w)p.water=Math.min(cap(p),p.water+r.w);if(r.r)p.rodes=Math.min(cap(p),p.rodes+r.r);if(r.s)p.sheep=Math.min(sheepCap(p),p.sheep+r.s);
 log(p,'مكافأة اليوم '+N(((dy.streak-1)%7)+1)+' من السلسلة: '+rewardTxt(r));return true}
function dailyTask(p,k){if(!p||p.season!==G.season.num)return false;const dy=dailyOf(p);if(dy.tasks[k])return false;const t=DAILY_TASKS.find(x=>x[0]===k);if(!t)return false;dy.tasks[k]=1;p.gold+=t[2];log(p,'مهمة اليوم: '+t[1]+' (+'+N(t[2])+' ذهب)');
 if(DAILY_TASKS.every(x=>dy.tasks[x[0]])&&!dy.tasks.bonus){dy.tasks.bonus=1;p.gold+=DAILY_BONUS;log(p,'كملت مهام اليوم كلها (+'+N(DAILY_BONUS)+' ذهب)')}return true}
function guestDaily(p){const dy=dailyOf(p);if(!evIs('guest')||dy.guest||p.sheep<2)return false;dy.guest=1;p.sheep-=2;p.gold+=45;p.xp+=5;log(p,'أكرمت الضيف العابر، وترك لك ٤٥ ذهب وخبرة');return true}
function nextGoal(p){if(p.b.tent<3){const c=cost(p.b.tent+1,'tent').g;return{t:'ارفع الخيمة لمستوى ٣ ويفتح لك شوير',left:Math.max(0,c-p.gold),unit:'ذهب'}}
 const ups=Object.keys(BN).filter(b=>p.b[b]<10&&p.b[b]+1<=Math.max(p.b.tent,b==='tent'?10:0)&&!p.qs.some(q=>q.b===b)).map(b=>({b,c:cost(p.b[b]+1,b).g})).sort((a,b)=>a.c-b.c);
 const mazAt=[120,240,360,480,600,720].find(x=>x>G.now);
 if(ups.length&&p.gold>=ups[0].c)return{t:'تقدر ترقّي '+BN[ups[0].b]+' الحين بـ '+N(ups[0].c)+' ذهب',left:0,unit:''};
 if(mazAt&&mazAt-G.now<=48)return{t:'المزاين الجاي بعد '+T(mazAt-G.now)+'، جهّز أجمل إبلك',left:0,unit:''};
 if(ups.length)return{t:'رقّ '+BN[ups[0].b]+' بـ '+N(ups[0].c)+' ذهب',left:ups[0].c-p.gold,unit:'ذهب'};
 return{t:'حافظ على صدارة الترتيب لين نهاية الموسم',left:0,unit:''}}
function dailyCard(){const me=G.me;if(!me||G.now>=SEASON)return'';const dy=dailyOf(me),ev=dailyEvent(),d=dayIdx(),claimed=dy.last===d,st=claimed?dy.streak:streakNext(me),slot=((st-1)%7)+1,r=STREAK_R[slot-1],done=DAILY_TASKS.filter(t=>dy.tasks[t[0]]).length,goal=nextGoal(me);
 if(ui.dailyClosed===d)return'<div class="evbar" style="display:flex;justify-content:space-between;align-items:center;gap:8px;background:'+ev.bg+';color:'+ev.fg+'"><span>'+ev.t+' · مهام اليوم '+N(done)+'/'+N(3)+(claimed?'':' · '+IC('gift')+' مكافأتك تنتظرك')+'</span><button data-act="daily_open" class="go">اليوم</button></div>';
 return'<div class="card" style="margin-top:4px;border-color:'+ev.bg+'"><h3><span class="evpill" style="background:'+ev.bg+';color:'+ev.fg+'">'+ev.t+'</span><span class="row"><span class="mut">اليوم '+N(d+1)+'</span><button data-act="daily_close" aria-label="إغلاق بطاقة اليوم">✕</button></span></h3>'
 +'<div>'+ev.d+'</div>'
 +(claimed?'<div class="mut">'+IC('gift')+' أخذت مكافأة اليوم '+N(slot)+' من السلسلة. ارجع بكرة تكبر مكافأتك.</div>':'<div class="row"><span>'+IC('gift')+' مكافأة دخولك، اليوم '+N(slot)+' من السلسلة: <b>'+rewardTxt(r)+'</b></span><button class="pri" data-act="daily_claim">استلم</button></div>')
 +'<div>'+DAILY_TASKS.map(t=>'<div>'+(dy.tasks[t[0]]?''+IC('check')+'':''+IC('square')+'')+' '+t[1]+' <span class="mut">(+'+N(t[2])+' ذهب)</span></div>').join('')
 +'<div class="mut">'+(dy.tasks.bonus?''+IC('trophy')+' أخذت مكافأة إكمال المهام (+'+N(DAILY_BONUS)+' ذهب)':'كمل الثلاث وخذ +'+N(DAILY_BONUS)+' ذهب زيادة')+'</div></div>'
 +(ev.k==='guest'?(dy.guest?'<div class="mut">'+IC('sheikh')+' أكرمت ضيف اليوم، الله يخلف عليك.</div>':'<div class="row"><span>الضيف عند مخيمك</span><button class="pri" data-act="daily_guest" '+(me.sheep<2?'disabled':'')+'>أكرمه بخروفين</button></div>'):'')
 +'<div class="mut">'+IC('target')+' هدفك الجاي: '+goal.t+(goal.left?' · باقي لك '+N(goal.left)+' '+goal.unit:'')+'</div></div>'}
GUIDE.push(['اليوم والمكافآت','كل يوم لعب له حدث واحد للكل: مطر يضاعف إنتاج المرعى، قافلة ترخّص السوق، يوم عطا يضاعف العرف، عاصفة تبطئ السفر، جفاف ينقّص الإنتاج، أو ضيف عابر تكرمه. وببطاقة اليوم مكافأة دخول تكبر ٧ أيام إذا دخلت كل يوم وتنقطع إذا فاتك يوم، و٣ مهام يومية: رقّ مبنى، درّب جنود، سيّر الشيخ أو شوير.']);
