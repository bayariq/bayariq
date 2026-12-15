
/* ===== خريطة وحدة: تقريب وتبعيد بإصبعين ===== */
const U=150,AX=452,OX=420,OY=300,MK={x:50*U,y:50*U}; // U: كم وحدة رسم لكل درجة على الخريطة، AX: بداية مخيم الجنود جنب المخيم
(function(){const st=document.createElement('style');
 st.textContent='#cv{position:fixed;inset:0;width:100%;height:100%;touch-action:none;background:#e0ad6c}#chips{position:fixed;inset:0;pointer-events:none;overflow:hidden}'
 +'#hud{position:fixed;left:0;right:0;top:0;z-index:8;padding:calc(6px + env(safe-area-inset-top,0px)) 8px 0;display:flex;flex-direction:column;gap:5px;pointer-events:none}#hud>*{pointer-events:auto;max-width:640px;width:100%;margin-inline:auto}'
 +'#hud .top{background:rgba(42,28,16,.88);color:#f5e3bd;border-radius:10px;padding:3px 4px 3px 4px;padding-inline-start:10px;flex-wrap:nowrap;gap:6px}.clock{font-weight:700;font-size:.8rem;white-space:nowrap}#speed{flex-wrap:nowrap;gap:4px;flex:none}#speed button{padding:3px 9px;min-height:32px;font-size:.78rem;border-radius:8px;border-width:0}'
 +'.res{gap:3px!important}.res div{border-radius:9px;border-width:1.5px!important;box-shadow:0 1px 4px rgba(60,30,5,.25)}'
 +'#alerts{display:flex;flex-direction:column;gap:3px;position:relative}#alerts .alert{background:var(--card);border-radius:9px;border-width:1.5px;padding:4px 10px;padding-inline-end:46px;font-size:.8rem;line-height:1.5;box-shadow:0 1px 4px rgba(60,30,5,.25)}#alerts .alert:nth-last-child(2):first-child{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.so #alerts,.so #fxwarn .v,.so #demo,.so #zoomb{display:none}.clock span{margin-inline-end:9px}#alerts .alert.n{border-color:var(--line);color:var(--fg);font-weight:400}#alerts .alert.bad{background:#a82a2a;color:#fff;border-color:#fff}#alerts button{position:absolute;left:3px;top:3px;min-height:25px;padding:0 8px;font-size:.75rem;border-radius:7px}'
 +'#zoomb{position:fixed;left:10px;bottom:calc(92px + env(safe-area-inset-bottom,0px));z-index:7;display:flex;flex-direction:column;gap:6px}#zoomb button{width:44px;height:44px;padding:0;font-size:1.4rem;line-height:1;border-radius:12px;box-shadow:0 2px 6px rgba(50,25,5,.35)}'
 +'#tabs{position:fixed;left:0;right:0;bottom:0;z-index:20;display:flex;gap:0;background:#2a1c10;padding:4px 4px calc(4px + env(safe-area-inset-bottom,0px));box-shadow:0 -2px 8px rgba(40,20,5,.35)}#tabs button{flex:1;min-width:0;padding:3px 0;border:0;background:none;color:#f5e3bd;font-size:.68rem;border-radius:9px;white-space:nowrap}#tabs button span{display:block;font-size:1.25rem;line-height:1.25}#tabs button[aria-pressed=true]{background:var(--acc);color:#fff}'
 +'#sheet{position:fixed;left:0;right:0;bottom:calc(60px + env(safe-area-inset-bottom,0px));z-index:10;margin-inline:auto;max-width:640px;background:var(--bg);border-radius:16px 16px 0 0;box-shadow:0 -4px 18px rgba(40,20,5,.4);animation:shu .18s ease-out}#sheet .in{max-height:min(56vh,560px);overflow-y:auto;overscroll-behavior:contain;padding:12px 12px 16px;display:flex;flex-direction:column;gap:10px;touch-action:pan-y}#sheet.obj .in{max-height:min(46vh,460px)}#shx{position:absolute;left:8px;top:-20px;width:40px;height:40px;padding:0;border-radius:50%;z-index:1;box-shadow:0 2px 6px rgba(40,20,5,.35)}@keyframes shu{from{transform:translateY(30px);opacity:.3}}'
 +'#sheet .card,#sheet button{border-radius:10px}#bcard:empty,#panel:empty{display:none}#bcard,#panel{display:flex;flex-direction:column;gap:10px}#sheikh.up{bottom:auto!important;top:var(--hud,120px)}'
 +'.gd{border:2px solid var(--line);background:var(--card);border-radius:10px}.gd details{border-bottom:1px solid var(--line)}.gd details:last-child{border:0}.gd summary{cursor:pointer;padding:10px 12px;font-weight:700}.gd p{margin:0;padding:0 12px 12px;line-height:1.8;color:var(--mut)}'
 +'@media (prefers-reduced-motion:reduce){#sheet{animation:none}}';document.head.appendChild(st)})();
const cam={x:MK.x,y:MK.y,z:.9};let fly=null,vel=null,VWp=innerWidth,VHp=innerHeight,ready=false,hudH=120;
const ZMIN=()=>Math.min(VWp,VHp)/(112*U),ZMAX=2.4,clampZ=z=>Math.max(ZMIN(),Math.min(ZMAX,z));
/* ---- مكان كل مخيم على الأرض: نبعّد المتلاصقين بنفس الطريقة عند كل اللاعبين ---- */
let placeKey='',PL={};
function places(){const ps=G.players.slice().sort((a,b)=>a.uid<b.uid?-1:1),key=ps.map(p=>p.uid+p.x.toFixed(2)+','+p.y.toFixed(2)).join();if(key===placeKey)return PL;placeKey=key;
 const D=8.8,a=ps.map(p=>({u:p.uid,x:p.x,y:p.y}));for(let n=0;n<60;n++){let mv=false;for(let i=0;i<a.length;i++){for(let j=i+1;j<a.length;j++){let dx=a[j].x-a[i].x,dy=a[j].y-a[i].y,d=Math.hypot(dx,dy);if(d>=D)continue;if(d<.01){dx=1;dy=.3*(i-j);d=Math.hypot(dx,dy)}const k=(D-d)/d/2;a[i].x-=dx*k;a[i].y-=dy*k;a[j].x+=dx*k;a[j].y+=dy*k;mv=true}
   let dx=a[i].x-50,dy=a[i].y-50,d=Math.hypot(dx,dy);if(d<7.4){if(d<.01){dx=1;dy=1;d=1.4}a[i].x=50+dx/d*7.4;a[i].y=50+dy/d*7.4;mv=true}}if(!mv)break}
 PL={};a.forEach(q=>PL[q.u]={x:q.x*U,y:q.y*U});return PL}
const home=u=>places()[u];
const scr=(x,y)=>[(x-cam.x)*cam.z+VWp/2,(y-cam.y)*cam.z+VHp/2],wld=(sx,sy)=>[(sx-VWp/2)/cam.z+cam.x,(sy-VHp/2)/cam.z+cam.y];
/* نطير لمكان، ونخليه في نص الجزء الظاهر فوق البطاقة */
function flyTo(x,y,z,ms=650){z=clampZ(z);const sh=$('sheet'),b=sheet&&!sh.hidden?sh.offsetHeight+60:64,mid=(hudH+(VHp-b))/2,ty=y-(mid-VHp/2)/z;if(!ready||ms<=0||matchMedia('(prefers-reduced-motion:reduce)').matches){cam.x=x;cam.y=ty;cam.z=z;fly=null;return}fly={a:{...cam},b:{x,y:ty,z},t0:performance.now(),ms};vel=null}
function flyCamp(v){const h=G.me&&home(G.uid);if(!h)return;const z=Math.min(1.1,(Math.min(VWp,640)-6)/VW);if(v==='army')flyTo(h.x-OX+AX+200,h.y-OY+235,z);else flyTo(h.x-OX+200,h.y-OY+campLay(G.me).H/2,Math.min(z,(VHp-hudH-70)/Math.min(campLay(G.me).H,620)))}
function flyMarket(){flyTo(MK.x,MK.y-60,.62)}
/* ---- البطاقة السفلية ---- */
function openTab(v){tab=v;sheet='tab';selB=selT=selP=null;selC=0;showSheet()}
function closeSheet(){sheet='';selB=selT=selP=null;selC=0;ui.ren=0;ui.gconf='';showSheet()}
function showSheet(){const s=$('sheet');s.hidden=!sheet;s.className=sheet;document.body.classList.toggle('so',!!sheet);if(G.me)panel()}
const GUIDE=[['وش الهدف؟','موسم يدوم ٣٠ يوماً. تبني مخيمك وتكبّر إبلك وجيشك، وتتحالف وتهاجم، وفي النهاية الأعلى في الترتيب يفوز.'],['الخريطة','قرّب وبعّد بإصبعينك وحرّك بإصبع. اضغط على أي مبنى أو ناقة أو مخيم أو شيخ ماشي تشوف تفاصيله. وزر ⛺ يرجّعك لمخيمك.'],['الذهب','الذهب من المنجم، وكل ما طورته زاد. والخيمة تعطيك ١٠٠ ثابتة باليوم وتفتح مستويات باقي المباني. وتقدر ترقّي أكثر من مبنى بنفس الوقت ما دام عندك ذهب.'],['الإبل والإضراب','الإبل تتكاثر لحالها: الناقة الجاهزة تضرب أي بعير جاهز، والحمل ٤٨ ساعة. الفردية (★) ناقة غالية، وتقدر تضربها يدوياً بفحل منتج. المولود الأنثى بكرة، والذكر حوار.'],['الغنم والجيش','الجنود يتعشون كل يوم الساعة ٨ الليل، كل ١٠ على خروف. تشتري الخرفان من السوق. إذا قلّت أكلوا من الإبل الكبيرة، وإذا خلصت ضعف الجيش.'],['الرتب','جندي، عريف، فارس، قايد، عقيد، ثم زعيم. كل رتبة تزيد قوة الجيش حتى ٣٠٪.'],['الشيخ والزيارات','الشيخ يزور لاعب: تحالف، هدنة، إضراب فحل منتج، أخبار، أو عطا. تشوفه يمشي على الخريطة رايح وراجع، وهو مسافر ما تقدر ترسله ولا تشد مخيمك.'],['الشدّ','اضغط على مخيم حليفك واختر «شُدّ جنبه»: ينقل مخيمك عنده بـ٢٥ ذهب لكل ساعة سفر، مرة كل ٢٤ ساعة.'],['الهجوم والحماية','أول ٧٢ ساعة تحت حماية اللاعب الجديد، وتنتهي لو هاجمت أنت. الهجوم يأخذ وقت سفر بحسب البعد، وتشوف جيشك على الخريطة رايح وراجع بالغنيمة. وإذا جاك هجوم يطلع لك تحذير أحمر وتشوفه في الطريق.']];
const pGuide=()=>'<div class="gd">'+GUIDE.map((g,i)=>'<details'+(i?'':' open')+'><summary>'+g[0]+'</summary><p>'+g[1]+'</p></details>').join('')+'</div>';
function playerCard(p){const me=G.me,al=alliesOf(me).some(a=>a.uid===p.uid),k=me.known[p.name],w=al?shedWhy(me,p):'',pl=shedPlan(me,p),away=me.away>G.now,out=G.att.some(a=>a.from===me&&a.to===p);
 return'<div class="card"><h3><span>⛺ '+p.name+'</span><span class="mut">'+(al?'حليفك':'يبعد '+T(dist(me,p)))+'</span></h3><div class="mut">الخيمة مستوى '+N(p.b.tent)+'، الإبل '+N(p.camels.length)+'، النقاط '+N(score(p))+(prot(p)?'، 🛡 محمي '+T(p.protEnd-G.now):'')+'</div><div class="mut">'+(k?'دفاعه المكشوف '+N(k.d)+' (قبل '+T(G.now-k.t)+')':'دفاعه غير معروف. اكشفه بالطلائع.')+(out?' · جيشك في الطريق له':'')+'</div></div>'+
 '<div class="card"><h3><span>⚔️ الهجوم</span></h3><div class="row">'+[.25,.5,1].map(x=>'<button data-act="pct" data-v="'+x+'" aria-pressed="'+(selPct===x)+'">'+N(x*100)+'٪</button>').join('')+'<button class="pri" data-act="go" data-v="'+p.name+'" '+(prot(p)?'disabled':'')+'>هاجم</button><button data-act="sc" data-v="'+p.name+'" '+(me.sol.tal<5?'disabled':'')+'>اكشف (٥ طلائع)</button></div></div>'+
 '<div class="card"><h3><span>🧔 أرسل الشيخ</span><span class="mut">'+(away?'مسافر '+T(me.away-G.now):'متاح')+'</span></h3><div class="row"><select data-k="purp">'+selopt(Object.keys(PURP).map(x=>[x,PURP[x]]),ui.purp,'المقصد')+'</select></div>'+visitOpts(p)+'<button class="pri" data-act="vs" '+(away||!ui.purp?'disabled':'')+'>سير</button></div>'+
 (al?'<div class="card"><h3><span>🐪 الشدّ</span></h3>'+(ui.gconf===p.uid&&!w?'<div>سفر '+T(pl.t)+' وتكلفته '+N(pl.cost)+' ذهب. يقرب الإمداد بينكم، لكنك تقرب من أعدائه.</div><div class="row"><button class="pri" data-act="shedok" data-v="'+p.uid+'">أكّد الشدّ</button><button data-act="shedno">إلغاء</button></div>':'<div class="row"><button class="pri" data-act="shed" data-v="'+p.uid+'"'+(w?' disabled':'')+'>شُدّ جنبه</button></div><div class="mut">'+(w||N(pl.cost)+' ذهب وسفر '+T(pl.t)+'.')+'</div>')+'</div>':'')}
function tripCard(p){const i=tripInfo(p),to=G.byUid[p.trip.to];if(!i||!to)return'<div class="mut">وصل الشيخ.</div>';const cg=i.cargo==='sheep'?'معه ٣ خرفان 🐑':i.cargo==='camel'?'معه ناقة 🐪':'ما معه شي';const th=p.thalul?'، راكب الذلول':'';
 return'<div class="card"><h3><span>🧔 شيخ '+p.name+'</span><span class="mut">'+(PURP[p.trip.pu]||'زيارة')+'</span></h3><div>'+(i.ph==='go'?'رايح إلى '+to.name+'، يوصل بعد '+T(p.trip.at-G.now):i.ph==='wait'?'واقف عند '+to.name+' ينتظر الرد':'راجع من '+to.name+'، يوصل بعد '+T(i.left))+'</div><div class="mut">'+cg+th+'</div></div>'}
let touching=0;
function panel(){if(!G.me)return;const s=$('sheet');if(!sheet){for(const i of['bcard','panel']){$(i).innerHTML='';$(i).dataset.h=''}return}
 const ac=document.activeElement;if(ac&&(ac.tagName==='SELECT'||ac.tagName==='INPUT'&&ac.type!=='checkbox')&&s.contains(ac))return;if(performance.now()-touching<350)return;
 const F={c:pC,s:pS,m:pM,k:pK,t:pT,r:pR,l:pL,ad:pAd,gd:pGuide};
 if(sheet==='tab'){setH('bcard','');setH('panel',F[tab]())}
 else{setH('panel','');const p=selP&&G.byUid[selP.uid];setH('bcard',selT?tCard(selT):selC?camelCard(selC):selB?(selB==='spen'?tCard('sheep'):bCard(selB)):selP&&selP.m?marchCard(selP.m):p?(selP.trip?tripCard(p):playerCard(p)):'')}}
document.addEventListener('pointerdown',e=>{if(e.target.closest('#sheet'))touching=performance.now()},true);
document.addEventListener('change',e=>{if(e.target.tagName==='SELECT'){e.target.blur();panel()}});
HELPT.push(['guide','شرح اللعبة كامل']);
/* ---- الشيخ في الطريق ---- */
function tripInfo(p){const r=p.trip;if(!r||r.s!==p.season||!G.byUid[r.to])return null;const bk=r.back||(G.now>=r.at+WAIT_H?r.at+WAIT_H:0);
 if(G.now<r.at)return{ph:'go',f:Math.max(0,(G.now-r.dep)/(r.at-r.dep)),cargo:r.cargo};if(!bk)return{ph:'wait',f:1,cargo:r.cargo};const f=(G.now-Math.max(bk,r.at))/r.dur;return f>=1?null:{ph:'back',f:1-f,cargo:r.cargo==='camel'?'camel':'',left:(1-f)*r.dur}}
const front=u=>{const h=home(u);return h&&{x:h.x-OX+206,y:h.y-OY+196}};
let TRIPS=[];
function drawTrips(t){TRIPS=[];const z=cam.z,k=Math.max(1.35,23/(z*26));for(const p of G.players){const i=tripInfo(p);if(!i)continue;const a=front(p.uid),b=front(p.trip.to);if(!a||!b)continue;
  const bend=(hash(p.trip.at*97|0,2)-.5)*.16,mx=(a.x+b.x)/2-(b.y-a.y)*bend,my=(a.y+b.y)/2+(b.x-a.x)*bend,q=f=>{const u=1-f;return[u*u*a.x+2*u*f*mx+f*f*b.x,u*u*a.y+2*u*f*my+f*f*b.y]};
  g.save();g.setLineDash([10/z,9/z]);g.lineWidth=2.6/z;g.lineCap='round';g.strokeStyle=p.uid===G.uid?'rgba(156,42,30,.75)':'rgba(92,52,20,.5)';g.beginPath();g.moveTo(a.x,a.y);g.quadraticCurveTo(mx,my,b.x,b.y);g.stroke();g.restore();
  const f=i.ph==='wait'?1:i.f,W=i.ph==='wait'?1:0,xy=q(f),x=xy[0]+W*(hash(p.trip.dep*31|0,6)<.5?-1:1)*(46+hash(p.trip.dep*53|0,7)*60),y=xy[1]+W*(6+hash(p.trip.dep*71|0,8)*22),[x2]=q(Math.min(1,f+.01)),[x1]=q(Math.max(0,f-.01)),dir=(x2-x1>=0?1:-1)*(i.ph==='back'?-1:1),mv=i.ph!=='wait',fr=mv?Math.floor(t*5)%4:0;
  if(i.cargo==='camel'){const cm=p.camels.find(c=>c.id===p.trip.cam),ob=cm||{color:p.color,sex:'f',sp:false};put(camelSp(ob,cm?stage(p,cm):5,mv?'walk':'stand',fr),x-dir*(p.thalul?48:34)*k,y+2*k,.78*k,dir<0)}
  if(i.cargo==='sheep')for(let j=0;j<3;j++)put(sprite('sheep',22,18,9,14,sheepDraw),x-dir*((p.thalul?32:19)+j*13)*k,y+(j%2?4:-1)*k+(mv?Math.abs(Math.sin(t*7+j*2))*-1.4*k:0),.95*k,dir<0);
  if(p.thalul)put(thalulSp(mv?Math.floor(t*7)%4:-1,1),x,y,.82*k,dir<0);else put(sheikhSp(mv?Math.floor(t*4)%2:0),x,y,1.3*k,dir<0);
  if(z<.75&&Math.min(Math.hypot(x-a.x,y-a.y),Math.hypot(x-b.x,y-b.y))*z>44)label(p.uid===G.uid?'شيخك':'شيخ '+p.name,x,y+9*k,11,p.uid===G.uid?'#b8392e':'rgba(42,28,16,.86)');
  TRIPS.push({p,x:x-dir*12*k,y:y-12*k,r:30*k})}}
/* ---- الجيش في الطريق: جيشك رايح وراجع، والجيش الجاي عليك ---- */
function marches(){const me=G.me,l=[];for(const a of G.att)if(a.kind==='go'&&a.dep!==undefined){const own=a.from===me;l.push({id:a.id,own,a:a.from.uid,b:a.to.uid,who:own?a.to.name:a.from.name,ph:'go',f:Math.max(0,Math.min(1,(G.now-a.dep)/(a.at-a.dep))),left:Math.max(0,a.at-G.now),army:a.army,camels:[],gold:0,col:a.from.color})}
 (me.ret||[]).forEach(r=>{const q=r.fr&&G.byUid[r.fr];if(q)l.push({id:'r'+r.dep.toFixed(4)+r.fr,own:true,a:me.uid,b:r.fr,who:q.name,ph:'back',f:1-Math.max(0,Math.min(1,(G.now-r.dep)/(r.at-r.dep))),left:Math.max(0,r.at-G.now),army:r.army,camels:r.camels,gold:r.gold,col:me.color})});return l}
const gateA=u=>{const h=home(u);return h&&{x:h.x-OX+AX+200,y:h.y-OY+352}};
function drawMarches(t){const z=cam.z,k=Math.max(1.25,21/(z*26));for(const m of marches()){const a=gateA(m.a),b=front(m.b);if(!a||!b)continue;const q=f=>[a.x+(b.x-a.x)*f,a.y+(b.y-a.y)*f],back=m.ph==='back',col=m.own?(back?'rgba(47,111,60,.85)':'rgba(184,38,30,.9)'):'rgba(120,10,10,.95)';
  g.save();g.lineWidth=3.4/z;g.lineCap='round';g.strokeStyle=col;g.globalAlpha=.45;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke();g.globalAlpha=1;
  const len=Math.hypot(b.x-a.x,b.y-a.y),an=Math.atan2(b.y-a.y,b.x-a.x)+(back?Math.PI:0),st=46/z/len,o=(t*.35%1)*st;g.lineWidth=2.8/z;for(let f=back?1-o:o;f>=0&&f<=1&&st>.004;f+=back?-st:st){const[x,y]=q(f);g.save();g.translate(x,y);g.rotate(an);g.scale(1/z,1/z);g.lineWidth=2.8;g.beginPath();g.moveTo(-5,-5.5);g.lineTo(2,0);g.lineTo(-5,5.5);g.stroke();g.restore()}g.restore();
  const[x,y]=q(m.f),dx=(b.x-a.x)*(back?-1:1),dir=dx>=0?1:-1,fc=FLAGC[m.col],fig=[];for(const tp of['fur','haj','mush','ram','tal']){const n=m.army[tp]||0;for(let i=0;i<Math.min(tp==='fur'||tp==='haj'?2:3,Math.ceil(n/12));i++)if(n)fig.push(tp)}if(!m.own){fig.length=0;fig.push('fur','mush','mush','mush','ram','ram')} // عدد جيش العدو ما ينكشف
  const it=[];let off=0;fig.forEach((tp,i)=>{const big=tp==='fur'||tp==='haj',ro=i%2;it.push({y:ro*9,f:()=>put(soldierSp(tp,fc,Math.floor(t*5+i)%2),x-dir*off0(i)*k,y+(ro*9-4)*k,k*.95,dir<0)});function off0(){return it[i].o}it[i].o=off;off+=big?25:13});
  m.camels.slice(0,4).forEach((c,i)=>{const s=stage(G.me,c),o=off+10+i*22;it.push({y:(i%2)*8,f:()=>put(camelSp(c,s,'walk',Math.floor(t*5+i)%4),x-dir*o*k,y+((i%2)*8-2)*k,.72*k*SIZE[s],dir<0)})});it.sort((p,q)=>p.y-q.y).forEach(p=>p.f());flag(x+dir*13*k,y+5*k,t,fc,46*k);
  label((m.own?(back?'جيشك راجع من ':'جيشك إلى '):'⚠ جيش ')+m.who+(m.own?'':' عليك')+'، '+T(m.left),x-dir*off*k/2,y+13*k,11.5,m.own?(back?'#2f6f3c':'#b8261e'):'#7a0a0a');
  TRIPS.push({m,x:x-dir*off*k/2,y:y-14*k,r:Math.max(26,off/2+12)*k})}}
function marchCard(id){const m=marches().find(q=>q.id===id);if(!m)return'<div class="card"><div>وصل الجيش. النتيجة في السجل.</div></div>';const n=sum(m.army);
 return'<div class="card"><h3><span>⚔️ '+(m.own?'جيشك':'جيش '+m.who)+'</span><span class="mut">'+(m.ph==='back'?'راجع من '+m.who:m.own?'رايح إلى '+m.who:'جاي عليك')+'</span></h3><div>يوصل بعد '+T(m.left)+'</div>'+bar(m.ph==='back'?1-m.f:m.f,1)+(m.own?'<div class="mut">'+N(n)+' جندي: '+Object.keys(m.army).filter(k=>m.army[k]).map(k=>SN[k]+' '+N(m.army[k])).join('، ')+'</div>'+(m.camels.length||m.gold?'<div>الغنيمة: '+(m.camels.length?N(m.camels.length)+' ناقة 🐪 ':'')+(m.gold?N(m.gold)+' ذهب 🪙':'')+'</div>':''):'<div class="mut">عدده غير معروف. قوّ دفاعك.</div>')+'</div>'}
/* نبعّد الخريطة لين يبان الطريق كامل */
function flyRoute(u,v){const a=home(u),b=home(v);if(!a||!b)return;closeSheet();const w=Math.abs(a.x-b.x)+1100,h=Math.abs(a.y-b.y)+1100;flyTo((a.x+b.x)/2,(a.y+b.y)/2,Math.min(.5,VWp/w,(VHp-hudH-70)/h),900)}
function label(s,x,y,px,bg,fg='#fff'){const z=cam.z;g.save();g.translate(x,y);g.scale(1/z,1/z);g.font='700 '+px+'px Tajawal,system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.direction='rtl';const w=g.measureText(s).width+12;B(bg,-w/2,0,w,px+8,5);g.fillStyle=fg;g.fillText(s,0,px/2+4.5);g.restore()}
/* ---- الأرض ---- */
const TILE=[];
function tile(W,n){const K=512/W,cn=document.createElement('canvas');cn.width=cn.height=512;const o=g;g=cn.getContext('2d');g.scale(K,K);g.fillStyle='#e4b273';g.fillRect(0,0,W,W);const u=W/600;
 for(let i=0;i<9;i++){const y0=(i+.5)*W/9,a=(9+hash(i,12)*9)*u,ph=hash(i,13)*TAU,ln=(c,w,d)=>{g.strokeStyle=c;g.lineWidth=w*u;for(const off of[-W,0,W]){g.beginPath();for(let x=-20*u;x<=W+20*u;x+=12*u){const y=y0+off+d*u+Math.sin(x/W*TAU*2+ph)*a+Math.sin(x/W*TAU+ph*2)*a*.7;x<-19*u?g.moveTo(x,y):g.lineTo(x,y)}g.stroke()}};ln('rgba(255,228,176,.26)',11,0);ln('rgba(156,96,40,.15)',3,8)}
 for(let i=0;i<n;i++){const x=hash(i,5)*W,y=hash(i,6)*W;E(i%3?'rgba(150,95,45,.28)':'rgba(255,236,196,.55)',x,y,(.7+hash(i,8)*1.2)*u,(.6+hash(i,9)*.6)*u)}g=o;return cn}
function drawGround(){const z=cam.z;if(!TILE.length)TILE.push([600,tile(600,330)],[4200,tile(4200,120)]);const lay=(T0,al)=>{const s=T0[0]/512,pt=g.createPattern(T0[1],'repeat');pt.setTransform(new DOMMatrix([s,0,0,s,0,0]));g.globalAlpha=al;g.fillStyle=pt;const[a,b]=wld(0,0);g.fillRect(a,b,VWp/z,VHp/z);g.globalAlpha=1};
 const m=Math.max(0,Math.min(1,(z-.12)/.16));if(m<1)lay(TILE[1],1);if(m>0)lay(TILE[0],m)}
const bushS=()=>sprite('bush',40,26,20,20,()=>{shadow(0,0,12,3);for(let j=-4;j<5;j++)Ln(j%2?'#8f8a45':'#75803a',1.5,[j*.7,0],[j*3.4,-11+Math.abs(j)*1.3])});
const rockS=i=>sprite('rock'+i,110,80,55,64,()=>{shadow(0,0,40,8);P('#9b7d5e',[[-40,0],[-34,-22],[-16,-40-i*8],[4,-30],[18,-44+i*9],[34,-20],[42,0]]);P('#b79876',[[-40,0],[-34,-22],[-16,-40-i*8],[-12,-20],[-20,0]]);P('#7c624a',[[18,-44+i*9],[34,-20],[42,0],[20,0],[12,-18]])});
const mountS=i=>sprite('mt'+i,320,220,160,196,()=>{shadow(0,0,140,18);const h=i*22;P('#94765a',[[-140,0],[-104,-58],[-70,-88-h],[-34,-70],[0,-158+h],[34,-96],[66,-118-h/2],[104,-46],[142,0]]);P('#b39574',[[-140,0],[-104,-58],[-70,-88-h],[-76,-40],[-96,0]]);P('#b39574',[[-34,-70],[0,-158+h],[-6,-80],[-30,-20],[-44,0],[-60,0]]);P('#745a43',[[0,-158+h],[34,-96],[66,-118-h/2],[104,-46],[142,0],[70,0],[52,-60],[20,-70]])});
const palmS=i=>sprite('palm'+i,64,66,28,58,()=>palm(0,0,i,1.05));
const bigDune=i=>sprite('dune'+i,420,130,210,110,()=>{P('#eec489',[[-200,0],[-120,-18,-60,-60-i*18],[-10,-90-i*10,40,-52],[110,-10,200,0]]);P('#cf9a58',[[-60,-60-i*18],[-10,-90-i*10,40,-52],[110,-10,200,0],[60,-4,10,-14],[-20,-30,-60,-60-i*18]])});
function scatter(cell,fn,r){const[a,b]=wld(-60,-60),[c,d]=wld(VWp+60,VHp+120);const hs=Object.values(places());for(let j=Math.floor(b/cell);j<=d/cell;j++)for(let i=Math.floor(a/cell);i<=c/cell;i++){const id=(i+500)*1009+(j+500)*31,x=(i+hash(id,1))*cell,y=(j+hash(id,2))*cell;if(hs.some(h=>Math.abs(h.x-x)<560+r&&Math.abs(h.y+60-y)<500+r)||Math.abs(x-MK.x)<420+r&&Math.abs(y-MK.y)<330+r)continue;fn(id,x,y)}}
function drawScatter(t){const z=cam.z,far=Math.max(1,.05/z);scatter(2600,(id,x,y)=>{const h=hash(id,3);if(h<.42)put(mountS(id%2),x,y,(1.3+h*1.6)*far);else if(h<.72)put(bigDune(id%2),x,y,(1.5+h)*far,h<.55);else if(h<.86)oasisAt(x,y,far)},260);
 if(z>.075)scatter(900,(id,x,y)=>{const h=hash(id,4);if(h<.3)put(rockS(id%2),x,y,.8+h*2,h<.15);else if(h<.48)put(palmS(id%3),x,y,1.2);else if(h<.6)put(bigDune(id%2),x,y,.7+h)},60);
 if(z>.2)scatter(300,(id,x,y)=>{if(hash(id,6)<.55)put(bushS(),x,y,.8+hash(id,7)*.7)},10)}
function oasisAt(x,y,k){put(sprite('oasis',250,150,125,104,()=>{E('#b9a154',0,0,104,40);E('#6e9a43',0,0,96,35);E('#83ad50',-8,-5,76,24);E('#8b7440',4,4,54,18);E('#2f86a8',4,4,49,15.5);[[-70,-6],[-46,14],[58,-14],[74,10],[20,-24]].forEach((q,i)=>palm(q[0],q[1],i,1.05))}),x,y,1.5*k)}
/* ---- السوق ---- */
function stall(x,y,a,b){shadow(x,y+2,36,6);B('#6b4527',x-27,y-13,54,13,2);for(let i=0;i<6;i++)E(['#c0392b','#e9b93b','#6f9a3c','#d98b3a','#8f2a22','#f0d98a'][(i+(x|0))%6],x-21+i*8.4,y-14.5,4,3);Ln('#7a5530',2.4,[x-29,y],[x-29,y-40]);Ln('#7a5530',2.4,[x+29,y],[x+29,y-40]);for(let i=0;i<8;i++)P(i%2?a:b,[[x-34+i*8.5,y-34],[x-28+i*7,y-50],[x-21+i*7,y-50],[x-25.5+i*8.5,y-34],[x-29.7+i*8.5,y-29,x-34+i*8.5,y-34]])}
function drawMarket(t,near){const x=MK.x,y=MK.y;E('rgba(150,96,44,.2)',x,y,390,250);E('rgba(250,222,168,.35)',x,y+20,330,190);const it=[],add=(yy,f)=>it.push({y:yy,f});
 add(y-120,()=>{P('#3a2517',[[x-84,y-158],[x+84,y-158],[x+90,y-120],[x-90,y-120]]);B('#a32a22',x-70,y-131,140,10,2);roof(x,y-120,190,92,5,'#8f2a22',[['#efe6d2',4,.14],['#211a17',5,.28],['#efe6d2',2,.38]]);for(let i=0;i<5;i++)Ln('#7a5530',3,[x-99+i*49.5,y-158],[x-99+i*49.5,y-116]);flag(x-96,y-196,t,'#e9b93b',34);flag(x+96,y-196,t,'#e9b93b',34)});
 [[-210,-60,'#b8392e','#f3e6cc'],[210,-60,'#2f6f5a','#f3e6cc'],[-240,50,'#d98b3a','#f3e6cc'],[240,50,'#365f8a','#f3e6cc']].forEach(s=>add(y+s[1],()=>stall(x+s[0],y+s[1],s[2],s[3])));
 const fb={x:x-120,y:y+70,w:240,h:92},ff=fence(fb.x,fb.y,fb.w,fb.h);add(fb.y,()=>ff.back());add(fb.y+fb.h,()=>ff.front());if(G.me)slots(G.me.mk.slice(0,8),{x:fb.x+8,y:fb.y+6,w:fb.w-24,h:fb.h-12}).forEach(s=>{const st=Math.min(5,Math.floor((G.now-s.c.born)/240));add(s.y,()=>put(camelSp(s.c,st,hash(s.c.id,5)<.5?'stand':'graze',0),s.x,s.y,s.k*SIZE[st],hash(s.c.id,4)<.5))});
 const sf=fence(x-320,y+104,120,56);add(y+104,()=>sf.back());add(y+160,()=>sf.front());for(let i=0;i<8;i++){const sx=x-304+(i%4)*27,sy=y+126+Math.floor(i/4)*24;add(sy,()=>put(sprite('sheep',22,18,9,14,sheepDraw),sx+Math.sin(t*.5+i)*2,sy,1,i%2===1))}
 [[-150,-20],[-60,-70],[40,-60],[130,-10],[-170,74],[170,86],[10,20],[-40,46]].forEach((m,i)=>{const px=x+m[0]+Math.sin(t*.25+i*2)*22,py=y+m[1];add(py,()=>put(manSp('mk'+(i%4),{robe:['#f3efe6','#d8c397','#e6ecef','#f3efe6'][i%4],head:['#b8392e','#efe6d2','#fbf8f0','#2a1c10'][i%4],f:Math.floor(t*3+i)%2}),px,py,1.25,Math.cos(t*.25+i*2)<0))});
 it.sort((a,b)=>a.y-b.y).forEach(o=>o.f());if(near)label('🛒 السوق',x,y-236,14,'#9c4a22')}
/* ---- المخيمات ---- */
const SNAP=new Map();
function drawCamp(p,t,dt,own){campScene(t,p,dt,own);g.save();g.translate(AX,0);armyScene(t,p,own);g.restore()}
const campH=p=>Math.max(campLay(p).H,p.uid===G.uid?armyLay(p).H:490);
function snap(p,t,age){const H=campH(p)+20;let s=SNAP.get(p.uid);if(s&&t-s.t<age&&s.H===H)return s;if(snap.n>0)return s;snap.n++;if(!s){s={cn:document.createElement('canvas')};SNAP.set(p.uid,s)}const K=.62;s.H=H;s.t=t;s.cn.width=Math.ceil(850*K);s.cn.height=Math.ceil((H+20)*K);const o=g;g=s.cn.getContext('2d');g.setTransform(K,0,0,K,0,20*K);drawCamp(p,t,.1,p.uid===G.uid);g=o;return s}
const campIcon=col=>sprite('ic'+col,120,92,60,74,()=>{shadow(0,2,50,8);P('#2b1a12',[[-38,-22],[38,-22],[40,0],[-40,0]]);B('#a32a22',-30,-9,60,9,1);roof(0,0,80,52,4,'#211a17',[['#efe6d2',3,.14],['#8f2a22',4,.28]]);for(let i=0;i<4;i++)Ln('#7a5530',2.4,[-43+i*28.6,-22],[-43+i*28.6,2]);Ln('#4a2f18',2,[0,-48],[0,-68]);P(col,[[0,-68],[20,-64],[0,-57]])});
function drawCamps(t,dt){const z=cam.z,pl=places(),[a,b]=wld(0,0),[c,d]=wld(VWp,VHp);snap.n=0;
 if(z<.5){for(const al of G.alliances){if(!al.mem||al.mem.length<2)continue;for(let i=1;i<al.mem.length;i++){const q=pl[al.mem[0].uid],w=pl[al.mem[i].uid];if(q&&w){g.save();g.setLineDash([4/z,8/z]);g.lineWidth=3/z;g.strokeStyle='rgba(255,214,102,.8)';g.beginPath();g.moveTo(q.x,q.y);g.lineTo(w.x,w.y);g.stroke();g.restore()}}}}
 const vis=G.players.filter(p=>{const h=pl[p.uid];return h&&h.x-OX-80<c&&h.x-OX+AX+420>a&&h.y-OY-60<d&&h.y-OY+campH(p)+40>b}).sort((p,q)=>pl[p.uid].y-pl[q.uid].y);
 for(const p of vis){const h=pl[p.uid],own=p.uid===G.uid;
  if(z>=.1){const mv=ptr.size||fly||vel,live=own?z>=(mv?.72:.42):z>=.6; // وقت الحركة نستخدم صورة جاهزة عشان ما تتقطع
   if(!live){const s=snap(p,t,mv?99:own?.5:3+hash(p.uid.length,1));if(s)g.drawImage(s.cn,h.x-OX,h.y-OY-20,850,s.H+20)}else{g.save();g.translate(h.x-OX,h.y-OY);drawCamp(p,t,dt,own);g.restore()}}
  const ic=Math.max(0,Math.min(1,(.17-z)/.06));if(ic>0){g.globalAlpha=ic;const k=(own?52:42)/(z*104);if(own){E('rgba(255,211,106,.55)',h.x,h.y,64*k,26*k)}put(campIcon(FLAGC[p.color]),h.x,h.y,k);g.globalAlpha=1}
  if(z<.62||!own){const far=ic>.5,ly=far?h.y+(own?52:42)/(z*104)*12:h.y-OY-26/z;label((own?'⛺ مخيمك':p.name)+(prot(p)&&!own?' 🛡':''),far?h.x:h.x-OX+203,ly,own?13:12,own?'#b8392e':alliesOf(G.me).some(q=>q.uid===p.uid)?'#8a6a12':'rgba(42,28,16,.88)')}}}
/* ---- الإطار ---- */
let lastT=0,gap=.03,cost1=0,busyUntil=0;
function resize(){VWp=innerWidth;VHp=innerHeight;const S=Math.min(2,devicePixelRatio||1),cv=$('cv');cv.width=Math.round(VWp*S);cv.height=Math.round(VHp*S);cv.S=S}
addEventListener('resize',resize);resize();
function frame(ms){requestAnimationFrame(frame);if(!G.me||document.hidden)return;const t=ms/1000,act=ptr.size||fly||vel||performance.now()<busyUntil;if(t-lastT<(act?.012:gap))return;const dt=Math.min(.1,t-lastT);lastT=t;
 if(!ready){if(!home(G.uid))return;hudH=$('hud').offsetHeight;flyCamp('camp');ready=true}
 if(fly){const f=Math.min(1,(performance.now()-fly.t0)/fly.ms),e=f<.5?4*f*f*f:1-Math.pow(-2*f+2,3)/2,A=fly.a,Bq=fly.b;cam.z=Math.exp(Math.log(A.z)+(Math.log(Bq.z)-Math.log(A.z))*e);const r=Math.abs(Bq.z-A.z)<1e-4?e:(1/A.z-1/cam.z)/(1/A.z-1/Bq.z);cam.x=A.x+(Bq.x-A.x)*r;cam.y=A.y+(Bq.y-A.y)*r;if(f>=1)fly=null}
 else if(vel&&!ptr.size){cam.x-=vel.x*dt/cam.z;cam.y-=vel.y*dt/cam.z;const k=Math.pow(.03,dt);vel.x*=k;vel.y*=k;if(Math.hypot(vel.x,vel.y)<12)vel=null}
 cam.x=Math.max(-6*U,Math.min(106*U,cam.x));cam.y=Math.max(-6*U,Math.min(106*U,cam.y));const a=performance.now();render(t,dt);cost1=cost1*.9+(performance.now()-a)*.1;gap=cost1>24?.12:cost1>13?.066:.03}
function render(t,dt){const cv=$('cv'),S=cv.S,z=cam.z;g=cv.getContext('2d');g.setTransform(S*z,0,0,S*z,S*(VWp/2-cam.x*z),S*(VHp/2-cam.y*z));
 drawGround();drawScatter(t);const[mx,my]=scr(MK.x,MK.y),mr=420*z;if(mx>-mr&&mx<VWp+mr&&my>-mr&&my<VHp+mr){if(z>.1)drawMarket(t,true);else{put(sprite('mkt',120,92,60,74,()=>{shadow(0,2,50,8);roof(0,0,88,56,5,'#8f2a22',[['#efe6d2',4,.16],['#211a17',4,.3]]);for(let i=0;i<5;i++)Ln('#7a5530',2.4,[-46+i*23,-24],[-46+i*23,2])}),MK.x,MK.y,46/(z*104));label('🛒 السوق',MK.x,MK.y+8/z,12,'#9c4a22')}}
 drawCamps(t,dt);drawTrips(t);drawMarches(t);placeChips()}
function placeChips(){const box=$('chips'),z=cam.z,h=home(G.uid),on=!!(z>=.6&&h);if(box.hidden===on)box.hidden=!on;if(!on)return;const k=Math.max(.82,Math.min(1.25,z/.95));CHIPS.forEach((c,i)=>{const el=box.children[i];if(!el)return;const[x,y]=scr(h.x-OX+c[1],h.y-OY+c[2]),off=x<-90||x>VWp+90||y<-40||y>VHp+40;el.style.visibility=off?'hidden':'';if(!off)el.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) translate(-50%,-50%) scale('+k.toFixed(3)+')'})}
/* ---- الأصابع ---- */
const ptr=new Map();let tap=null,lastTap=0,hist=[];
const zoomAt=(sx,sy,z)=>{z=clampZ(z);const[x,y]=wld(sx,sy);cam.z=z;cam.x=x-(sx-VWp/2)/z;cam.y=y-(sy-VHp/2)/z};
(function(){const cv=$('cv');
 cv.addEventListener('pointerdown',e=>{if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();try{cv.setPointerCapture(e.pointerId)}catch(x){}ptr.set(e.pointerId,[e.clientX,e.clientY]);fly=null;vel=null;hist=[[performance.now(),e.clientX,e.clientY]];tap=ptr.size===1?{x:e.clientX,y:e.clientY,t:performance.now()}:null});
 cv.addEventListener('pointermove',e=>{const o=ptr.get(e.pointerId);if(!o)return;const n=[e.clientX,e.clientY];
  if(ptr.size===1){if(tap&&Math.hypot(n[0]-tap.x,n[1]-tap.y)<9)return;tap=null;cam.x-=(n[0]-o[0])/cam.z;cam.y-=(n[1]-o[1])/cam.z;hist.push([performance.now(),...n]);if(hist.length>6)hist.shift()}
  else if(ptr.size===2){const q=[...ptr.entries()].find(v=>v[0]!==e.pointerId)[1],d0=Math.hypot(o[0]-q[0],o[1]-q[1]),d1=Math.hypot(n[0]-q[0],n[1]-q[1]),m0=[(o[0]+q[0])/2,(o[1]+q[1])/2],m1=[(n[0]+q[0])/2,(n[1]+q[1])/2];cam.x-=(m1[0]-m0[0])/cam.z;cam.y-=(m1[1]-m0[1])/cam.z;if(d0>8)zoomAt(m1[0],m1[1],cam.z*d1/d0);hist=[]}
  ptr.set(e.pointerId,n)});
 const up=e=>{if(!ptr.delete(e.pointerId))return;busyUntil=performance.now()+300;if(ptr.size){hist=[];return}if(e.type==='pointerup'&&tap&&performance.now()-tap.t<600){tapAt(tap.x,tap.y)}else if(hist.length>1){const a=hist[0],b=hist[hist.length-1],dt=(b[0]-a[0])/1000;if(performance.now()-b[0]<60&&dt>.01){const vx=(b[1]-a[1])/dt,vy=(b[2]-a[2])/dt;if(Math.hypot(vx,vy)>90)vel={x:vx,y:vy}}}tap=null};
 cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
 cv.addEventListener('wheel',e=>{e.preventDefault();fly=null;zoomAt(e.clientX,e.clientY,cam.z*Math.exp(-e.deltaY*(e.ctrlKey?.01:.0016)));busyUntil=performance.now()+300},{passive:false});
 for(const n of['gesturestart','gesturechange'])document.addEventListener(n,e=>e.preventDefault());document.addEventListener('touchmove',e=>{if(e.touches.length>1)e.preventDefault()},{passive:false});
 const step=k=>{const z=clampZ((fly?fly.b.z:cam.z)*k),m=(hudH+VHp-64)/2,[x,y]=wld(VWp/2,m);fly={a:{...cam},b:{x,y:y-(m-VHp/2)/z,z},t0:performance.now(),ms:280}};$('zin').onclick=()=>step(1.8);$('zout').onclick=()=>step(1/1.8);$('zhome').onclick=()=>{closeSheet();flyCamp('camp');refresh()}})();
/* الضغط على أي شي في الخريطة */
function tapAt(sx,sy){const me=G.me;if(!me)return;const[x,y]=wld(sx,sy),z=cam.z,now=performance.now(),dbl=now-lastTap<320;lastTap=now;
 const sel=(o,fx,fy,fz)=>{closeSheet();Object.assign(ui,{ren:0,gconf:''});sheet='obj';if(o.b)selB=o.b;if(o.t)selT=o.t;if(o.c)selC=o.c;if(o.p){selP=o.p;if(!o.p.trip){const p=G.byUid[o.p.uid];ui.tgt=p?p.name:''}}refresh();showSheet();if(fx!==undefined)flyTo(fx,fy,fz||cam.z,420)};
 const tr=TRIPS.filter(q=>Math.hypot(q.x-x,q.y-y)<Math.max(q.r,22/z)).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0];if(tr){sel({p:tr.m?{trip:1,m:tr.m.id}:{uid:tr.p.uid,trip:1}},tr.x,tr.y);return}
 const pl=places();let hit=null;for(const p of G.players){const h=pl[p.uid],far=z<.14,d=far?Math.hypot(h.x-x,h.y-20/z-y)*z:0;if(far?d<34:x>h.x-OX-20&&x<h.x-OX+AX+400&&y>h.y-OY-50&&y<h.y-OY+campH(p)+10){if(!hit||far&&d<hit.d)hit={p,h,d}}}
 if(hit){const{p,h}=hit;if(p.uid!==G.uid){sel({p:{uid:p.uid}},h.x-OX+(z<.3?400:200),h.y-OY+(z<.3?260:180),z<.3?.44:z);return}
  if(z<.36){closeSheet();flyCamp(x>h.x-OX+AX&&z>.14?'army':'camp');refresh();return}
  const lx=x-h.x+OX,ly=y-h.y+OY;if(lx>=AX-6){const ax=lx-AX,t=Object.keys(ABOX).find(k=>{const b=ABOX[k];return ax>=b.x&&ax<=b.x+b.w&&ly>=b.c-12&&ly<=b.y+b.h});if(ly<34||t){sel({t:ly<34?'barr':t},h.x-OX+AX+200,ly<34?h.y-OY+80:h.y-OY+ABOX[t].y+20);return}}
  else{let best=null;for(const q of HIT){const d=Math.hypot(q.x-lx,q.y-ly);if(d<Math.max(q.r,13/z)&&(!best||d<best.d))best={d,id:q.id,x:q.x,y:q.y}}if(best){sel({c:best.id},h.x-OX+best.x,h.y-OY+best.y,Math.max(z,1.15));return}
   let bb=null;for(const b in BOX){const q=BOX[b];if(Math.abs(lx-q.x)<=q.w/2+4&&ly<=q.y+8&&ly>=q.y-q.h-4&&(!bb||q.w*q.h<BOX[bb].w*BOX[bb].h))bb=b}if(bb){const q=BOX[bb];sel({b:bb},h.x-OX+q.x,h.y-OY+q.y-q.h/2);return}}}
 if(Math.abs(x-MK.x)<Math.max(330,30/z)&&Math.abs(y-MK.y)<Math.max(240,30/z)){openTab('k');refresh();flyMarket();return}
 if(sheet){closeSheet();refresh();return}if(dbl){const z2=clampZ(z*2);fly={a:{...cam},b:{x:x-(sx-VWp/2)/z2,y:y-(sy-VHp/2)/z2,z:z2},t0:performance.now(),ms:280}}}
/* اللوحات فوق المباني ما تمسك الإصبع، فالتقريب والتحريك يشتغلون فوقها، والضغط يوصل للمبنى اللي تحتها */
function chipAt(sx,sy){for(const el of $('chips').children){if(el.style.visibility==='hidden')continue;const r=el.getBoundingClientRect();if(sx>=r.left-3&&sx<=r.right+3&&sy>=r.top-3&&sy<=r.bottom+3)return el.dataset.v}return null}
const _tapAt=tapAt;tapAt=function(sx,sy){const v=!$('chips').hidden&&chipAt(sx,sy);if(!v)return _tapAt(sx,sy);const h=home(G.uid),arm=v==='barr'||SN[v],c=CHIPS.find(k=>k[0]===v);closeSheet();sheet='obj';if(arm)selT=v;else selB=v;refresh();showSheet();flyTo(h.x-OX+(arm?AX+200:c[1]),h.y-OY+c[2]+40,cam.z,420)};
new ResizeObserver(()=>{hudH=$('hud').offsetHeight;document.documentElement.style.setProperty('--hud',hudH+6+'px')}).observe($('hud'));
