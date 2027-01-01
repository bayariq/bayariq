/* ================= قواعد وحالة اللعبة (تعدد لاعبين) ================= */
G={now:0,me:null,uid:null,players:[],others:[],byUid:{},att:[],vis:[],attAll:[],visAll:[],auc:[],maz:[],mazDone:0,alliances:[],news:[],over:false,season:{num:1,t0:Date.now(),g0:0,scale:1,announce:''}};
const ADMIN='فالح';
Object.assign(BN,{mine:'المنجم',store:'المخزن',spen:'شبك الغنم',fpen:'شبك الفرديات',stent:'خيمة الطلائع'});BI.stent='تقوّي طلائعك وهم يصدون طلائع العدو: ٥٪ لكل مستوى';
Object.assign(BI,{mine:'مصدر الذهب الأساسي، وكل ما طورته زاد ذهبك اليومي',store:'يزيد سعة المواد ويقلل خسارة النهب',spen:'سعة الغنم داخله',fpen:'يرفع دفاع إبلك المختارة ويتسع لها'});
const TABS=[['c',''+IC('camel')+'','الإبل'],['s',''+IC('sheikh')+'','الشيخ'],['n',''+IC('note')+'','ملاحظات'],['t',''+IC('swords')+'','الهجوم'],['k',''+IC('cart')+'','السوق'],['m',''+IC('maz')+'','المزاين'],['r',''+IC('trophy')+'','الترتيب'],['l',''+IC('scroll')+'','السجل']];
const SHN=['مناحي','سلطان','عايض','دغيم','ركاض','مشعل','نايف','مطلق'],FN=['دانة','شمعة','غزالة','ريم','ظبية','وضحى','عنود','سحابة'],MN=['هجرس','نشمي','بارق','صقر','ضيدان','ركاض','سحاب'],cname=sx=>pick(sx==='f'?FN:MN)+' '+Math.floor(rnd(90)+10);
/* ترحيل مخيمات النسخة السابقة: المنجم بدل المعطن، وأكثر من ترقية بنفس الوقت */
function migrate(p){if(!p.b)return;if(!p.ha){p.ha=1;for(const k of p.camels||[])k.hold=false}if(!p.hb){p.hb=1;for(const k of p.camels||[])if(k.sex==='m')k.cd=0}for(const k of p.camels||[])if(!k.og)k.og='مخيم '+p.name;for(const l of[p.camels,p.mk,...(p.ret||[]).map(r=>r.camels)])for(const k of l||[]){if(k.sp&&k.sex==='m'){k.sp=false;k.pd=true}if(k.pd&&ageD(k)<9){k.pd=false;k.fd=0}if(k.fp&&!k.sp&&!k.pd)k.fp=false}if(!p.b.mine)p.b.mine=1;if(p.b.stent===undefined)p.b.stent=0;if(!p.qs){p.qs=p.q?[p.q]:[];p.q=null}
 if(p.b.hatch!==undefined)delete p.b.hatch;const i=p.qs.findIndex(q=>q.b==='hatch');if(i>=0)p.gold+=cost(p.qs.splice(i,1)[0].n,'hatch').g}
function fixNames(p){migrate(p);if(p.nv)return;for(const k of p.camels||[]){const b=String(k.name||'').replace(/\s*\d+\s*$/,'').trim(),ok=(k.sex==='f'?FN:MN).includes(b);if(!ok)k.name=cname(k.sex)}p.nv=1}
const PURP={ally:'تحالف',truce:'هدنة',peace:'صلح بعد معركة',sabeel:'ضراب فحل منتج',news:'تبادل أخبار',aid:'طلب مدد',gift:'عطا (٣ غنم)',raid:'غزو مشترك'};
const SW_PURP=['truce','sabeel','news','aid','gift'];
const swLvl=p=>Math.min(5,Math.floor(((p.sw&&p.sw.xp)||0)/5));
const swDur=(p,t)=>t*.7*(1-.05*swLvl(p));
const acceptMod=(p,who)=>who==='shuwair'?-.10+.03*swLvl(p):.15;
const acceptPr=(rel,hon,from,who)=>Math.max(.05,Math.min(.95,.25+rel/12+hon/8+acceptMod(from,who)));
const TERM={peace:'عدم اعتداء',aid:'نجدة',trade:'تجارة'};
const GRP=[[[0,1],'مفاريد'],[[2,3,4],'دق'],[[5],'جل']];
const ui={who:'sheikh',tgt:'',purp:'ally',t3:'',tp:1,ta:0,tt:0,fsel:'',msel:'',ssel:'',hcam:'',note:'',rep:'',stud:'',fem:'',ann:'',delc:'',newc:0};
const sum=o=>Object.values(o).reduce((a,b)=>a+b,0);
const sheepCap=p=>20+20*(p.b.spen-1),fpCap=p=>p.b.fpen?1+2*p.b.fpen:0;
const cap=p=>prodDay(p.b.past)*2*(1+.25*(p.b.store-1));
const cost=(n,b)=>b==='fpen'&&n===1?{g:300,w:0,r:0}:{g:(20+8*n*n)*2*(b==='tower'?1.5:1),w:0,r:0};
const gnow=()=>G.season.g0+(Date.now()-G.season.t0)/3.6e6*G.season.scale;
function log(p,m){p.log.unshift('اليوم '+N(Math.floor(G.now/24)+1)+' · '+N(G.now%24)+'س: '+m);if(p.log.length>60)p.log.pop()}
function canUp(p,b){if(G.now>=SEASON)return'انتهى الموسم';const n=p.b[b]+1;if(n>10)return'أقصى مستوى';if(p.qs.some(q=>q.b===b))return'الترقية شغالة';if(b!=='tent'&&n>p.b.tent)return'ارفع الخيمة أولاً';const c=cost(n,b);if(p.gold<c.g)return'ذهب ناقص';return''}
function upgrade(p,b){if(canUp(p,b))return false;const n=p.b[b]+1,c=cost(n,b);p.gold-=c.g;p.qs.push({b,n,end:G.now+qDur({b,n})});dailyTask(p,'up');log(p,'بدأت '+(b==='fpen'&&n===1?'شراء ':'ترقية ')+BN[b]+(n>1?' إلى '+N(n):''));return true}
function mkCamel(p,st,sex,top){const sp=top===undefined?Math.random()<.06:top,sx=sex||(Math.random()<.35?'f':'m');return{id:nid(),og:p.name?'مخيم '+p.name:'',sex:sx,color:Math.random()<.6?p.color:pick(COLORS),born:G.now-(st*3+rnd(3))*24,v2:1,preg:0,cd:0,sp:sp&&sx==='f',pd:false,hold:false,ent:false,fp:false,pr:0,q:sp?Math.round(TOPQ+rnd(8)):Math.round(40+rnd(39)),rate:0,name:cname(sx)}}
const vip=c=>c.sp||c.pd; // فردية (ناقة فقط) أو فحل منتج (ذكر فقط)
const price=c=>Math.round(30+c.q*1.5+stage(null,c)*8+(vip(c)?60:0));
function sysCamel(p){const c=mkCamel(p,1+Math.floor(rnd(5)));c.color=pick(COLORS);c.og='السوق';c.listP=Math.round(price(c)*(1.1+rnd(.2)));return c}
function mkPlayer(uid,name,col){const color=col||pick(COLORS);const p={uid,name,color,chosen:!!col,x:10+rnd(80),y:10+rnd(80),season:G.season.num,lastG:G.now,ver:0,seen:Date.now(),banned:false,gold:400,water:40,rodes:40,b:{tent:1,past:1,tower:1,barr:1,pen:1,store:1,spen:1,fpen:0,mine:1,stent:0},qs:[],tq:[],sol:{mush:0,ram:0,haj:0,fur:0,tal:0},camels:[],short:0,dAcc:0,released:false,known:{},log:[],sheep:20,xp:0,hung:0,eatDebt:0,eff:1,aidBonus:0,rel:{},alId:null,truce:{},raidedBy:null,sabeel:0,wins:0,autoEnter:false,protEnd:G.now+72,away:0,shn:pick(SHN),ret:[],mk:[]};
 for(let i=0;i<30;i++){const t=i===0||i===3,k=mkCamel(p,3+Math.floor(rnd(3)),i<3?'m':'f',t);if(t)k.q=Math.round(TOPQ+rnd(4));k.color=color;p.camels.push(k)}for(let i=0;i<6;i++)p.mk.push(sysCamel(p));
 log(p,'بدأ موسم جديد. عندك ٣٠ من الإبل و٢٠ من الغنم، وحمايتك ٣ أيام. جهّز المرعى قبل ما ينقص العلف.');return p}
function ranks(p){const S=sum(p.sol),x=p.xp;return{S,ar:Math.min(Math.floor(S*.1),Math.floor(x/10)),fa:Math.min(Math.floor(S*.05),Math.floor(x/25)),qa:Math.min(3,Math.floor(x/60)),aq:Math.min(3,Math.floor(S/50),Math.floor(x/120)),za:Math.min(2,Math.floor(x/250))}}
function rankBonus(p){const r=ranks(p);if(!r.S)return 0;return Math.min(.3,(r.ar*.05+r.fa*.1+r.qa*.15+r.aq*.2+r.za*.25)/r.S)}
function sheikhOf(p){let b='mush',n=-1;for(const k of['mush','ram','haj','fur'])if(p.sol[k]>n){n=p.sol[k];b=k}return{name:p.shn,type:SN[b],rank:ranks(p).za>0?'زعيم':'شيخ'}}
const alOf=p=>p&&p.alId?G.alliances.find(a=>a.id===p.alId&&a.mem.length>=2)||null:null;
const alliesOf=(p,t)=>{const al=alOf(p);return al&&(!t||al.terms.includes(t))?al.mem.filter(m=>m.uid!==p.uid).map(m=>G.byUid[m.uid]).filter(Boolean):[]};
const tradeN=p=>{const al=alOf(p);return al&&al.terms.includes('trade')?al.mem.length-1:0};
const dRaw=p=>{let s=0;for(const k in SD)s+=p.sol[k]*SD[k].d;return s};
function defense(p,allies){let aid=0;for(const a of(allies||alliesOf(p,'aid')))aid+=dRaw(a)*.3;return dRaw(p)*(1+Math.min(.25,.025*p.b.tower)+rankBonus(p))*p.eff+aid} /* البرج: ٢٫٥٪ لكل مستوى، وأقصاه ٢٥٪ */
function score(p){let s=p.camels.length*10+Math.round(p.sheep)+p.gold+p.wins*30;for(const k in p.b)s+=p.b[k]*50;for(const k in p.sol)s+=p.sol[k]*SD[k].g/2;return Math.round(s)}
const prot=p=>G.now<p.protEnd;
const allowed=(p,x)=>{if(prot(x))return false;if(p.truce[x.name]>G.now)return false;const al=alOf(p);return!(al&&al.terms.includes('peace')&&al.mem.some(m=>m.uid===x.uid))};
/* ساعة اليوم بتوقيت السعودية، محسوبة من وقت الموسم */
const clockH=h=>G.season.t0/3.6e6+3+h-G.season.g0,dinnerNo=h=>Math.floor((clockH(h)-20)/24),hourNow=()=>((clockH(G.now)%24)+24)%24;
const dinnerOn=()=>hourNow()>=20&&hourNow()<21,dinnerIn=()=>(20-hourNow()+24)%24;
function deliver(p){if(p.trip&&p.trip.esc&&!p.cap&&!(p.away>G.now)){addSol(p,p.trip.esc);p.trip.esc=null}const tr=p.trip;if(!tr||!tr.back||tr.done||p.cap||G.now<tr.back+(tr.bd||tr.dur)-1e-6)return;tr.done=1;if(tr.bs){p.sheep+=tr.bs;log(p,'رجع شيخك ومعه '+(tr.bs===1?'خروف':tr.bs===2?'خروفين':N(tr.bs)+' خرفان'))}if(tr.bc){tr.bc.hold=true;tr.bc.auto=false;p.camels.push(tr.bc);log(p,'رجع شيخك ومعه '+tr.bc.name);tr.bc=null}if(tr.bl&&tr.bl.length){tr.bl.forEach(c=>{c.hold=true;c.auto=false});p.camels.push(...tr.bl);log(p,'رجع شيخك ومعه '+camL(tr.bl));tr.bl=[]}}
/* ---- المحاكاة (تشتغل على حالة اللاعب نفسه، وتتقدم بالوقت الفعلي) ---- */
const AUTO_WAIT=0;
const isAuto=(p,k)=>k.sex==='m'?!k.hold:!!(k.auto||(!k.hold&&p.herdAuto));
/* الفحل: كل ضربة تنقص جماله ١، ويرجع ١ كل يوم راحة */
function bullUse(m){if(m.qb==null)m.qb=m.q;m.q=Math.max(30,m.q-1);m.rq=0}
function tickP(p,dt){if(p.mv&&G.now>=p.mv.at){p.x=p.mv.x;p.y=p.mv.y;p.mv=null;log(p,'وصل مخيمك إلى مكانه الجديد')}const L=p.b.past,c=cap(p),pr=prodDay(L)*evProdMul()/24*dt;p.water=Math.min(c,p.water+pr);p.rodes=Math.min(c,p.rodes+pr);
 p.gold+=goldDay(p)/24*dt*(1+.05*tradeN(p));mzPay(p);bqPay(p);sbTick(p);
 const cons=(p.camels.length*(p.released?.5:1)+p.sheep*.2)/24*dt;p.water-=cons;p.rodes-=cons;
 if(p.water<0||p.rodes<0){p.water=Math.max(0,p.water);p.rodes=Math.max(0,p.rodes);p.short+=dt}else p.short=0;
 if(p.short>=24){p.dAcc+=dt;if(p.dAcc>=6&&p.camels.length){p.dAcc=0;const z=p.camels.splice(Math.floor(rnd(p.camels.length)),1)[0];deathNews(p,z,'hunger');log(p,''+(z.sex==='m'?'مات':'ماتت')+' '+z.name+' من الجوع، رقّ المرعى')}}else p.dAcc=0;
 for(const k of p.camels)if(k.qb!=null){k.rq=(k.rq||0)+dt/24;while(k.rq>=1&&k.q<k.qb){k.q++;k.rq--}if(k.q>=k.qb){delete k.qb;delete k.rq}}
 for(const k of p.camels)if(k.preg&&G.now>=k.preg){k.preg=0;k.cd=G.now+24*(1-.05*(p.b.pen-1));const bb=brBase(k.q,k.sq||(k.pr>0?82:55),p.b.pen,k.sm||k.pr>0);const sire=k.sid?p.camels.find(x=>x.id===k.sid):null;const fa=k.sr||(sire?{i:sire.id,n:sire.name}:null);k.pr=0;k.sq=0;k.sm=0;k.sid=0;k.sr=null;const q=Math.max(30,Math.min(99,Math.round(bb-9+rnd(18)))),top=q>=TOPQ,sx=Math.random()<.5?'m':'f';
  const kid={id:nid(),og:'مخيم '+p.name,mo:{i:k.id,n:k.name},fa,sex:sx,color:k.color,born:G.now,preg:0,cd:0,sp:top&&sx==='f',pd:false,hold:false,ent:false,fp:false,pr:0,q,rate:0,name:cname(sx)};p.camels.push(kid);log(p,top?(sx==='f'?'ولدت ناقتك حوارة فردية! جمالها '+N(q)+'٪':'ولدت ناقتك حواراً طيّب! جماله '+N(q)+'٪'):(sx==='f'?'ولدت ناقتك حوارة جديدة':'ولدت ناقتك حواراً جديداً'));
  if(sire&&top&&sx==='f'){sire.fd=(sire.fd||0)+1;sire.kd=(sire.kd||[]).concat({i:kid.id,n:kid.name}).slice(-12);if(sire.fd>=STUD_N&&!sire.pd){sire.pd=true;log(p,'صار «'+sire.name+'» فحل منتج! جاب فرديتين')}}}
 for(let i=p.camels.length-1;i>=0;i--){const k=p.camels[i];if(!k.preg&&ageD(k)*24>=lifeOf(k)){p.camels.splice(i,1);deathNews(p,k,'age');log(p,(k.sex==='m'?'مات ':'ماتت ')+(k.sp?'الفردية ':k.pd?'الفحل المنتج ':'')+'«'+k.name+'» من الكبر، الله يخلف عليك')}}
 const pregN=p.camels.filter(k=>k.preg).length;let room=prodDay(L)*evProdMul()-p.camels.length-pregN-p.sheep*.2;
 if(room>0){/* التلقائي ينتظر ١٢ ساعة بعد ما تصير حايل، عشان يلحق صاحبها يختار لها بنفسه */
  const fem=p.camels.filter(k=>k.sex==='f'&&!k.preg&&isAuto(p,k)&&G.now>=(k.cd||0)+AUTO_WAIT&&stage(p,k)>=3).sort((a,b)=>(b.sp?1:0)-(a.sp?1:0)||b.q-a.q),mal=p.camels.filter(k=>k.sex==='m'&&isAuto(p,k)&&stage(p,k)>=3);
  for(const f of fem){if(room<=0||!mal.length)break;const m=mal.reduce((x,y)=>y.q>x.q?y:x);f.preg=G.now+24;f.sq=m.q;f.sm=m.pd?1:0;f.sid=m.id;f.sr={i:m.id,n:m.name};bullUse(m);room--}}
 if(p.sheep<sheepCap(p)&&room>0)p.sheep=Math.min(sheepCap(p),p.sheep+p.sheep*.5/84*dt);
 /* العشاء الساعة ٨ الليل: خروف لكل ١٠ جنود. لو ما كفّت الغنم، ناقة كبيرة، وبعدها يجوع الجيش لين يأكل */
 if(dinnerNo(G.now)>dinnerNo(G.now-dt))p.eatDebt=sum(p.sol)/10;let hungry=false;
 if(p.eatDebt>0){const e=Math.min(p.sheep,p.eatDebt);p.sheep-=e;p.eatDebt-=e;while(p.eatDebt>.01){const old=p.camels.filter(k=>!vip(k)&&!k.fp&&stage(p,k)>=5).sort((x,y)=>x.born-y.born)[0];if(!old){hungry=true;break}p.camels.splice(p.camels.indexOf(old),1);p.eatDebt-=5;log(p,(old.sex==='m'?'ذُبح ':'ذُبحت ')+stName(old,5)+' لعشاء الجيش')}if(!hungry)p.eatDebt=0}
 if(hungry)p.hung+=dt;else p.hung=Math.max(0,p.hung-dt*2);p.eff=Math.max(.5,1-p.hung/48*.5);
 for(let i=p.qs.length-1;i>=0;i--){const q=p.qs[i];if(G.now<q.end)continue;p.b[q.b]=q.n;p.qs.splice(i,1);log(p,(q.b==='fpen'&&q.n===1?'اكتمل شراء ':'اكتملت ترقية ')+BN[q.b]+(q.n>1?' إلى المستوى '+N(q.n):''))}
 while(p.tq.length&&G.now>=p.tq[0].end){const j=p.tq.shift();p.sol[j.t]+=j.n;log(p,'اكتمل تدريب '+N(j.n)+' '+SN[j.t])}
 for(let i=p.ret.length-1;i>=0;i--){const r=p.ret[i];if(G.now>=r.at){p.ret.splice(i,1);for(const k in r.army)p.sol[k]+=r.army[k];r.camels.forEach(k=>{k.fp=false;k.sbl=0});p.camels.push(...r.camels);p.gold+=r.gold;if(r.sc){p.known[r.sc.nm]=r.sc;log(p,'رجعت طلائعك من '+r.sc.nm+': '+knownTxt(r.sc))}else log(p,'عاد جيشك'+(r.camels.length||r.gold?' بالغنيمة':''));if(r.rp)p.reps=(p.reps||[]).concat({...r.rp,c:r.camels.length,sp:r.camels.filter(k=>k.sp).length,g:r.gold,back:sum(r.army)}).slice(-5)}}
 /* الشيخ وصل بيته: يسلّم اللي عطاه المضيف */
 capTick(p);mjTick(p);deliver(p)}
function advanceTo(p,tg){fixNames(p);const save=G.now;const st=Math.max(1/60,(tg-p.lastG)/2500);let n=0;while(p.lastG+st<=tg+1e-9&&n<3000){G.now=p.lastG+st;tickP(p,st);p.lastG=G.now;n++}G.now=save}
/* مخيم أوقاته متقدمة على وقت الموسم (من تبديل موسم قديم): نرجّع كل أوقاته للوقت الحالي */
function unfreeze(p){const d=p.lastG-G.now;if(!(d>6))return false;const sh=(o,k)=>{if(o&&o[k])o[k]-=d};
 for(const c of(p.camels||[]).concat(p.mk||[]))['born','preg','cd'].forEach(k=>sh(c,k));
 (p.tq||[]).forEach(q=>sh(q,'end'));(p.ret||[]).forEach(q=>{sh(q,'at');sh(q,'dep')});(p.qs||[]).forEach(q=>sh(q,'end'));sh(p.mv,'at');sh(p.raidedBy,'at');['away','shedAt','protEnd','capFree'].forEach(k=>sh(p,k));['at','arr','end'].forEach(k=>{sh(p.cap,k);sh(p.swcap,k);(Array.isArray(p.cp)?p.cp:[p.cp]).forEach(c=>sh(c,k))});['dep','at','end'].forEach(k=>sh(p.pt,k));if(p.trip)sh(p.trip.hd,'at');if(p.strip)sh(p.strip.hd,'at');for(const t of[p.trip,p.strip])if(t)sh(t.ef,'at');sh(p.escB,'at');['dep','at','back'].forEach(k=>sh(p.rs,k));sh(p.shame,'t');['dep','at','back'].forEach(k=>sh(p.trip,k));
 for(const k in p.truce||{})p.truce[k]-=d;for(const k in p.known||{})sh(p.known[k],'t');
 p.protEnd=Math.min(p.protEnd,G.now+72);p.lastG=G.now;return true}
/* ---- أفعال محلية ---- */
function mkRefill(p){while(p.mk.length<6)p.mk.push(sysCamel(p))}
function buyC(id){const me=G.me,i=me.mk.findIndex(c=>c.id===id);if(i<0)return false;const c=me.mk[i];const pr=camelBuyPrice(c);if(me.gold<pr)return false;me.gold-=pr;me.mk.splice(i,1);delete c.listP;c.fp=false;c.hold=true;c.auto=false;me.camels.push(c);log(me,'اشتريت '+c.name);mkRefill(me)}
const SHEEP_G=15,THALUL_G=500; // الذلول: تنشرى مرة وتبقى طول الموسم، وتقصّر سفر الشيخ للنصف
function buyThalul(p){if(p.thalul||p.gold<THALUL_G)return false;p.gold-=THALUL_G;p.thalul=1;log(p,'اشتريت ذلول سريعة لشيخك')}
const sDist=(p,q)=>dist(p,q)*(p.thalul?.5:1);
/* الماء والرودس من السوق: ذهب لكل واحد، ولين يمتلي المخزن بس */
const FEED_G=1,FEED_N={water:'الماء',rodes:'الرودس'};
const feedMax=(p,k)=>Math.max(0,Math.floor(Math.min(cap(p)-p[k],p.gold/FEED_G)));
function buyFeed(p,k,n){if(!FEED_N[k])return false;n=Math.floor(+n||0);if(n<1||n>feedMax(p,k))return false;p.gold-=n*FEED_G;p[k]+=n;log(p,'اشتريت '+N(n)+' من '+FEED_N[k]+' بـ '+N(n*FEED_G)+' ذهب')}
function buySheep(p,n){const pr=sheepPrice();if(p.gold<pr*n||p.sheep+n>sheepCap(p)+.001)return false;p.gold-=pr*n;p.sheep+=n;log(p,'اشتريت '+N(n)+' من الخرفان بـ '+N(pr*n)+' ذهب')}
function sellC(id){const me=G.me,i=me.camels.findIndex(c=>c.id===id&&!sbOn(me,c));if(i<0)return false;const c=me.camels[i];const v=camelSellPrice(c);me.camels.splice(i,1);me.gold+=v;c.listP=Math.round(price(c)*1.15);c.fp=false;c.dg=null;if(me.mk.length>=8)me.mk.shift();me.mk.push(c);log(me,'بعت '+c.name+' بيع سريع بـ '+N(v)+' ذهب')}
function manualStrike(fid,mid){const me=G.me,f=me.camels.find(c=>c.id===fid);if(!f||f.sex!=='f'||f.preg||G.now<f.cd||stage(me,f)<3)return'الناقة مو جاهزة';
 const m=me.camels.find(c=>c.id===+mid);if(!m||m.sex!=='m'||G.now<(m.cd||0)||stage(me,m)<3)return'الفحل مو جاهز';
 f.preg=G.now+24;f.sq=m.q;f.sm=m.pd?1:0;f.sid=m.id;f.sr={i:m.id,n:m.name};f.pr=0;bullUse(m);log(me,'ضرب «'+m.name+'» ناقتك '+f.name+'، '+brTxt(brBase(f.q,m.q,me.b.pen,f.sm)));return''}
/* ================= الشبكة: حفظ ومعاملات ================= */
let saving=false,needSave=false,lastSave=Date.now(),netErr=null;const mine={};
const SAVE_MS=6e5; // حفظ تلقائي كل ١٠ دقائق، وكل حركة تنحفظ فوراً
const limit=(pr,ms=15000)=>{let t;return Promise.race([pr,new Promise((_,no)=>{t=setTimeout(()=>no({code:'unavailable'}),ms)})]).finally(()=>clearTimeout(t))};
const NETMSG={'resource-exhausted':'خلص حد فايربيس المجاني لليوم. يرجع قرابة ١١ الصبح.','permission-denied':'فايربيس رفض الحفظ. تواصل مع الأداري.','unavailable':'ما فيه اتصال بالإنترنت، أو الاتصال ضعيف.'};
function netFail(e,saveErr){console.warn(e);netErr=(e&&e.code)||'unknown';let b=document.getElementById('neterr');if(!b){b=document.createElement('div');b.id='neterr';b.setAttribute('role','alert');b.style.cssText='position:fixed;left:0;right:0;bottom:0;z-index:58;background:#a82a2a;color:#fff;border-top:2px solid #fff;padding:10px 14px calc(10px + env(safe-area-inset-bottom,0px));display:flex;gap:10px;align-items:center;justify-content:space-between;line-height:1.6;font-weight:700';
  b.innerHTML='<span></span><button type="button" style="flex:none">حاول مرة ثانية</button>';b.querySelector('button').onclick=async()=>{if(needSave||!G.me)await save();else netOk()};document.body.appendChild(b)}
 b.hidden=false;b.style.display='flex';b.firstChild.textContent=(saveErr?'تقدمك ما انحفظ. ':'ما تمت العملية. ')+(NETMSG[netErr]||'صار خلل في الحفظ ('+netErr+').')+(saveErr?' لا تقفل اللعبة.':'')}
function netOk(){netErr=null;const b=document.getElementById('neterr');if(b){b.hidden=true;b.style.display='none'}}
/* ينتمي للموسم الحالي؟ (الأحداث قبل هذا التحديث ما فيها رقم موسم، وتنتهي مع أول موسم جديد) */
const inSeason=x=>x.season===undefined?!G.season.st:x.season===G.season.num;
function adoptMe(d){if(d.season!==G.season.num)return;G.me=d;unfreeze(G.me);rebuild()}
/* مخيم جديد للموسم الحالي. الوقت يتحدّث أولاً حتى ما يتجمد اللاعب بوقت الموسم القديم */
async function freshCamp(name,color){return limit(DB.txn(async tx=>{const r=await tx.get('players/'+G.uid);if(r&&r.season===G.season.num)return r;
 G.now=gnow();const p=mkPlayer(G.uid,(r&&r.name)||name,color);p.ver=r?(r.ver||0)+1:0;if(r&&r.banned)p.banned=true;if(r&&r.stop)p.stop=r.stop;if(r&&r.dv)p.dv=r.dv;tx.set('players/'+G.uid,p);return p}))}
let resetting=false;
async function resetCamp(){if(resetting||!G.me)return;resetting=true;const nm=G.me.name,col=G.me.color;G.now=gnow();G.me=null;needSave=false;
 for(;;){try{const p=await freshCamp(nm,col);if(p.season!==G.season.num)continue;G.me=p;unfreeze(p);netOk();break}catch(e){netFail(e,true);await new Promise(z=>setTimeout(z,15000))}}
 resetting=false;rebuild();refresh();if(blocked(G.me))showBlocked()}
function rebuild(){G.others.forEach(migrate);G.players=[G.me,...G.others.filter(p=>p.season===G.season.num&&!blocked(p))].filter(Boolean);G.byUid={};G.players.forEach(p=>G.byUid[p.uid]=p);mapEvents()}
function mapEvents(){const pl=u=>G.byUid[u]||{uid:u,name:'؟',x:50,y:50};
 const seen={};G.attAll.concat([]).forEach(a=>seen[a.id]=a);G.sc=Object.values(seen).filter(a=>a.k==='sc'&&a.state==='go'&&inSeason(a)).map(a=>({id:a.id,from:pl(a.from),to:pl(a.to),army:a.army,dep:a.dep,at:a.at}));G.att=Object.values(seen).filter(a=>!a.k&&a.state==='go'&&inSeason(a)).map(a=>({id:a.id,from:pl(a.from),to:pl(a.to),army:a.army,dep:a.dep,at:a.at,kind:'go',lead:a.lead}));
 const sv={};G.visAll.forEach(v=>sv[v.id]=v);G.vis=Object.values(sv).filter(v=>v.state==='go'&&inSeason(v)).map(v=>({id:v.id,from:pl(v.from),to:pl(v.to),purpose:v.purpose,opt:v.opt||{},note:v.note||'',rep:v.rep||'',pre:v.pre||null,at:v.at,wait:v.at+WAIT_H,state:G.now>=v.at?'wait':'go'}));
 G.maz=G.mazAll?G.mazAll.filter(m=>m.season===G.season.num).sort((a,b)=>a.k-b.k):[];G.mazDone=G.maz.length;G.auc=(G.aucAll||[]).filter(a=>a.season===G.season.num)}
async function save(){if(saving||!G.me||resetting)return'busy';const d=G.me;if(d.season!==G.season.num)return'busy';saving=true;needSave=false;const tag=nid();let ver=0;try{
 const res=await limit(DB.txn(async tx=>{const r=await tx.get('players/'+G.uid);if(!r)return{gone:1};if(r.ver!==d.ver&&mine[r.sv]!==r.ver)return{conflict:r};ver=r.ver+1;mine[tag]=ver;tx.set('players/'+G.uid,{...d,ver,sv:tag,seen:Date.now(),ls:snapMe(d)});return{ok:1}}));
 if(res.gone){setTimeout(resetCamp,0);return'busy'}lastSave=Date.now();netOk();
 if(res.conflict){adoptMe(res.conflict);if(G.me)advanceTo(G.me,Math.min(G.now,SEASON));return'conflict'}
 d.ver=ver;d.sv=tag;d.seen=Date.now();flushNews();return'ok'}catch(e){needSave=true;netFail(e,true);return'err'}finally{saving=false}}
async function act(fn){if(!G.me)return false;const ok=fn(G.me);if(ok===false)return false;refresh();needSave=true;let r=await save();for(let i=0;r==='busy'&&i<10;i++){await new Promise(z=>setTimeout(z,400));r=await save()}
 if(r==='busy')needSave=true;
 if(r==='conflict'&&G.me){const ok2=fn(G.me);if(ok2===false){refresh();return false}needSave=true;await save()}refresh();return true}
async function wtxn(uids,paths,fn,raw){const my=uids.includes(G.uid);if(my&&needSave&&await save()==='err')throw{code:netErr,saveErr:1};G.now=gnow();const out=await limit(DB.txn(async tx=>{const docs={},ex={};for(const u of[...new Set(uids)]){const d=await tx.get('players/'+u);if(d)docs[u]=d}for(const p of paths)ex[p]=await tx.get(p);
  const now=gnow();for(const u in docs){if(docs[u].season===G.season.num)advanceTo(docs[u],Math.min(now,SEASON));else if(!raw)delete docs[u]}if(my&&!docs[G.uid])return{res:false,docs:null};
  const res=fn(docs,ex,tx);if(res===false)return{res,docs:null};if(my)docs[G.uid].ls=snapMe(docs[G.uid]);for(const u in docs){docs[u].ver=(docs[u].ver||0)+1;tx.set('players/'+u,docs[u])}return{res,docs}}));
 if(out.docs&&out.docs[G.uid]){lastSave=Date.now();adoptMe(out.docs[G.uid]);refresh()}return out.res}
/* ---- الهجوم ---- */
function mkAttack(tx,p,tg,army,alDoc,lead){if(lead&&(p.away>G.now||p.cap))return'شيخك مو بالمخيم، ما يقدر يقود الغزو';if(prot(tg))return tg.name+' تحت حماية اللاعب الجديد';if(p.truce[tg.name]>G.now)return'بينكم هدنة';if(alDoc&&alDoc.terms.includes('peace')&&alDoc.mem.some(m=>m.uid===tg.uid))return'بينكم تحالف عدم اعتداء، اطلع منه أولاً';
 const a={};let any=0;for(const k of['mush','ram','haj','fur']){const n=Math.max(0,Math.min(p.sol[k]||0,Math.floor(typeof army==='number'?(p.sol[k]||0)*army:(army||{})[k]||0)));if(n>0){a[k]=n;p.sol[k]-=n;any+=n}}if(!any)return'اختر الجنود اللي ترسلهم';
 if(prot(p)){p.protEnd=0;log(p,'انتهت حمايتك لأنك هاجمت')}const id='a'+nid(),t=dist(p,tg);tx.set('attacks/'+id,{id,season:G.season.num,from:p.uid,to:tg.uid,fromName:p.name,toName:tg.name,army:a,dep:G.now,at:G.now+t,state:'go',...(lead?{lead:1}:{})});if(lead)p.away=G.now+2*t;log(p,'أرسلت جيشاً على '+tg.name+(lead?' والشيخ يقوده':'')+' يصل بعد '+T(t));return''}
/* رجّع الجيش وهو رايح: يرجع من مكانه وما يصير قتال */
async function recallAtt(id){let err='';await wtxn([G.uid],['attacks/'+id],(docs,ex,tx)=>{const p=docs[G.uid],a=ex['attacks/'+id],now=gnow();if(!a||a.k||a.from!==G.uid||a.state!=='go'||now>=a.at){err='الجيش وصل';return false}const full=Math.max(.01,a.at-a.dep),e=Math.max(0,Math.min(1,(now-a.dep)/full)),bt=e*full;a.state='rec';a.rc=now;tx.set('attacks/'+id,a);p.ret=(p.ret||[]).concat({at:now+bt,dep:now-(1-e)*full,fr:a.to,army:a.army,camels:[],gold:0});if(a.lead)p.away=now+bt;log(p,'رجّعت جيشك من الطريق إلى '+a.toName+'، يوصل المخيم بعد '+T(bt))});return err}
async function doSend(tg){if(!tg)return;if(G.now>=SEASON)return;const me=G.me;let msg='';
 const alp=me.alId?['alliances/'+me.alId]:[];
 await wtxn([me.uid,tg.uid],alp,(docs,ex,tx)=>{const p=docs[me.uid],t=docs[tg.uid];if(!t){msg='اللاعب مو موجود';return false}msg=mkAttack(tx,p,t,armyOf(G.me),alp.length?ex[alp[0]]:null,selLead);if(msg)return false});if(!msg){selArmy=null;selLead=false}
 if(msg){log(G.me,msg);await save();refresh()}else flyRoute(me.uid,tg.uid)}
function battleDocs(a,d,army,allies,docs,ctx){const lead=!!(ctx&&ctx.lead),A=attPower(army)*(1+rankBonus(a)+(lead?a.shB||0:0))*a.eff+a.aidBonus;a.aidBonus=0;const Dv=defense(d,allies),D0={...d.sol},fg={ts:Date.now(),w:0,au:a.uid,du:d.uid,an:a.name,dn:d.name,ac:a.color,dc:d.color,army:{...army},df:D0,na:sum(army),nd:sum(D0),tw:d.b.tower,la:0,ld:0,c:0,g:0,hid:A<.2*Dv?1:0};
 if(A>Dv){const lost=Math.min(.9,Dv/A*.3),back={};for(const k in army)back[k]=Math.ceil(army[k]*(1-lost));
  const oc=((ctx&&ctx.offs)||[]).map(o=>Object.assign(o.camel,{_of:o})),rn=raidCount(a,d.uid),fac=1,nC=Math.floor((d.camels.length+oc.length)*(d.released?.2:.1)*fac),strong=A>Dv*(1.2+.1*d.b.fpen),pool=d.camels.concat(oc).filter(c=>strong||!c.fp);
  if(strong)pool.sort((x,y)=>(y.fp?1:0)-(x.fp?1:0)||Math.random()-.5);else pool.sort(()=>Math.random()-.5);
  const ls=pool.slice(0,nC);d.camels=d.camels.filter(c=>!ls.includes(c));for(const c of oc){const o=c._of;delete c._of;if(ls.includes(c)&&ctx.tx){o.state='raid';o.by=a.uid;o.camel={...c};ctx.tx.set('offers/'+o.id,o);log(d,'«'+c.name+'» انتهبت من السوق وهي معروضة')}}ls.forEach(c=>{c.fp=false;c.hold=true;c.auto=false;c.ent=false});
  addRaid(a,d.uid);fg.rn=rn;const g=Math.floor(d.gold*.1*(1-.05*(d.b.store-1))*fac);d.gold-=g;for(const k in d.sol)if(k!=='tal')d.sol[k]=Math.floor(d.sol[k]*.7);
  a.xp+=Math.ceil(Dv/100)+5;a.wins++;d.raidedBy={by:a.uid,name:a.name,g,at:G.now};a.ret.push({at:G.now+dist(a,d),dep:G.now,fr:d.uid,army:back,camels:ls,gold:g,rp:{w:1,nm:d.name,sent:sum(army),f:fg}});if(lead){const c=Dv>=.7*A;if(c)a.shB=Math.min(.2,(a.shB||0)+.02);a.ret[a.ret.length-1].rp.ld={c:c?1:0,b:a.shB||0}}fg.w=1;fg.la=sum(army)-sum(back);fg.ld=sum(D0)-sum(d.sol);fg.c=ls.length;fg.g=g;fg.fr=breakCap(d,docs,a);
  if(ctx&&ctx.tx&&(g>0||ls.length))newsTx(ctx.tx,'b'+fg.ts,'war','swords','كسر '+a.name+' مخيم '+d.name+' وغنم '+[g?N(g)+' ذهب':'',ls.length?camelsN(ls.length):''].filter(Boolean).join(' و')+(ls.some(vip)?'، منها '+ls.filter(vip).map(c=>'«'+c.name+'» ★').join(' و'):''));
  if(ctx&&ctx.tx&&fg.fr)newsTx(ctx.tx,'b'+fg.ts+'f','free','chain',fg.fr===a.name?'فك '+a.name+' شيخه من أسر '+d.name+' بالقوة، بدون فدية':'كسر '+a.name+' مخيم '+d.name+' وانفك شيخ '+fg.fr+' من الأسر');
  const lsN=ls.length?': '+ls.map(c=>'«'+c.name+'»'+(vip(c)?' ★':'')).join(' و'):'';log(a,'انتصرت على '+d.name+' وغنمت '+N(ls.length)+' من الإبل و'+N(g)+' ذهب'+lsN);log(d,''+a.name+' هجم عليك وانتصر وغنم '+N(ls.length)+' من الإبل و'+N(g)+' ذهب'+lsN)}
 else{const back={},rp={w:0,nm:d.name,sent:sum(army),f:fg};for(const k in army)back[k]=Math.floor(army[k]*.5);a.ret.push({rp,at:G.now+dist(a,d),dep:G.now,fr:d.uid,army:back,camels:[],gold:0});
  for(const k in d.sol)if(k!=='tal')d.sol[k]=Math.floor(d.sol[k]*(1-A/Dv*.2));a.xp=Math.floor(a.xp*.8);d.xp+=5;fg.la=sum(army)-sum(back);fg.ld=sum(D0)-sum(d.sol);
  if(ctx&&ctx.tx&&fg.na>=150)newsTx(ctx.tx,'b'+fg.ts+'r','repel','shield',ctx.big?'صدّ '+d.name+' أكبر جيش بالموسم: جيش '+a.name+' بـ'+N(fg.na)+' جندي وانكسر':'صدّ '+d.name+' هجوم '+a.name+' الكبير بـ'+N(fg.na)+' جندي');
  if(lead){a.shB=Math.max(-.1,(a.shB||0)-.04);if(!a.cap&&cpL(d).length<capMax(d)){const bd=sDist(a,d);a.cap={by:d.uid,nm:d.name,at:G.now,arr:G.now,end:G.now+CAP_H,bd,r:200,g:0};a.away=a.cap.end+bd;d.cp=cpL(d).concat({u:a.uid,nm:a.name,arr:G.now,end:a.cap.end,g:0});rp.ld={c:0,b:a.shB,cap:1};log(d,'انأسر شيخ '+a.name+' وهو يقود الغزو، ومربوط جنب خيمتك');if(ctx.tx)newsTx(ctx.tx,'b'+fg.ts+'c','cap','chain','انكسر غزو '+a.name+' على '+d.name+'، وانأسر شيخه وهو يقوده')}else{a.away=G.now+dist(a,d);rp.ld={c:0,b:a.shB,cap:0}}}else if(!a.cap&&Math.random()<.25){const o=a.shn;a.shn=pick(SHN.filter(x=>x!==o));rp.dead=o;log(a,'مات الشيخ '+o+' بالمعركة وتولى الشيخ '+a.shn)}
  log(a,'فشل هجومك على '+d.name);log(d,'صددت هجوم '+a.name)}
 if(ctx&&ctx.tx)repTx(ctx.tx,{kd:'camp',an:a.name,dn:d.name,A:{...army},D:fg.w?D0:null,w:fg.w,la:fg.la,ld:fg.ld,hid:fg.hid,loot:fg.w?[fg.c?camelsN(fg.c):'',fg.g?N(fg.g)+' ذهب':''].filter(Boolean).join(' و'):''});
 d.fights=(d.fights||[]).filter(f=>Date.now()-f.ts<3.66e6).slice(-4).concat(fg)}
async function resolveAttack(id){const a0=G.att.find(x=>x.id===id);if(!a0)return;const D0=G.byUid[a0.to.uid],al=D0&&alOf(D0);const extra=(al?al.mem.map(m=>m.uid):[]).concat(D0?cpL(D0).map(c=>c.u):[]);
 const offP=OFFERS.filter(o=>o.uid===a0.to.uid).map(o=>'offers/'+o.id);
 await wtxn([a0.from.uid,a0.to.uid,...extra],['attacks/'+id,newsMetaPath(),...offP].concat(al?['alliances/'+al.id]:[]),(docs,ex,tx)=>{const a=ex['attacks/'+id];if(!a||a.state!=='go'||!inSeason(a)||gnow()<a.at)return false;a.state='done';tx.set('attacks/'+id,a);
  const A=docs[a.from],D=docs[a.to];if(!A)return;if(!D||D.season!==A.season){A.ret.push({at:G.now,army:a.army,camels:[],gold:0});return}
  const na=sum(a.army),meta=ex[newsMetaPath()]||{max:0},big=na>(meta.max||0);if(big)tx.set(newsMetaPath(),{season:G.season.num,max:na});
  const ald=al?ex['alliances/'+al.id]:null,allies=ald&&ald.terms.includes('aid')?ald.mem.filter(m=>m.uid!==D.uid).map(m=>docs[m.uid]).filter(Boolean):[];battleDocs(A,D,a.army,allies,docs,{tx,big,lead:!!a.lead,offs:offP.map(p=>ex[p]).filter(o=>o&&o.state==='open'&&o.uid===D.uid&&o.season===G.season.num&&o.camel)})})}
/* ---- الزيارة والتحالف ---- */
const cleanNote=s=>String(s||'').replace(/[<>"'`&\\]/g,'').replace(/\s+/g,' ').trim().slice(0,140);
const WAIT_H=6; // أقصى انتظار للشيخ عند المضيف
async function startVisit(tgUid,purpose,opt){const note=cleanNote(ui.note);const me=G.me,tg=G.byUid[tgUid];let err='';opt=opt||{};const who=opt.who==='shuwair'?'shuwair':'sheikh';opt.who=who;if(!tg)return'اختر اللاعب';if(who==='shuwair'){if(me.b.tent<3)return'شوير ينفتح من خيمة الشيخ مستوى ٣';if(!SW_PURP.includes(purpose))return'هذا المقصد لازم الشيخ بنفسه';if(me.swAway>G.now)return'شويرك مسافر';if(me.trip&&me.trip.to===tgUid&&me.away>G.now)return'شيخك رايح له أصلاً'}else{if(me.away>G.now)return capOf(me)?'شيخك أسير':'شيخك مسافر';if(me.strip&&me.strip.to===tgUid&&me.swAway>G.now)return'شويرك رايح له أصلاً'}if(purpose==='ally'&&alOf(me)&&alOf(me).mem.some(m=>m.uid===tgUid))return'حليفك أصلاً';
 if(purpose==='gift'&&me.sheep<3)return'ما عندك ٣ غنم';if(purpose==='raid'&&(!opt.target||opt.target===tgUid||opt.target===me.uid))return'اختر هدفاً ثالثاً';
 if(purpose==='sabeel'){const f=me.camels.find(c=>c.id===+opt.fem),m=tg.camels.find(c=>c.id===+opt.stud);if(!m)return'اختر الفحل';if(!f||f.sex!=='f'||f.preg||G.now<f.cd||stage(me,f)<3)return'اختر ناقة جاهزة';opt.fem=f.id;opt.stud=m.id}
 await wtxn([me.uid],[],(docs,ex,tx)=>{const p=docs[me.uid];if(who==='shuwair'?(p.swAway>G.now||p.b.tent<3||!SW_PURP.includes(purpose)):(p.away>G.now)){err=who==='shuwair'?'شويرك مو متاح':'شيخك مسافر';return false}if(purpose==='sabeel'){const f=p.camels.find(c=>c.id===+opt.fem);if(!f||f.preg||G.now<f.cd){err='الناقة مو جاهزة';return false}f.cd=G.now+2*sDist(p,tg)+7}
  if(purpose==='gift'){if(p.sheep<3){err='ما عندك ٣ غنم';return false}if(giveOver(p,tg,0,3)){err='وصلت حد العطا اليوم لـ'+tg.name;return false}addGave(p,tg.uid,0,3);p.sheep-=3;opt.paid=1}
  const t0=sDist(p,tg),t=who==='shuwair'?swDur(p,t0):t0,id='v'+nid(),cm=purpose==='sabeel'?p.camels.find(c=>c.id===+opt.fem):null;deliver(p);{const old=who==='shuwair'?p.strip:p.trip;if(old&&old.esc){addSol(p,old.esc);old.esc=null}}const tr={id,to:tg.uid,s:p.season,dep:G.now,at:G.now+t,dur:t,back:0,cargo:purpose==='gift'?'sheep':cm?'camel':'',cam:cm?cm.id:0,pu:purpose,who};if(opt.esc&&typeof opt.esc==='object'){const n={};for(const k of ESC_K){const v=Math.max(0,Math.min(p.sol[k]||0,Math.floor(+opt.esc[k]||0)));if(v){n[k]=v;p.sol[k]-=v}}if(sum(n))tr.esc=n}else if(opt.esc>0){const n=takeRiders(p,opt.esc);if(sum(n))tr.esc=n}if(who==='shuwair'){p.swAway=G.now+2*t+WAIT_H;p.strip=tr;p.sw=p.sw||{xp:0,rej:0}}else{p.away=G.now+2*t+WAIT_H;p.trip=tr}tx.set('visits/'+id,{id,season:G.season.num,from:p.uid,to:tg.uid,fromName:p.name,toName:tg.name,purpose,opt,note,at:G.now+t,state:'go'});log(p,(who==='shuwair'?'سار شويرك':'سار شيخك '+sheikhOf(p).name)+' إلى '+tg.name+' ('+PURP[purpose]+')'+(tr.esc?' ومعه حماية '+N(sum(tr.esc))+' ('+escTxt(tr.esc)+')':'')+' ويصل بعد '+T(t));dailyTask(p,'visit')});return err}
async function decideVisit(vid,h){const v0=G.vis.find(x=>x.id===vid);if(!v0)return;
 /* رد قبل ما يوصل الشيخ: نحفظ الرد، ويوصل ثم يرجع على طول بالعطا أو بالاعتذار */
 if(!h.auto&&gnow()<v0.at){await wtxn([v0.to.uid],['visits/'+vid],(docs,ex,tx)=>{const v=ex['visits/'+vid],to=docs[v0.to.uid];if(!v||v.state!=='go'||!inSeason(v)||!to)return false;if(v.pre)addGave(to,v.from,v.pre.camel?-1:0,-(v.pre.sheep||0));if(h.refuse){v.pre={no:1};if(h.rep)v.rep=h.rep;tx.set('visits/'+vid,v);return}if(giveOver(to,v0.from,h.camel?1:0,h.sheep||0))return false;addGave(to,v.from,h.camel?1:0,h.sheep||0);v.pre={sheep:h.sheep||0,camel:h.camel||0};if(h.rep)v.rep=h.rep;tx.set('visits/'+vid,v)});return}
const from0=G.byUid[v0.from.uid],to0=G.byUid[v0.to.uid];const ids=[v0.from.uid,v0.to.uid];const paths=['visits/'+vid];
 [from0,to0].forEach(p=>{if(p&&p.alId){paths.push('alliances/'+p.alId);const a=alOf(p);if(a)a.mem.forEach(m=>ids.push(m.uid))}});if(v0.opt.target)ids.push(v0.opt.target);
 await wtxn(ids,[...new Set(paths)],(docs,ex,tx)=>{const v=ex['visits/'+vid];if(!v||v.state!=='go'||!inSeason(v))return false;const bk=h.auto===2?v.at:h.refuse?G.now:Math.max(v.at,Math.min(G.now,v.at+WAIT_H));v.state='done';v.res=h.refuse?(h.auto===1?'to':'no'):h.auto===1&&v.purpose!=='gift'?'to':'ok';v.dn=G.now;v.gv=v.opt.mj?'':giveTxt(h);if(h.rep)v.rep=h.rep;delete v.pre;tx.set('visits/'+vid,v);const from=docs[v.from],to=docs[v.to],who=v.opt&&v.opt.who==='shuwair'?'shuwair':'sheikh',sw=who==='shuwair';if(from&&(from.trip&&from.trip.id===vid||from.strip&&from.strip.id===vid)){turnBack(from,vid,bk);const tr0=from.trip&&from.trip.id===vid?from.trip:from.strip;if(h.refuse&&tr0)tr0.mad=1}if(!from||!to)return;
  const un=()=>{const f=from.camels.find(c=>c.id===+v.opt.fem);if(f)f.cd=G.now};if(v.purpose==='sabeel')un();
  const addRel=(x,y,n)=>{if(n>0)n*=evRelMul();if(n>0){const d=Math.floor(G.now/24);x.relDay=x.relDay&&x.relDay.d===d?x.relDay:{d,n:0};n=Math.max(0,Math.min(n,12-x.relDay.n));x.relDay.n+=n}x.rel[y.name]=Math.max(0,(x.rel[y.name]||0)+n)};
  const swOk=()=>{if(sw&&from){from.sw=from.sw||{xp:0,rej:0};from.sw.xp++;from.sw.rej=0}};
  if(v.purpose==='gift'&&!h.refuse){if(!v.opt.paid)from.sheep-=3;to.sheep+=3;const gr=sw?3:6;addRel(to,from,gr);addRel(from,to,gr);swOk();log(from,'قبل '+to.name+' عطاك (٣ غنم)');log(to,(sw?'وصلك شوير ':'أعطاك ')+from.name+' ٣ غنم');return}
  if(h.refuse){if(sw&&from){from.sw=from.sw||{xp:0,rej:0};if(++from.sw.rej>=3){from.sw.rej=0;from.sw.xp=Math.max(0,from.sw.xp-1)}}else{addRel(to,from,-2);addRel(from,to,-2)}if(v.purpose==='gift'&&v.opt.paid){const tr1=from.trip&&from.trip.id===vid?from.trip:from.strip&&from.strip.id===vid?from.strip:null;if(tr1)tr1.bs=3;else from.sheep+=3;addGave(from,to.uid,0,-3)}if(v.opt.mj){log(from,to.name+(h.auto?' ما رد على طلبك':' اعتذر عن طلبك')+' في مخيم الشيوخ ('+PURP[v.purpose]+')');if(!h.auto)log(to,'اعتذرت من '+from.name+' ('+PURP[v.purpose]+')');return}log(from,to.name+' رفض استقبال '+(sw?'شويرك':'شيخك'));log(to,'رفضت استقبال '+(sw?'شوير ':'')+from.name);return}
  const hs=Math.min(h.sheep||0,Math.floor(to.sheep));const tp=from.trip&&from.trip.id===vid?from.trip:from.strip&&from.strip.id===vid?from.strip:null;let hc=0;to.sheep-=hs;if(!h.auto)addGave(to,from.uid,h.camel?1:0,hs);if(tp&&hs)tp.bs=hs;else if(hs)from.sheep+=hs;if(h.camel){const i=to.camels.findIndex(k=>k.id===h.camel&&!k.sp);if(i>=0){const c=to.camels.splice(i,1)[0];hc=1;c.fp=false;c.ent=false;c.hold=true;c.auto=false;if(tp)tp.bc=c;else from.camels.push(c);log(to,'أعطيت '+(sw?'شوير ':'شيخ ')+from.name+' '+c.name)}}
  const hon=hs+5*hc,vr=(sw?1:3)+Math.round(hon*(sw?.5:1));addRel(to,from,vr);addRel(from,to,vr);const pr=acceptPr(to.rel[from.name]||0,hon,from,who);
  if(h.auto===1&&Math.random()>pr){if(sw&&from){from.sw=from.sw||{xp:0,rej:0};if(++from.sw.rej>=3){from.sw.rej=0;from.sw.xp=Math.max(0,from.sw.xp-1)}}v.res='no';tx.set('visits/'+vid,v);log(from,'اعتذر '+to.name+' عن طلبك ('+PURP[v.purpose]+')');log(to,'اعتذرت لـ'+from.name+' عن '+PURP[v.purpose]);return}
  const pu=v.purpose;let msg='';
  if(pu==='ally'){const terms=v.opt.terms&&v.opt.terms.length?v.opt.terms:['peace'],ta=to.alId?ex['alliances/'+to.alId]:null,fa=from.alId?ex['alliances/'+from.alId]:null;
   if(ta&&ta.mem.length>=2&&ta.mem.length<3&&!(fa&&fa.mem.length>=2)){ta.mem.push({uid:from.uid,name:from.name});from.alId=ta.id;tx.set('alliances/'+ta.id,ta);msg='دخلت تحالف '+to.name}
   else if(fa&&fa.mem.length>=2&&fa.mem.length<3&&!(ta&&ta.mem.length>=2)){fa.mem.push({uid:to.uid,name:to.name});to.alId=fa.id;tx.set('alliances/'+fa.id,fa);msg='انضم '+to.name+' لتحالفك'}
   else if(!(ta&&ta.mem.length>=2)&&!(fa&&fa.mem.length>=2)){const id='al'+nid();tx.set('alliances/'+id,{id,mem:[{uid:from.uid,name:from.name},{uid:to.uid,name:to.name}],terms});from.alId=to.alId=id;msg='انعقد التحالف مع '+to.name+' ('+terms.map(t=>TERM[t]).join('، ')+')'}
   else msg='التحالف ممتلئ أو مختلف'}
  else if(pu==='truce'){from.truce[to.name]=to.truce[from.name]=G.now+24;msg='هدنة ٢٤ ساعة مع '+to.name}
  else if(pu==='peace'){const r=from.raidedBy;if(r&&r.by===to.uid&&G.now-r.at<72){const g=Math.min(to.gold,Math.floor(r.g*.5));to.gold-=g;from.gold+=g;from.truce[to.name]=to.truce[from.name]=G.now+24;from.raidedBy=null;msg='صلح مع '+to.name+' وردّ لك '+N(g)+' ذهب'}else msg='ما فيه ما يُصلَح'}
  else if(pu==='sabeel'){const f=from.camels.find(c=>c.id===+v.opt.fem),m=to.camels.find(c=>c.id===+v.opt.stud);if(f&&!f.preg&&m&&m.sex==='m'&&G.now>=(m.cd||0)){f.preg=G.now+24;f.cd=0;bullUse(m);f.sq=m.q;f.sm=m.pd?1:0;f.sid=0;f.sr={i:m.id,n:m.name,o:to.name};f.pr=0;msg='ضرب فحل '+to.name+' «'+m.name+'» ناقتك '+f.name+' ('+brTxt(brBase(f.q,m.q,from.b.pen,f.sm))+')'}else msg='الفحل مو جاهز أو تغيّر'}
  else if(pu==='news'){const t=pick(G.players.filter(x=>x.uid!==from.uid&&x.uid!==to.uid));if(t){from.known[t.name]={d:defense(t),t:G.now};(from.sn=from.sn||{})[t.uid]=1;msg='أخبار من '+to.name+': دفاع '+t.name+' حوالي '+N(defense(t))}else msg='ما عنده أخبار'}
  else if(pu==='aid'){from.aidBonus+=attPower(to.sol)*.3;msg='وعدك '+to.name+' بمدد لهجومك القادم'}
  else if(pu==='raid'){const t=docs[v.opt.target];if(t&&!blocked(t)){const m1=mkAttack(tx,to,t,.5,null),m2=mkAttack(tx,from,t,.5,null);msg=m1||m2?'ما تم الغزو: '+(m1||m2):'انطلق الغزو المشترك على '+t.name}else msg='ما يقدر يغزو هذا الهدف'}
  swOk();log(from,''+to.name+': '+msg);log(to,(v.opt.mj?'اتفقت مع ':sw?'وصلك شوير ':'زارك ')+from.name+' ('+PURP[pu]+'): '+msg)})}
async function leaveAl(){const me=G.me,al=alOf(me);if(!me.alId)return;const uids=al?al.mem.map(m=>m.uid):[me.uid];
 await wtxn(uids,['alliances/'+me.alId],(docs,ex,tx)=>{const a=ex['alliances/'+me.alId],p=docs[me.uid];p.alId=null;p.xp=Math.floor(p.xp*.85);log(p,'انسحبت من التحالف (سمعتك نزلت)');
  if(a){a.mem=a.mem.filter(m=>m.uid!==me.uid);if(a.mem.length<2){a.mem.forEach(m=>{if(docs[m.uid])docs[m.uid].alId=null});a.mem=[]}tx.set('alliances/'+a.id,a)}})}
/* ---- تسمية الإبل ---- */
const cleanName=v=>String(v||'').replace(/[<>&"'`\\\/]/g,'').replace(/\s+/g,' ').trim().slice(0,20);
function renCard(){if(!ui.ren)return'';const k=G.me.camels.find(c=>c.id===ui.ren);if(!k)return'';
 return'<div class="card"><h3><span>غيّر الاسم</span><span class="mut">'+(k.sp?'★ فردية':k.pd?'فحل منتج':'')+'</span></h3><div class="row"><input type="text" id="rn" data-k="rn" value="'+cleanName(ui.rn)+'" maxlength="20" placeholder="الاسم الجديد" style="flex:1;min-width:0"><button class="pri" data-act="rens">احفظ</button><button data-act="renx">إلغاء</button></div></div>'}
function pC(){return renCard()+pC0()}
/* ---- المزاين ---- */
/* حساب شوط واحد: n رقم الشوط في الموسم */
function mazCompute1(n){const d=mzDef(n),t0=mzT(n),day=mzDayOf(t0),last=n===mzLastN(),shoots=[],awards=[],by={},en={};
 if(d==='bq'){const rows=[];for(const p of G.players){if(mazOut(p))continue;const cs=p.camels.filter(c=>c.sex==='f').sort((a,b)=>b.q-a.q).slice(0,BQ_N);if(cs.length<BQ_N)continue;let t=0;for(const c of cs){let s=0;for(let j=0;j<5;j++)s+=Math.max(0,Math.min(100,c.q+(vip(c)?5:0)+rnd(12)-6));t+=s/5}rows.push({p,c:cs[0],s:Math.round(t/BQ_N*10)/10})}
  rows.sort((a,b)=>b.s-a.s);const nm=BQ_SH;shoots.push({n:nm,rows:rows.slice(0,3).map(r=>({o:r.p.name,c:N(BQ_N)+' نياق',s:r.s}))});
  rows.slice(0,3).forEach((w,i)=>{const r=i+1,dg=r===1&&!last,gold=r===1?(dg?0:BQ_P[0]):r===2?BQ_P[1]:0;awards.push({uid:w.p.uid,cid:w.c.id,r,n:nm,d:day,t0,s:w.s,gold,bq:1,pg:dg?1:0,win:r===1?1:0,msg:'نياقك خذت المركز '+MAZ_R[i]+' في '+nm+(dg?' (+'+N(BQ_P[0])+' ذهب كل يوم لين يرجع شوط البندق)':gold?' (+'+N(gold)+' ذهب)':' (وشاح على «'+w.c.name+'»)')});(by[w.p.uid]=by[w.p.uid]||{w:[],l:[]}).w.push({c:'نياقك',i:-1,n:nm,r,bq:1})})}
 else{const [stg,gn,sx]=d,rows=[];for(const p of G.players){const ent=mazEnt(p,stg,sx);for(const c of ent){(en[p.uid]=en[p.uid]||[]).push({c,st:stage(p,c)});let s=0;for(let j=0;j<5;j++)s+=Math.max(0,Math.min(100,c.q+(vip(c)?5:0)+rnd(12)-6));rows.push({p,c,s:Math.round(s/5*10)/10})}}
  rows.sort((a,b)=>b.s-a.s);const nm=shN(gn,sx);shoots.push({n:nm,rows:rows.slice(0,3).map(r=>({o:r.p.name,c:r.c.name,s:r.s}))});
  rows.slice(0,3).forEach((w,i)=>{const r=i+1,dg=i===0&&!last;awards.push({uid:w.p.uid,cid:w.c.id,r,n:nm,d:day,t0,s:w.s,gold:dg?0:MAZ_P[i],dg:dg?1:0,win:i?0:1,msg:'«'+w.c.name+'» خذ'+(sx==='m'?'':'ت')+' المركز '+MAZ_R[i]+' في شوط '+nm+(dg?' (+'+N(MZ_DAY)+' ذهب كل يوم لين يرجع الشوط، ووشاح)':MAZ_P[i]?' (+'+N(MAZ_P[i])+' ذهب ووشاح)':' (وشاح)')});(by[w.p.uid]=by[w.p.uid]||{w:[],l:[]}).w.push({c:w.c.name,i:w.c.id,n:nm,r})})}
 for(const u in en){const b=by[u]=by[u]||{w:[],l:[]},no=en[u].filter(x=>!b.w.some(w=>w.i===x.c.id)).sort((a,z)=>(vip(z.c)?1:0)-(vip(a.c)?1:0)||z.c.q-a.c.q),v=no.filter(x=>vip(x.c));b.w.sort((a,z)=>a.r-z.r);b.l=(v.length?v.slice(0,3):b.w.length?[]:no.slice(0,1)).map(x=>({c:x.c.name,x:x.c.sex==='m'?'m':x.st<3?'b':'f'}))}
 return{shoots,awards,by,day,last}}
let mazBusy=false,mazErr='';
/* كل شوط وقته الساعة ٩ الليل. أول جهاز يشوفه انتهى يحسمه، ووثيقته تمنع التكرار. لو فات أكثر من ٧ أشواط بدون حسم، القديمة تنحفظ فاضية */
async function maybeMaz(){if(mazBusy||!G.me)return;const due=mzDue();if(!due.length)return;mazBusy=true;try{const sn=G.season.num,old=due.slice(0,-MZ_N),now=due.slice(-MZ_N);
 if(old.length)await wtxn([],old.map(n=>'maz/s'+sn+'_d'+n),(docs,ex,tx)=>{if(G.season.num!==sn)return false;for(const n of old){const key='maz/s'+sn+'_d'+n;if(!ex[key])tx.set(key,{season:sn,n,k:100+n,day:mzDayOf(mzT(n)),shoots:[],by:{},skip:1})}});
 for(const n of now){const r=mazCompute1(n),key='maz/s'+sn+'_d'+n;
  await wtxn(r.awards.map(a=>a.uid),[key],(docs,ex,tx)=>{if(ex[key]||G.season.num!==sn)return false;tx.set(key,{season:sn,n,k:100+n,day:r.day,last:r.last?1:0,shoots:r.shoots,by:r.by});for(const a of r.awards){const p=docs[a.uid];if(!p)continue;p.gold+=a.gold;p.wins+=a.win;if(!a.bq||a.r===3)giveSash(p,a);if(a.dg)mzGive(p,a);if(a.pg)p.bqd={nx:a.t0+24,un:a.t0+24*MZ_N};log(p,a.msg);if(a.r===1&&a.bq)newsTx(tx,'m'+sn+'_d'+n+'_bq','maz','medal','نياق '+p.name+' خذت المركز الأول في '+BQ_SH);else if(a.r===1){const cm=p.camels.find(c=>c.id===a.cid);newsTx(tx,'m'+sn+'_d'+n+'_'+a.cid,'maz','medal','خذ'+(cm&&cm.sex==='m'?'':'ت')+' «'+(cm?cm.name:'')+'» ل'+p.name+' المركز الأول في شوط '+a.n)}}})}
 mazErr=''}catch(e){console.warn(e);mazErr=(e&&e.code)||String(e&&e.message||e)}finally{mazBusy=false}}
/* ---- مزاد الفرديات المميزة (كل ٣ أيام، ٢٤ ساعة، يتمدد ساعة لو زايد أحد بآخر ساعة) ---- */
const AK={stud:'فحل منتج',special:'ناقة فردية مميزة'};
let aucBusy=false;
function mkAuctionCamel(kind){const c=mkCamel({color:pick(COLORS)},kind==='stud'?4:3,kind==='stud'?'m':'f');c.og='المزاد';c.sp=kind!=='stud';c.pd=!c.sp;c.fd=c.pd?STUD_N:0;c.hold=true;c.fp=false;c.q=Math.round(80+rnd(15));c.rate=0;return c}
async function maybeAuction(){const k=Math.floor(G.now/72);if(k<1||G.now>=SEASON-24||aucBusy||!G.me)return;const sn=G.season.num,id='s'+sn+'_'+k;if(G.auc.some(a=>a.id===id))return;aucBusy=true;
 try{await DB.txn(async tx=>{if(await tx.get('auctions/'+id)||G.season.num!==sn)return;const kind=k%2?'stud':'special',c=mkAuctionCamel(kind),t=gnow();tx.set('auctions/'+id,{id,season:sn,kind,camel:c,start:t,end:t+24,bid:Math.round(price(c)*1.2),bidder:null,bidderName:'',state:'open'})})}catch(e){console.warn(e)}finally{aucBusy=false}}
const aucMin=a=>a.bidder?a.bid+Math.max(10,Math.ceil(a.bid*.05)):a.bid;
async function bidAuction(id){const me=G.me,a0=G.auc.find(a=>a.id===id);if(!a0)return;let msg='';const path='auctions/'+id;
 await wtxn([me.uid,a0.bidder].filter(Boolean),[path],(docs,ex,tx)=>{const a=ex[path],p=docs[me.uid];if(!a||a.state!=='open'||a.season!==G.season.num||gnow()>=a.end){msg='انتهى المزاد';return false}
  if((a.bidder||null)!==(a0.bidder||null)){msg='تغيّر السعر، جرّب مرة ثانية';return false}if(a.bidder===me.uid){msg='أنت الأعلى حالياً';return false}
  const amt=aucMin(a);if(p.gold<amt){msg='ذهبك ما يكفي';return false}p.gold-=amt;
  if(a.bidder&&docs[a.bidder]){docs[a.bidder].gold+=a.bid;log(docs[a.bidder],'زايد عليك '+me.name+' بالمزاد ورجع لك ذهبك ('+N(a.bid)+')')}
  a.bid=amt;a.bidder=me.uid;a.bidderName=me.name;if(a.end-gnow()<1)a.end=gnow()+1;tx.set(path,a);log(p,'زايدت على '+a.camel.name+' بـ '+N(amt)+' ذهب')});
 if(msg){log(G.me,msg);await save();refresh()}return msg}
async function settleAuction(id){const a0=G.auc.find(a=>a.id===id);if(!a0)return;const path='auctions/'+id;
 await wtxn([a0.bidder].filter(Boolean),[path],(docs,ex,tx)=>{const a=ex[path];if(!a||a.state!=='open'||a.season!==G.season.num||gnow()<a.end)return false;a.state='done';tx.set(path,a);
  if(a.bidder&&docs[a.bidder]){const c=a.camel;c.fp=false;docs[a.bidder].camels.push(c);log(docs[a.bidder],'فزت بالمزاد: '+c.name+' ('+AK[a.kind]+') بـ '+N(a.bid)+' ذهب')}})}
function pK(){const me=G.me;let h='';const open=G.auc.filter(a=>a.state==='open'),done=G.auc.filter(a=>a.state==='done').sort((x,y)=>y.end-x.end).slice(0,2);
 const nxt=72*(Math.floor(G.now/72)+1);
 h+='<div class="card"><h3><span>مزاد الفرديات</span><span class="mut">'+(G.now<SEASON-24?'القادم بعد '+T(nxt-G.now):'انتهت المزادات')+'</span></h3><div class="mut">كل ٣ أيام يُعرض فحل منتج أو ناقة فردية مميزة، والمزاد ٢٤ ساعة. لو زايد أحد بآخر ساعة يتمدد المزاد ساعة. ذهب المزايدة يُحجز ويرجع لك إذا زُوِيد عليك.</div></div>';
 open.forEach(a=>{const c=a.camel,m=aucMin(a),mine=a.bidder===me.uid;h+='<div class="card"><h3><span>'+(c.sex==='f'?'★ ':'')+c.name+'</span><span class="mut">'+AK[a.kind]+'</span></h3><div class="mut">'+(c.sex==='f'?'♀':'♂')+' · الجمال '+N(c.q)+'٪</div><div>الأعلى: '+(a.bidder?'<b>'+N(a.bid)+'</b> ذهب ('+a.bidderName+')':'لا يوجد، يبدأ من '+N(a.bid)+'')+'</div><div class="mut">باقي '+T(Math.max(0,a.end-G.now))+'</div><button class="pri" data-act="bid" data-v="'+a.id+'" '+(mine||me.gold<m||G.now>=a.end?'disabled':'')+'>'+(mine?'أنت الأعلى':'زايد بـ '+N(m))+'</button></div>'});
 done.forEach(a=>{h+='<div class="card"><div class="mut">انتهى: '+a.camel.name+' ('+AK[a.kind]+') '+(a.bidder?'فاز فيه '+a.bidderName+' بـ '+N(a.bid):'بدون مزايد')+'</div></div>'});
 return feedCard(me)+pOffers()+h+pK0()}
/* ---- حل الأحداث المستحقة ---- */
const busy={};
async function resolveDue(){try{await fzDeliver()}catch(e){console.warn(e)}if(!G.me)return;if(G.now>=SEASON){const sv=G.now;G.now=SEASON;try{await maybeMaz()}finally{G.now=sv}return}
 for(const a of G.att){if(G.now>=a.at&&!busy[a.id]){busy[a.id]=1;try{await resolveAttack(a.id)}catch(e){console.warn(e)}finally{delete busy[a.id]}}}
 for(const q of G.players){const r=q.rs,kk='rs'+q.uid;if(r&&r.ph==='go'&&G.now>=r.at&&(q===G.me||r.cap===G.uid||r.v===G.uid||r.lid&&G.me.pt&&G.me.pt.lid===r.lid)&&!busy[kk]){busy[kk]=1;try{await resolveRescue(q.uid)}catch(e){console.warn(e)}finally{delete busy[kk]}}}
 for(const q of G.players)for(const who of['sheikh','shuwair']){const r=sbTrip(q,who),kk='sa'+q.uid+who;if(r&&!r.back&&G.now>=r.at&&(q===G.me||r.to===G.uid)&&!busy[kk]){busy[kk]=1;try{await sbArrive(q.uid,who)}catch(e){console.warn(e)}finally{delete busy[kk]}}}
 for(const H of G.players){const kk='sb'+H.uid;if(sbPens(H).length&&(H===G.me||sbPens(H).some(e=>e.u===G.uid))&&sbDue(H)&&!busy[kk]){busy[kk]=1;try{await sbResolve(H.uid)}catch(e){console.warn(e)}finally{delete busy[kk]}}}
 for(const a of G.sc||[]){if(G.now>=a.at&&!busy[a.id]){busy[a.id]=1;try{await resolveScout(a.id)}catch(e){console.warn(e)}finally{delete busy[a.id]}}}
 for(const v of G.vis){if(busy[v.id])continue;if(v.state==='wait'&&(v.purpose==='gift'||v.pre||G.now>=v.wait)){busy[v.id]=1;try{await decideVisit(v.id,v.pre?{...v.pre,refuse:!!v.pre.no,auto:2}:{sheep:0,auto:1,refuse:!!v.opt.mj})}catch(e){console.warn(e)}finally{delete busy[v.id]}}}
 for(const a of G.auc){if(a.state==='open'&&G.now>=a.end&&!busy[a.id]){busy[a.id]=1;try{await settleAuction(a.id)}catch(e){console.warn(e)}finally{delete busy[a.id]}}}
 await maybeAuction();await maybeMaz()}
/* ================= الواجهة الإضافية ================= */
function ago(ms){const h=(Date.now()-ms)/3.6e6;return h<1?'قبل دقائق':'قبل '+T(h)}
const SHED_H=25,SHED_CD=24,CHEX={'حمر':'#a5502e','شقح':'#e3c59a','شعل':'#b8743a','مجاهيم':'#3b2a22','صفر':'#c9a24a','وضح':'#efe4cc'};
function shedPlan(me,al){const dx=me.x<al.x?-6:6,x=Math.max(4,Math.min(96,al.x+dx)),y=Math.max(4,Math.min(96,al.y+6)),t=dist(me,{x,y});return{x,y,t,cost:Math.round(SHED_H*t)}}
function shedWhy(me,al){if(!al||!alliesOf(me).some(a=>a.uid===al.uid))return'الشدّ يكون بجانب حليف فقط.';if(me.mv)return'مخيمك في الطريق أصلاً.';if(me.away>G.now)return'ما تقدر تشد وشيخك مسافر.';const cd=(me.shedAt||-1e9)+SHED_CD-G.now;if(cd>0)return'ما تقدر تشد إلا بعد '+T(cd)+'.';const pl=shedPlan(me,al);if(Math.hypot(me.x-pl.x,me.y-pl.y)<4)return'أنت جنبه أصلاً.';if(me.gold<pl.cost)return'ذهبك ما يكفي ('+N(pl.cost)+' ذهب).';return''}
function doShed(uid){const me=G.me,al=G.byUid[uid],w=shedWhy(me,al);if(w){log(me,w);return false}const pl=shedPlan(me,al);me.gold-=pl.cost;me.mv={x:pl.x,y:pl.y,at:G.now+pl.t};me.away=G.now+pl.t;me.shedAt=G.now;log(me,'شددت جنب '+al.name+': يوصل مخيمك بعد '+T(pl.t)+' بتكلفة '+N(pl.cost)+' ذهب')}
function pR(){const r=G.players.map(p=>({p,s:score(p)})).sort((a,b)=>b.s-a.s);return'<div class="card sc"><table><tr><th>#</th><th>اللاعب</th><th>إبل</th><th>نقاط</th></tr>'+r.map((x,i)=>'<tr'+(x.p.uid===G.uid?' style="font-weight:800"':'')+'><td>'+N(i+1)+'</td><td>'+x.p.name+(alOf(x.p)?' '+IC('flag')+'':'')+'</td><td>'+N(x.p.camels.length)+'</td><td>'+N(x.s)+'</td></tr>').join('')+'</table><div class="mut">عندك '+N(Math.round(G.me.sheep))+' من الغنم و'+N(sum(G.me.sol))+' جندي. أرقام الجيش والغنم ما يشوفها غيرك.</div>'+(G.players.length<2?'<div class="mut">أنت أول لاعب. شارك الرابط مع أصحابك.</div>':'')+'</div>'}
function pAd(){const sc=G.season.scale,all=[G.me,...G.others];const act24=all.filter(p=>Date.now()-p.seen<864e5).length;
 let h='<div class="card"><h3><span>الأداري</span><span class="mut">الموسم '+N(G.season.num)+'</span></h3><div class="mut">لاعبين '+N(all.length)+' · نشطين آخر ٢٤ ساعة '+N(act24)+' · اليوم '+N(Math.min(30,Math.floor(G.now/24)+1))+' من ٣٠</div></div>'+
 '<div class="card"><h3><span>سرعة الوقت</span></h3><div class="row">'+[1,10,60,360].map(s=>'<button data-act="ad_scale" data-v="'+s+'" aria-pressed="'+(sc===s)+'">×'+N(s)+'</button>').join('')+'</div><div class="mut">للتجربة فقط. ×١ هو الوقت الحقيقي، وبه يسير الموسم ٣٠ يوماً.</div></div>'+
 '<div class="card"><h3><span>موسم جديد</span></h3><div class="mut">يبدأ الكل من جديد بمخيم جديد، وتنتهي الحماية الحالية.</div><div class="row"><button data-act="ad_new" class="'+(ui.newc?'pri':'')+'">'+(ui.newc?'تأكيد: ابدأ موسم جديد':'ابدأ موسم جديد')+'</button>'+(ui.newc?'<button data-act="ad_newx">إلغاء</button>':'')+'</div></div>'+
 '<div class="card"><h3><span>إعلان للكل</span></h3><div class="row"><input type="text" id="ann" data-k="ann" value="'+(ui.ann||'').replace(/"/g,'&quot;')+'" placeholder="نص الإعلان" style="flex:1;min-width:0"><button data-act="ad_ann" class="pri">انشر</button></div><div class="mut">الحالي: '+(G.season.announce||'لا يوجد')+'</div>'+(G.season.announce?'<button data-act="ad_annx">'+IC('trash')+' احذف الإعلان</button>':'')+'</div>'+
 pSus()+
 rnmCard(all)+npCard()+'<div class="card sc"><h3><span>اللاعبين</span></h3><table>'+all.map(p=>'<tr><td><b>'+p.name+'</b>'+(blocked(p)?' '+IC('stop')+'':'')+(p.season!==G.season.num?' (موسم قديم)':'')+'<br><span class="mut">'+ago(p.seen)+' · إبل '+N(p.camels.length)+'</span></td><td>'+(p.uid===G.uid?'<div class="row"><button data-act="ad_gold" data-v="'+p.uid+'">+١٠٠٠ ذهب</button><button data-act="ad_camel" data-v="'+p.uid+'">+٥ إبل</button><input type="number" min="1" inputmode="numeric" data-k="adsh'+p.uid+'" value="'+(ui['adsh'+p.uid]||'')+'" placeholder="كم" aria-label="عدد الخرفان" style="width:4.2em"><button data-act="ad_sheep" data-v="'+p.uid+'">+خرفان</button><button data-act="ad_shd" data-v="'+p.uid+'"'+(p.shd?' class="pri" disabled':'')+'>'+(p.shd?'عنده علم الشداد':'علم الشداد')+'</button><button data-act="ad_up" data-v="'+p.uid+'" class="'+(ui.adup===p.uid?'pri':'')+'">ترقية</button></div>'+adUpCard(p):'<div class="row"><button data-act="ad_prot" data-v="'+p.uid+'">حماية +٢٤س</button><button data-act="ad_gold" data-v="'+p.uid+'">+١٠٠٠ ذهب</button><button data-act="ad_camel" data-v="'+p.uid+'">+٥ إبل</button><input type="number" min="1" inputmode="numeric" data-k="adsh'+p.uid+'" value="'+(ui['adsh'+p.uid]||'')+'" placeholder="كم" aria-label="عدد الخرفان" style="width:4.2em"><button data-act="ad_sheep" data-v="'+p.uid+'">+خرفان</button><button data-act="ad_shd" data-v="'+p.uid+'"'+(p.shd?' class="pri" disabled':'')+'>'+(p.shd?'عنده علم الشداد':'علم الشداد')+'</button><button data-act="ad_up" data-v="'+p.uid+'" class="'+(ui.adup===p.uid?'pri':'')+'">ترقية</button><button data-act="ad_ban" data-v="'+p.uid+'">'+(blocked(p)?'فك الإيقاف':'إيقاف')+'</button><button data-act="ad_pin" data-v="'+p.uid+'" class="'+(ui.pinc===p.uid?'pri':'')+'">'+(ui.pinc===p.uid?'تأكيد الرقم الجديد':''+IC('key')+' رقم سري جديد')+'</button><button data-act="ad_del" data-v="'+p.uid+'" class="'+(ui.delc===p.uid?'pri':'')+'">'+(ui.delc===p.uid?'تأكيد الحذف':'حذف')+'</button></div>'+adUpCard(p))+'</td></tr>').join('')+'</table><div class="mut">«حذف» يمسح مخيم اللاعب ويبدأ بمخيم جديد عند دخوله. واسمه يصير متاح لغيره.</div></div>';return h}
async function adminSeason(fn){await DB.txn(async tx=>{const s=await tx.get('config/season');const n=fn(s,gnow());tx.set('config/season',n)})}
async function adminPlayer(uid,fn){await wtxn([uid],[],(docs)=>{const p=docs[uid];if(!p)return false;return fn(p)},true)}
/* تأكيد أوامر الأداري: نافذة «هل تريد فعلاً؟» قبل ما يروح شي للاعب */
async function adDo(uid,fn){if(uid===G.uid)return act(p=>fn(p));return adminPlayer(uid,fn)}
const adPl=uid=>uid===G.uid?G.me:(G.byUid[uid]||G.others.find(x=>x.uid===uid));
function adInfo(msg){let o=document.getElementById('adcf');if(o)o.remove();o=document.createElement('div');o.id='adcf';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.innerHTML='<div class="adcf-b"><div class="adcf-t"></div><div class="row"><button class="pri" data-n>تمام</button></div></div>';o.querySelector('.adcf-t').textContent=msg;document.body.appendChild(o);o.querySelector('[data-n]').focus();o.addEventListener('click',e=>{if(e.target.closest('[data-n]')||e.target===o)o.remove()})}
function adConfirm(msg,run){let o=document.getElementById('adcf');if(o)o.remove();o=document.createElement('div');o.id='adcf';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');
 o.innerHTML='<div class="adcf-b"><div class="adcf-t"></div><div class="row"><button class="pri" data-y>نعم موافق</button><button data-n>إلغاء</button></div></div>';o.querySelector('.adcf-t').textContent=msg;document.body.appendChild(o);o.querySelector('[data-y]').focus();
 o.addEventListener('click',async e=>{const y=e.target.closest('[data-y]');if(y){y.disabled=true;o.remove();try{await run()}catch(err){if(err&&err.code)netFail(err,err.saveErr);else console.warn(err)}refresh();panel()}else if(e.target.closest('[data-n]')||e.target===o)o.remove()})}
const AD_NO_UP=['fpen'];
function adUpCard(p){if(ui.adup!==p.uid||!p.b)return'';const ks=Object.keys(BN).filter(k=>!AD_NO_UP.includes(k)&&p.b[k]!==undefined);if(!ui.adub||!ks.includes(ui.adub))ui.adub=ks[0];const cur=p.b[ui.adub]||0;
 const lv=[];for(let i=cur+1;i<=10;i++)lv.push(i);if(!lv.includes(+ui.adul))ui.adul=lv[0]||'';
 return'<div class="row adup"><select id="adub" aria-label="المبنى">'+ks.map(k=>'<option value="'+k+'"'+(k===ui.adub?' selected':'')+'>'+BN[k]+' (الحين '+N(p.b[k]||0)+')</option>').join('')+'</select>'+(lv.length?'<select id="adul" aria-label="المستوى">'+lv.map(i=>'<option value="'+i+'"'+(i===+ui.adul?' selected':'')+'>إلى '+N(i)+'</option>').join('')+'</select><button class="pri" data-act="ad_upgo" data-v="'+p.uid+'">ارفع</button>':'<span class="mut">أقصى مستوى</span>')+'<button data-act="ad_upx">إغلاق</button></div>'}
addEventListener('change',e=>{const t=e.target;if(t.id==='adub'){ui.adub=t.value;ui.adul='';panel()}else if(t.id==='adul')ui.adul=+t.value});
const setH=(id,h)=>{const e=document.getElementById(id);if(e&&e.dataset.h!==h){e.dataset.h=h;e.innerHTML=h}};
function hdr(){const me=G.me,d=Math.floor(G.now/24)+1,hh=Math.floor(hourNow()),rk=G.players.slice().sort((a,b)=>score(b)-score(a)).indexOf(me)+1;
 setH('clock','<span>'+IC('calendar')+' اليوم '+N(Math.min(d,30))+'</span><span>'+IC('clock')+' '+N(hh%12||12)+' '+(hh<12?'ص':'م')+'</span><span>'+IC('award')+' '+N(rk)+' من '+N(G.players.length)+'</span>');
 setH('speed','<button data-act="help" class="pri">ساعدني يا شيخ</button><button data-act="logout">خروج</button>');
 const sol=sum(me.sol),pc=penCap(me.b.pen);setH('res',[[''+IC('gold')+'','الذهب',N(me.gold),0],[''+IC('water')+'','الماء',N(me.water),me.water<cap(me)*.25],[''+IC('wheat')+'','الرودس',N(me.rodes),me.rodes<cap(me)*.25],[''+IC('camel')+'','الإبل',N(me.camels.length)+'<small>/'+N(pc)+'</small>',me.camels.length>pc],[''+IC('sheep')+'','الغنم',N(Math.floor(me.sheep+.001))+'<small>/'+N(sheepCap(me))+'</small>',me.sheep<sol/10],[''+IC('swords')+'','الجنود',N(sol),me.hung>0]].map(r=>'<div'+(r[3]?' class="low"':'')+'><span class="em">'+r[0]+'</span><b>'+r[2]+'</b>'+r[1]+'</div>').join(''));
 setH('daily',dailyCard());const a=advice(me),al=[];
 if(G.now>=SEASON)al.push('<div class="alert">انتهى الموسم. ننتظر الموسم الجديد.'+((me.qs.length||me.tq.length)?' ترقياتك وتدريباتك اللي ما اكتملت متوقفة، وما تكتمل إلا بالموسم الجاي.':'')+'</div>');
 G.att.filter(a=>a.to===me&&seenAtt(a)).forEach(a=>al.push('<div class="alert bad">هجوم قادم من '+a.from.name+' بعد '+T(Math.max(0,a.at-G.now))+'</div>'));
 (me.wreq||[]).forEach(r=>al.push('<div class="alert n">'+IC('camel')+' '+esc(r.name)+' يبي يشاركك وسمك، رد عليه من تبويب الشيخ</div>'));
 if(me.short>0)al.push('<div class="alert bad">عجز علف منذ '+T(me.short)+'. بعد ٢٤ ساعة تبدأ الإبل بالهلاك.</div>');
 al.push(...capAlerts());const mf=myFight();if(mf)al.push('<div class="alert bad">'+IC('swords')+' '+(fSide(mf.f)===1?'جيشك اشتبك مع '+mf.f.dn:mf.f.an+' يهاجم مخيمك الحين')+'! <button data-act="fgt" class="go">شوف المعركة</button></div>');
 const nr=visList().find(v=>v.from===G.uid&&v.rep&&v.state==='done'&&nNew(v));if(nr)al.push('<div class="alert n">'+IC('note')+' رد '+esc(nr.toName)+': «'+esc(nr.rep)+'» <button data-act="tab" data-v="n" class="go">شوفه</button></div>');
 const td=trader();if(td)al.push('<div class="alert tr" data-act="trd">'+IC('basket')+' تاجر متجول على الخريطة، باقي '+T(td.left)+' <button data-act="trd" class="go">الحقه</button></div>');
 al.push(...mazAlerts(),...mjAlerts());if(G.season.announce)al.push('<div class="alert">'+IC('mega')+' '+G.season.announce+'</div>');
 al.push('<div class="alert n"><b>'+IC('sheikh')+' الشيخ '+a.sh.name+':</b> '+a.t+'</div>');
 G.auc.filter(a=>a.state==='open').forEach(a=>al.push('<div class="alert n">'+IC('bell')+' مزاد مفتوح: '+AK[a.kind]+' · باقي '+T(Math.max(0,a.end-G.now))+'</div>'));
 if(prot(me))al.push('<div class="alert n">'+IC('shield')+' محمي '+T(me.protEnd-G.now)+'. لو هاجمت أحداً تنتهي فوراً.</div>');
 setH('alerts',(ui.al?al:al.slice(0,1)).join('')+(al.length>1?'<button data-act="al" aria-label="كل التنبيهات">'+(ui.al?'▲':'+'+N(al.length-1))+'</button>':''));chipsUI();
 const nu=unread();setH('tabs',TABS.concat(isAdmin()?[['ad',''+IC('gear')+'','الأداري']]:[]).map(t=>'<button data-act="tab" data-v="'+t[0]+'" aria-pressed="'+(sheet==='tab'&&tab===t[0])+'"><span>'+t[1]+(t[0]==='n'&&nu?'<i class="dot">'+N(nu)+'</i>':'')+'</span>'+t[2]+'</button>').join(''))}
function refresh(){if(!G.me)return;hdr();panel()}
document.addEventListener('change',e=>{const k=e.target.dataset&&e.target.dataset.k;if(!k||!G.me)return;const v=e.target.type==='checkbox'?e.target.checked:e.target.value;if(['ann','rn','note','rep','mjt'].includes(k)||String(k).startsWith('adsh')){ui[k]=v;return}if(k==='ae'){act(p=>{p.autoEnter=v});return}ui[k]=e.target.type==='checkbox'?(v?1:0):v;panel()});
document.addEventListener('input',e=>{const k=e.target.dataset&&e.target.dataset.k;if(['ann','rn','note','rep','mjt'].includes(k)||String(k).startsWith('adsh'))ui[k]=e.target.value});
document.addEventListener('click',async e=>{const b=e.target.closest('button[data-act]');if(!b||!G.me)return;const ae=document.activeElement;if(ae&&ae!==b&&(ae.tagName==='INPUT'||ae.tagName==='SELECT'))ae.blur();const a=b.dataset.act,v=b.dataset.v,me=G.me,find=n=>G.players.find(p=>p.name===n);
 try{
 if(a==='tab'){if(sheet==='tab'&&tab===v)closeSheet();else{openTab(v);if(v==='k')flyMarket()}}else if(a==='close')closeSheet();else if(a==='pct')selPct=+v;else if(a==='as'){const s=armyOf(G.me),h=G.me.sol[v]||0,dd=b.dataset.d;s[v]=dd==='all'?(s[v]===h?0:h):Math.max(0,Math.min(h,s[v]+(+dd)));selArmy=s}else if(a==='trn'){const el=document.querySelector('[data-tn="'+v+'"]'),n=Math.floor(+(el&&el.value)||0);if(n>0)await act(p=>train(p,v,n))}else if(a==='who'){ui.who=v;if(v==='shuwair'&&!SW_PURP.includes(ui.purp))ui.purp='news'}
 else if(a==='al')ui.al=!ui.al;
 else if(a==='daily_claim')await act(p=>claimDaily(p));
 else if(a==='daily_guest')await act(p=>guestDaily(p));
 else if(a==='daily_close')ui.dailyClosed=dayIdx();
 else if(a==='daily_open')ui.dailyClosed=-1;
 else if(a==='bs')await act(p=>buySheep(p,+v));
 else if(a==='bfd'){const i=document.querySelector('[data-fd="'+v+'"]'),n=Math.floor(+toEn(i&&i.value)||0);(ui.fd=ui.fd||{})[v]='';await act(p=>buyFeed(p,v,n))}
 else if(a==='bt')await act(buyThalul);
 else if(a==='oput'){const i=document.getElementById('opr');if(i)i.blur();offErr=await offerCamel(+ui.osel,i?+i.value:0);if(!offErr)ui.osel=ui.opr=''}
 else if(a==='ocan')await cancelOffer(v);
 else if(a==='obuy')offErr=await buyOffer(v);
 else if(a==='tbuy')offErr=await buyTrader(v);
 else if(a==='trd')flyTrader();
 else if(a==='fgt'){const m=myFight();if(m)flyFight(m.f,m.p.uid)}
 else if(a==='osell'){ui.osel=v;ui.opr='';openTab('k');flyMarket()}
 else if(a==='shed'){ui.gconf=v}else if(a==='shedno'){ui.gconf=''}else if(a==='shedok'){ui.gconf='';await act(p=>doShed(v))}
 else if(a==='ren'){ui.ren=+v;const k=me.camels.find(c=>c.id===+v);ui.rn=k?k.name:''}
 else if(a==='renx')ui.ren=0;
 else if(a==='rens'){const id=ui.ren,nm=cleanName(ui.rn);ui.ren=0;if(nm)await act(p=>{const k=p.camels.find(c=>c.id===id);if(!k)return false;k.name=nm})}
 else if(a==='help')showHelp();
 else if(a==='logout'){await DB.signOut();location.reload();return}
 else if(a==='up')await act(p=>upgrade(p,v));
 else if(a==='tr')await act(p=>train(p,v,+b.dataset.n));
 else if(a==='rel')await act(p=>{p.released=!p.released});
 else if(a==='sc'){const el=b.parentNode&&b.parentNode.querySelector('[data-scn]'),n=Math.floor(+(el&&el.value)||0);if(n>0)await sendScout(find(v),n)}
 else if(a==='go')await doSend(find(v));
 else if(a==='fpt')await act(p=>{const k=p.camels.find(c=>c.id===+v);if(!k)return false;if(k.fp)k.fp=false;else if(vip(k)&&p.camels.filter(c=>c.fp).length<fpCap(p))k.fp=true;else return false});
 else if(a==='hold')await act(p=>{const k=p.camels.find(c=>c.id===+v);if(!k)return false;if(isAuto(p,k)){k.hold=true;k.auto=false}else{k.hold=false;k.auto=true}});else if(a==='herd')await act(p=>{p.herdAuto=!p.herdAuto;for(const k of p.camels){k.hold=false;k.auto=false}});
 else if(a==='ent')await act(p=>{const k=p.camels.find(c=>c.id===+v);if(!k)return false;k.ent=!k.ent});
 else if(a==='ms')await act(p=>{const r=manualStrike(+ui.fsel,ui.msel);if(r)log(p,r)});
 else if(a==='by')await act(()=>buyC(+v));
 else if(a==='sl'){const id=+ui.ssel;ui.ssel='';await act(()=>sellC(id))}
 else if(a==='la')await leaveAl();
 else if(a==='bid')await bidAuction(v);
 else if(a==='maznow'){await resolveDue();refresh()}
 else if(a==='vs'){const tg=G.players.find(p=>p.name===ui.tgt),terms=['peace','aid','trade'].filter(t=>ui['t'+t[0]]),t3=G.players.find(p=>p.name===ui.t3);if(tg&&ui.purp==='gift'&&me.sheep>=3&&!(me.away>G.now)&&giveOver(me,tg,0,3)){askOver(tg,'٣ خرفان');return}const r=await startVisit(tg&&tg.uid,ui.purp,{terms,stud:ui.stud,fem:ui.fem,target:t3&&t3.uid,who:ui.who,esc:escPick(G.me)});if(!r)ui.esc={};if(r){log(G.me,r);await save()}else{ui.note='';const id=(ui.who==='shuwair'?G.me.strip:G.me.trip)&&((ui.who==='shuwair'?G.me.strip:G.me.trip).id);flyRoute(G.uid,tg.uid);if(id){selP={uid:G.uid,trip:1,who:ui.who};sheet='obj';showSheet()}}}
 else if(a==='hd'){const s=+b.dataset.s,cm=b.dataset.c?+ui.hcam:0;ui.hcam='';const rep=cleanNote(ui.rep);const gv=G.vis.find(x=>x.id===b.dataset.id);if(s>=0&&gv&&gv.purpose!=='gift'){const pr=gv.pre,l=giveLeft(me,gv.from),c=cm?1:0;if(c>l.c+(pr&&pr.camel?1:0)||s>l.s+(pr&&pr.sheep||0)){askOver(gv.from,cm?'متن من الإبل':sheepN(s));return}}ui.rep='';await decideVisit(b.dataset.id,s<0?{refuse:true,rep}:{sheep:s,camel:cm,rep})}
 else if(a==='vback'){await recallVisit(v)}else if(a==='attback'){adConfirm('ترجّع جيشك؟ يرجع من مكانه للمخيم، وما يصير قتال.',async()=>{const e=await recallAtt(v);if(e)capErr=e;closeSheet();refresh()})}
 else if(a==='vopen')openVisit(v);
 else if(a==='gc'){ui.gc=v;capErr='';setTimeout(()=>{const s=document.querySelector('#sheet .in');if(s)s.scrollTop=1e5},60)}else if(a==='gcx')ui.gc='';else if(a==='ran')ui.ran=+v;
 else if(a==='grab'){capErr=await grab(v,b.dataset.k2,b.dataset.w);if(!capErr){ui.gc='';openPt(G.uid)}}else if(a==='res'){capErr=await sendRescue(v,ui.rn2||riders(G.me))}else if(a==='sbt'){const e=sbToggle(+v);if(e)log(G.me,e)}else if(a==='sbwho'){ui.sbw=v}else if(a==='sbopen'){closeSheet();selP={trip:1,sbh:b.dataset.u};sheet='obj';showSheet()}else if(a==='sbgo'){sbErr=await sbSend(b.dataset.u,+ui.sbs||((sbStuds(G.byUid[b.dataset.u])[0])||{}).id,+ui.sbf,ui.sbw);if(!sbErr)flyRoute(G.uid,b.dataset.u)}else if(a==='sbpull'){sbErr=await sbPull(b.dataset.u,v)}else if(a==='sbmv'){sbErr=await sbMove(b.dataset.u,v,+b.dataset.s)}else if(a==='sbgrab'){sbErr=await sbGrab(b.dataset.u,v,+ui.gn||riders(G.me));if(!sbErr)openPt(G.uid)}else if(a==='rf'){capErr=await sendRf(ui.rn2||riders(G.me))}else if(a==='lead')selLead=!selLead;
 else if(a==='ptv')openPt(v||G.uid);
 else if(a==='pay')capErr=await payRansom(+v,b.dataset.w);
 else if(a==='letgo')await letGo(b.dataset.u,b.dataset.w);
 else if(a==='setr')await setRans(+v,b.dataset.u,b.dataset.w);
 else if(a==='capv')openCap(v,b.dataset.w);
 else if(a==='mjopen')openMJ();
 else if(a==='mjln')openLine();
 else if(a==='mjs')ui.mjs=+v;
 else if(a==='mjgo'){mjErr=await mjGo();if(!mjErr)flyRoute(G.uid,'MJ')}
 else if(a==='mjback')await mjBack();
 else if(a==='mjm'){mjErr='';ui.mjk='';selP={uid:v,trip:1};if(v===G.uid)selP={trip:1,mj:1}}
 else if(a==='mjsay'){mjErr=await mjSay()}
 else if(a==='mjgive')mjErr=await mjGive(v,+b.dataset.n,+b.dataset.c||0);
 else if(a==='mjtell'){mjErr=await mjTell(v,ui.mjk);ui.mjk=''}
 else if(a==='mjask')mjErr=await mjAsk(v,ui.purp,{terms:['peace','aid','trade'].filter(t=>ui['t'+t[0]]),stud:ui.stud,fem:ui.fem});
 else if(a==='capatt'){const h=home(v),q=G.byUid[v];closeSheet();selP={uid:v};ui.tgt=q?q.name:'';sheet='obj';showSheet();if(h)flyTo(h.x,h.y,cam.z)}
 else if(a==='ad_scale'&&isAdmin())await adminSeason((s,g)=>({...s,g0:g,t0:Date.now(),scale:+v}));
 else if(a==='ad_new'&&isAdmin()){if(!ui.newc)ui.newc=1;else{ui.newc=0;await adminSeason(s=>({...s,num:s.num+1,t0:Date.now(),g0:0,scale:1,announce:'',st:1}))}}
 else if(a==='ad_newx')ui.newc=0;
 else if(a==='ad_ann'&&isAdmin()){const x=(ui.ann||'').trim();if(x){await adminSeason(s=>({...s,announce:x}));ui.ann=''}}
 else if(a==='ad_annx'&&isAdmin()){await adminSeason(s=>({...s,announce:''}));ui.ann=''}
 else if(a==='ad_prot'&&isAdmin()){const pl=adPl(v);if(pl)adConfirm('هل تريد فعلاً تمدّد حماية «'+pl.name+'» ٢٤ ساعة؟',()=>adDo(v,p=>{p.protEnd=Math.max(p.protEnd,G.now)+24;log(p,'مُدّدت حمايتك ٢٤ ساعة')}))}
 else if(a==='ad_gold'&&isAdmin()){const pl=adPl(v);if(pl)adConfirm('هل تريد فعلاً تعطي «'+pl.name+'» ١٠٠٠ ذهب؟',()=>adDo(v,p=>{p.gold+=1000;log(p,'وصلتك مكافأة ١٠٠٠ ذهب')}))}
 else if(a==='ad_shd'&&isAdmin()){const pl=adPl(v);if(!pl)return;if(pl.shd){adInfo('علم راعي الشداد أصلاً عند «'+pl.name+'».');return}const cur=shdHolder();adConfirm('هل تريد فعلاً تعطي «'+pl.name+'» علم راعي الشداد؟'+(cur?' بينشال من «'+cur.name+'».':''),()=>giveShd(v))}
 else if(a==='ad_sheep'&&isAdmin()){const pl=adPl(v),n=Math.floor(+ui['adsh'+v]||0);if(!pl)return;if(!(n>0)){adInfo('اكتب عدد الخرفان في الخانة جنب الزر.');return}adConfirm('هل تريد فعلاً تعطي «'+pl.name+'» '+sheepN(n)+'؟',async()=>{let got=-1;await adDo(v,p=>{const k=Math.min(n,Math.max(0,Math.floor(sheepCap(p)-(p.sheep||0)+1e-6)));got=k;if(!k)return false;p.sheep=(p.sheep||0)+k;log(p,'وصلتك مكافأة '+sheepN(k))});if(got===0)adInfo('شبك غنم «'+pl.name+'» مليان، فما وصله شي.');else if(got>0&&got<n)adInfo('وصل «'+pl.name+'» '+sheepN(got)+' بس، لأن شبك الغنم امتلى.')})}
 else if(a==='ad_camel'&&isAdmin()){const pl=adPl(v);if(pl)adConfirm('هل تريد فعلاً تعطي «'+pl.name+'» ٥ إبل؟',()=>adDo(v,p=>{for(let i=0;i<5;i++){const k=mkCamel(p,3);if(PAL[p.color])k.color=p.color;p.camels.push(k)}log(p,'وصلتك مكافأة ٥ إبل')}))}
 else if(a==='ad_ban'&&isAdmin()){const pl=adPl(v);if(pl)adConfirm(blocked(pl)?'هل تريد فعلاً تفك الإيقاف عن «'+pl.name+'»؟':'هل تريد فعلاً توقف «'+pl.name+'»؟',()=>adminPlayer(v,p=>{const b=blocked(p);p.banned=!b;if(b){p.stop=null;p.wr=null}}))}
 else if(a==='ad_up'&&isAdmin()){ui.adup=ui.adup===v?'':v;ui.adub='';ui.adul=''}
 else if(a==='ad_upx')ui.adup='';
 else if(a==='ad_upgo'&&isAdmin()){const pl=adPl(v),k=ui.adub,to=+ui.adul;if(pl&&pl.b&&BN[k]&&!AD_NO_UP.includes(k)&&to>=1&&to<=10){const from=pl.b[k]||0;if(to>from)adConfirm('هل تريد فعلاً ترفع «'+BN[k]+'» حق «'+pl.name+'» من '+N(from)+' إلى '+N(to)+'؟',()=>adDo(v,p=>{if(!p.b||(p.b[k]||0)>=to)return false;p.b[k]=to;p.qs=(p.qs||[]).filter(q=>q.b!==k);log(p,'الأداري رفع '+BN[k]+' للمستوى '+N(to))}).then(()=>{ui.adul=''}))}}
 else if(a==='ad_free'&&isAdmin())await adminPlayer(v,p=>{p.banned=false;p.stop=null;p.wr=null;log(p,'الأداري فك عنك الإيقاف والتنبيهات')});
 else if(a==='ad_rnm'&&isAdmin()){const u=ui.rnu,n=nameOk(ui.rnm||'');ui.rne='';if(!u||n.length<2||n.length>20){ui.rne='اختر اللاعب واكتب اسم من ٢ إلى ٢٠ حرف';ui.rnc=0}else if(!ui.rnc)ui.rnc=1;else{ui.rnc=0;b.disabled=true;try{ui.rne=await adminRename(u,n)}catch(e){console.warn(e);ui.rne=e&&e.code==='permission-denied'?'ما مشى. الصق قواعد فايربيس الجديدة أول.':'ما مشى، جرّب مرة ثانية.'}}}else if(a==='ad_rnmx'){ui.rnc=0}
 else if(a==='ad_pin'&&isAdmin()){if(ui.pinc!==v){ui.pinc=v;ui.np=null;ui.npe=''}else{ui.pinc='';b.disabled=true;try{await adminPin(v)}catch(e){console.warn(e);ui.npe=e&&e.code==='permission-denied'?'ما مشى. انشر قواعد فايربيس الجديدة أول.':e&&e.code==='auth/operation-not-allowed'?'فعّل Email/Password في فايربيس أول.':'ما مشى، جرّب مرة ثانية.'}}}
 else if(a==='npcp'){try{await navigator.clipboard.writeText(npTxt());b.textContent='انتسخت '}catch(e){b.textContent='اكتب الرقم يدوي'}return}
 else if(a==='npx')ui.np=null;
 else if(a==='uidcp'){try{await navigator.clipboard.writeText(G.uid);b.textContent='انتسخ '}catch(e){b.textContent='اضغط مطوّل على الرقم وانسخه'}}
 else if(a==='ad_del'&&isAdmin()){if(ui.delc!==v)ui.delc=v;else{ui.delc='';const dn=(G.others.find(p=>p.uid===v)||{}).name;await DB.del('players/'+v);if(dn){const k='names/'+hexName(dn),o=await DB.get(k);if(o&&o.uid===v)await DB.del(k)}}}
 }catch(err){if(err&&err.code)netFail(err,err.saveErr);else console.warn(err)}
 refresh()});
/* ================= الدخول والجلسة ================= */
const $=id=>document.getElementById(id);
function lerr(m,ok){const e=$('lerr');e.hidden=!m;e.textContent=m||'';e.classList.toggle('ok',!!ok)}
const ERR={'auth/popup-blocked':'المتصفح منع نافذة قوقل. اسمح بالنوافذ المنبثقة، أو افتح الرابط من سفاري أو كروم.','auth/operation-not-supported-in-this-environment':'هذا المتصفح ما يدعم دخول قوقل. افتح الرابط من سفاري أو كروم.','auth/unauthorized-domain':'الرابط هذا مو مضاف في فايربيس. تواصل مع الأداري.','auth/operation-not-allowed':'دخول قوقل مو مفعّل. تواصل مع الأداري.','auth/network-request-failed':'ما فيه اتصال بالإنترنت.','auth/too-many-requests':'محاولات كثيرة، انتظر شوي.'};
let pendingColor=null,regUser=null;
const lshow=k=>{$('login').hidden=false;for(const i of['lform','lreg','lwait','lblock'])$(i).hidden=i!==k};
$('ggl').onclick=async()=>{lerr('');try{await DB.google()}catch(e){if(!['auth/popup-closed-by-user','auth/cancelled-popup-request','auth/user-cancelled'].includes(e.code))lerr(ERR[e.code]||'تعذر الدخول بقوقل، جرّب مرة ثانية.')}};
/* ---- الاسم والرقم السري ---- */
let pinMode=1,pinG=0;
const toEn=s=>String(s||'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/\s/g,'');
function pinTab(k){pinMode=k;lerr('');$('lt1').className=k===1?'on':'';$('lt2').className=k===2?'on':'';const i=$('ppin');i.type=k===1?'password':'text';i.autocomplete=k===1?'current-password':'off';i.value='';$('pgo').textContent=k===1?'دخول':'التالي';$('phint').textContent=k===1?'نسيت رقمك؟ كلم الأداري يعطيك رقم جديد.':'الرقم السري من ٦ أرقام أو أكثر. ما نطلب إيميل ولا جوال، فاحفظ رقمك.'}
$('lt1').onclick=()=>pinTab(1);$('lt2').onclick=()=>pinTab(2);
{let nm='';try{nm=localStorage.getItem('bayariq_nm')||''}catch(e){}$('pname').value=nm;pinTab(nm?1:2)}
/* الأرقام اللي تنعرف من أول محاولة */
const pinWeak=x=>/^(.)\1+$/.test(x)||'01234567890123456789'.includes(x)||'98765432109876543210'.includes(x)||/^(..)\1+$/.test(x)||/^(...)\1+$/.test(x);
const pinBad=x=>!/^\d{6,20}$/.test(x)?'الرقم السري لازم يكون ٦ أرقام أو أكثر.':pinWeak(x)?'هذا الرقم سهل وينعرف بسرعة، اختر رقم ثاني.':'';
async function nameDoc(n){try{return{ok:true,d:await limit(DB.get('names/'+hexName(n)))}}catch(e){if(e&&e.code==='permission-denied')return{ok:false,d:null};throw e}}
$('pform').onsubmit=e=>e.preventDefault();
$('pgo').onclick=async e=>{e.preventDefault();const n=nameOk($('pname').value),x=toEn($('ppin').value);lerr('');if(n.length<2){lerr('اكتب اسمك، من ٢ إلى ٢٠ حرف.');return}if(pinMode===2&&pinBad(x)){lerr(pinBad(x));return}if(!x){lerr('اكتب رقمك السري.');return}$('pgo').disabled=true;
 try{const{ok,d}=await nameDoc(n);
  if(pinMode===2){if(d){lerr('الاسم مأخوذ. إذا هو لك ادخل من «عندي مخيم»، وإلا اختر اسم ثاني.');return}
   for(let i=0;;i++){try{pinG=i;await DB.pinNew(n,x,i);break}catch(er){if(er.code!=='auth/email-already-in-use'||i>=5)throw er;if(!ok)throw er}}}
  else{if(d&&!d.p){lerr('هذا المخيم دخوله بقوقل. ادخل بقوقل، أو كلم الأداري يعطيك رقم سري له.');return}pinG=d&&d.g||0;try{await DB.pinIn(n,x,pinG)}catch(er){if(['auth/invalid-credential','auth/invalid-login-credentials','auth/wrong-password','auth/user-not-found'].includes(er.code)){lerr(ok&&!d?'ما لقينا مخيم بهذا الاسم. إذا أول مرة تلعب اختر «لاعب جديد».':'الاسم أو الرقم السري غلط.');return}throw er}}
 }catch(er){lerr(er.code==='auth/operation-not-allowed'?'الدخول بالرقم السري مو مفعّل. تواصل مع الأداري.':er.code==='auth/email-already-in-use'?'الاسم مأخوذ. إذا هو لك ادخل من «عندي مخيم»، وإلا اختر اسم ثاني.':ERR[er.code]||NETMSG[er.code]||'تعذر الدخول، جرّب مرة ثانية.')}finally{$('pgo').disabled=false}};
/* الأداري يعطي رقم سري جديد لأي مخيم، حتى اللي دخوله بقوقل */
async function adminPin(u){const pl=G.byUid[u];if(!pl)return;const path='names/'+hexName(pl.name),d=await DB.get(path)||{uid:u,name:pl.name};let x;do{x=String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000)}while(pinWeak(x));let id,g=d.p?(d.g||0)+1:1;for(let i=0;;i++,g++){try{id=await DB.pinFor(pl.name,x,g);break}catch(e){if(e.code!=='auth/email-already-in-use'||i>=5)throw e}}
 await DB.set('links/'+id,{uid:u,name:pl.name});await DB.set(path,{...d,p:1,g});ui.np={u,n:pl.name,x}}
const npTxt=()=>'البيارق\nاسمك: '+ui.np.n+'\nرقمك السري: '+ui.np.x+'\nhttps://bayariq.github.io/bayariq/';
const npCard=()=>ui.np?'<div class="card goldc"><h3><span>'+IC('key')+' الرقم السري الجديد</span></h3><div>'+esc(ui.np.n)+': <b style="font-size:1.3em;direction:ltr;unicode-bidi:isolate">'+ui.np.x+'</b></div><div class="mut">أرسله له الحين، ما يطلع لك مرة ثانية. ورقمه القديم وقف.</div><div class="row"><button class="pri" data-act="npcp">انسخ الرسالة</button><button data-act="npx">تمام</button></div></div>':ui.npe?'<div class="card"><div class="err">'+ui.npe+'</div></div>':'';
$('bother').onclick=$('bother2').onclick=async()=>{await DB.signOut();location.reload()};
/* الاسم ما يتكرر: كل اسم له مستند باسم صاحبه */
const nameOk=s=>cleanName(s).replace(/^[^\u0600-\u06FFa-zA-Z0-9]+/,'');
async function claimName(n){const path='names/'+hexName(n);return limit(DB.txn(async tx=>{const r=await tx.get(path);if(r&&r.uid!==G.uid)return false;if(!r)tx.set(path,regUser&&regUser.pin?{uid:G.uid,name:n,p:1,g:pinG}:{uid:G.uid,name:n});return true}))}
async function register(name,color){const n=nameOk(name);if(n.length<2){lerr('الاسم من ٢ إلى ٢٠ حرف.');return false}if(!color){lerr('اختر لون إبلك أولاً.');return false}if(!regUser)return false;lerr('');$('breg').disabled=true;
 try{if(!await claimName(n)){if(regUser.pin&&regUser.uid===regUser.auth){await DB.dropMe().catch(()=>{});await DB.signOut();regUser=null;started=false;lshow('lform');pinTab(2)}lerr('الاسم مأخوذ، اختر اسماً ثاني.');return false}const me=await freshCamp(n,color);lshow('lwait');await openCamp(regUser,me);return true}catch(e){console.warn(e);lshow('lreg');lerr('ما انحفظ. '+(NETMSG[e&&e.code]||'جرّب مرة ثانية.'));return false}finally{$('breg').disabled=false}}
$('breg').onclick=()=>register($('lname').value,pendingColor);
function showBlocked(){const p=G.me;$('sheikh').hidden=true;shMode='';closeSheet();lshow('lblock');$('lblockt').textContent='حسابك موقوف'+(p&&p.stop?' بسبب '+p.stop.why:'')+'. تواصل مع الأداري.'}
const SW=(box,cb)=>{box.innerHTML=COLORS.map(c=>'<button type="button" data-c="'+c+'" style="background:'+FLAGC[c]+';color:'+(['وضح','شقح','صفر'].includes(c)?'#2a1c10':'#fff')+'">'+c+'</button>').join('');box.onclick=e=>{const b=e.target.closest('button[data-c]');if(!b)return;box.querySelectorAll('button').forEach(x=>x.style.outline='');b.style.outline='3px solid var(--acc)';cb(b.dataset.c)}};
SW($('lcol'),c=>{pendingColor=c});
function askColor(){$('cpick').hidden=false;SW($('ccol'),async c=>{$('cpick').hidden=true;await act(p=>{p.color=c;p.chosen=true;p.camels.forEach(k=>{k.color=c})});if(!G.me.tourDone)startTour()})}
/* ---- الشيخ: صورة، جولة بعلامات، قائمة مساعدة ---- */
function drawSheikh(){const c=$('shimg').getContext('2d');c.imageSmoothingEnabled=false;
 const R=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)},W='#f4efe4',SH='#cfc6b0',SK='#c98f5f',BD='#2a1c10',BR='#5b3a1e',GD='#c9a24a';
 R(7,2,10,3,W);R(6,4,12,9,W);R(6,4,1,9,SH);R(17,4,1,9,SH);R(7,4,10,1,'#1a1208');R(7,5,10,1,'#1a1208');R(9,6,6,5,SK);R(9,10,6,3,BD);R(10,8,1,1,'#1a1208');R(13,8,1,1,'#1a1208');R(11,11,2,1,SK);
 R(7,13,10,22,W);R(15,13,2,22,SH);R(5,14,3,20,BR);R(16,14,3,20,BR);R(5,14,1,20,GD);R(18,14,1,20,GD);R(11,14,2,3,SH);
 R(20,10,3,2,GD);R(21,12,1,26,'#6b4a2a');R(19,22,3,3,SK);R(8,35,4,2,'#3a2414');R(13,35,4,2,'#3a2414')}
drawSheikh();
const tgBtn=v=>'#tabs button[data-v="'+v+'"]';
const setV=v=>{view=v;selB=null;selC=0;selT=null;selP=null;closeSheet();flyCamp(v)},openB=b=>{setV('camp');selB=b;sheet='obj';showSheet()},openT=t=>{setV('army');selT=t;sheet='obj';showSheet()};
const TOURSTEPS=[
 {t:'حيّاك الله يا {name}. أنا الشيخ {shn}. خلني أوريك البداية بسرعة.',pre:()=>setV('camp')},
 {t:'اللعبة كلها خريطة وحدة. قرّب وبعّد بإصبعينك، وحرّكها بإصبع. وزر '+IC('tent')+' يرجّعك لمخيمك.',tg:'#zoomb',pre:()=>setV('camp')},
 {t:'أنا شيخ مخيمك. أخذت نوعي من أكثر جنودك قوة، وإذا بدّلت جيشك يتبدّل نوعي. الحين أنا شيخ {type}.',tg:tgBtn('s'),pre:()=>setV('camp')},
 {t:'وانتبه: لو فشل هجومك، ممكن أموت بالمعركة. إذا متّ يتولى شيخ غيري مكاني ويكمل معك، وخبرتك ما تروح.'},
 {t:'هذي موارد مخيمك: الذهب والماء والرودس وعدد الإبل. عندك ٣٠ من الإبل و٢٠ من الغنم، وهي تاكل ماء ورودس، لا تخلّيها تجوع.',tg:'#res',pre:()=>setV('camp')},
 {t:'المرعى يجيب الماء والرودس. اضغط على «المرعى» في الصورة، وبعدها زر «رقّه» يرفعه.',tg:'#chips button[data-v="past"]',pre:()=>setV('camp')},
 {t:'هذا زر «رقّه». يصرف ذهب وتكمل الترقية وانت برا اللعبة. وتقدر ترقّي أكثر من مبنى مع بعض.',tg:'#bcard button[data-act="up"]',pre:()=>openB('past')},
 {t:'هنا قطيعك. الإبل تتكاثر بالضراب لحالها. المميزة غالية، اعتنِ فيها.',tg:'#chips button[data-v="pen"]',pre:()=>setV('camp')},
 {t:'وهذا مخيم الجنود جنب مخيمك. اضغط على أي نوع تدرّبه.',tg:'#chips button[data-v="mush"]',pre:()=>setV('army')},
 {t:'اضغط زر «درّب». الجنود بالذهب ويأخذون وقت. الدفاع بيحميك والهجوم ينهب.',tg:'#bcard button[data-act="tr"]',pre:()=>openT('mush')},
 {t:'تبي تهاجم؟ بعّد الخريطة واضغط على مخيم خصمك، أو من زر «الهجوم». حمايتك ٣ أيام وما أحد يهجم عليك، لو هاجمت تنتهي. جهّز جيشك قبلها.',tg:tgBtn('t'),pre:()=>setV('camp')},
 {t:'وإن احتجت شي، اضغط «ساعدني يا شيخ». أنا معك.',tg:'button[data-act="help"]',pre:()=>setV('camp')}];
const HELPT=[['start','كيف أبدأ؟'],['build','المباني والترقية'],['army','الجنود والهجوم'],['camels','الإبل والضراب'],['visit','الزيارة والتحالف'],['market','السوق والمزاد'],['maz','المزاين']];
const HELPS={
 build:[{t:'المباني: اضغط أي مبنى في الصورة يطلع كرته، والخيمة تفتح باقي المباني.',tg:'#chips button[data-v="tent"]',pre:()=>setV('camp')},{t:'«رقّه» يصرف ذهب ويأخذ وقت. وتقدر ترقّي أكثر من مبنى مع بعض ما دام عندك ذهب.',tg:'#bcard button[data-act="up"]',pre:()=>openB('tent')}],
 army:[{t:'قرّب على مخيم الجنود واضغط النوع اللي تبي تدرّبه بالذهب. الفرسان لهم حد حسب الخيام، والهجّانة يحتاجون متن من الإبل لكل واحد.',tg:'#chips button[data-v="mush"]',pre:()=>setV('army')},{t:'«درّب» يصرف ذهب ويأخذ وقت.',tg:'#bcard button[data-act="tr"]',pre:()=>openT('mush')},{t:'الهجوم: اختر نسبة جيشك واضغط «هاجم». اكشف دفاعه بالطلائع قبل. المحمي ما ينهجم عليه.',tg:'#panel .card',pre:()=>{setV('camp');openTab('t')}}],
 camels:[{t:'الإبل: هذا قطيعك. تتكاثر بالضراب لحالها، والحمل ٤٨ ساعة.',tg:'#panel .card',pre:()=>{setV('camp');openTab('c')}},{t:'«شبك الفرديات» يحمي الفردية والفحل المنتج، «يدوي» يستثنيها من الضراب التلقائي، «مزاين» تدخلها المزاين.',tg:'#panel table'}],
 visit:[{t:'«سير على فلان» تزور لاعب: تحالف، هدنة، ضراب فحل منتج، أخبار، أو عطا. والتحالف حتى ٣ لاعبين.',tg:'#panel .card',pre:()=>{setV('camp');openTab('s')}}],
 market:[{t:'السوق: تشتري إبل بالذهب أو تبيع بيع سريع. وكل ٣ أيام مزاد فرديات مميزة، زايد قبل لا يخلص.',tg:'#panel .card',pre:()=>{setV('camp');openTab('k')}}],
 maz:[{t:'المزاين: كل ٥ أيام، ٨ أشواط وشوط البندق. الأول ١٠٠ ذهب كل يوم لين المزاين الجاية، والثاني ٣٠، والثلاثة الأوائل لهم وشاح. وهنا تشوف الأشواط ومين يدخل من إبلك.',tg:'#panel .card',pre:()=>{setV('camp');openTab('m')}}]};
let shMode='',stepsList=[],stepI=0,stepEnd=null,spotSel=null,spotOn=false;
const fillT=t=>t.replace('{name}',G.me.name).replace('{shn}',G.me.shn).replace('{type}',sheikhOf(G.me).type);
function shSay(t){$('sheikh').classList.remove('up');$('shn').textContent='الشيخ '+G.me.shn;const m=$('shm');m.textContent='';String(t).split(/\u0001(\w+)\u0001/).forEach((x,i)=>{if(i%2){const sp=document.createElement('span');sp.innerHTML=IC(x);m.appendChild(sp)}else if(x)m.appendChild(document.createTextNode(x))});$('sheikh').hidden=false} // \u0001اسم\u0001 = أيقونة، والباقي نص
function spotLoop(){const r=$('spot');if(!spotSel){r.hidden=true;$('spotblock').hidden=true;spotOn=false;return}$('spotblock').hidden=false;const e=document.querySelector(spotSel);
 if(e){const b=e.getBoundingClientRect();$('sheikh').classList.toggle('up',b.top+b.height/2>innerHeight*.5);r.hidden=false;r.style.left=b.left-6+'px';r.style.top=b.top-6+'px';r.style.width=b.width+12+'px';r.style.height=b.height+12+'px'}else r.hidden=true;requestAnimationFrame(spotLoop)}
function focusEl(sel){const e=document.querySelector(sel);if(!e)return;const b=e.getBoundingClientRect();const s=e.closest('#sheet .in');if(s&&(b.top<s.getBoundingClientRect().top||b.bottom>s.getBoundingClientRect().bottom))e.scrollIntoView({block:'center'})}
function showStep(){const st=stepsList[stepI];if(st.pre)st.pre();refresh();shMode='steps';shSay(fillT(st.t));$('shopts').innerHTML='';$('shnext').hidden=false;
 $('shnext').textContent=stepI===stepsList.length-1?'تمام':'التالي';$('shskip').hidden=stepI===stepsList.length-1;$('shskip').textContent='تخطّى';
 spotSel=st.tg||null;if(st.tg)setTimeout(()=>focusEl(st.tg),200);if(!spotOn){spotOn=true;spotLoop()}}
function runSteps(list,onEnd){stepsList=list;stepI=0;stepEnd=onEnd;showStep()}
function stopSpot(){spotSel=null;$('spot').hidden=true;$('spotblock').hidden=true}
function finishSteps(skipped){stopSpot();$('sheikh').hidden=true;shMode='';const f=stepEnd;stepEnd=null;if(f)f(skipped)}
function startTour(){runSteps(TOURSTEPS,()=>endTour())}
function endTour(){stopSpot();$('sheikh').hidden=true;shMode='';setV('camp');refresh();if(G.me&&!G.me.tourDone)act(p=>{p.tourDone=true})}
function showMenu(){stopSpot();shMode='menu';shSay('وش تبي أساعدك فيه يا '+G.me.name+'؟');$('shnext').hidden=true;$('shskip').hidden=false;$('shskip').textContent='إغلاق';
 $('shopts').innerHTML=HELPT.map(h=>'<button data-h="'+h[0]+'">'+h[1]+'</button>').join('')}
const showHelp=showMenu;
$('shopts').onclick=e=>{const b=e.target.closest('button[data-h]');if(!b)return;const k=b.dataset.h;if(k==='over_no'||k==='over_yes'){$('sheikh').hidden=true;shMode='';const f=askYes;askYes=null;if(k==='over_yes'&&f)f().catch(e=>netFail(e));return}if(k==='ardah'){$('shnext').click();hrmStartArd();return}if(k==='fight'){const f=G.me.reps&&G.me.reps[0]&&G.me.reps[0].f;$('shnext').click();if(f){selP={trip:1,ft:f};sheet='obj';showSheet()}return}$('shopts').innerHTML='';if(k==='start')runSteps(TOURSTEPS,()=>{endTour()});else if(k==='guide'){$('sheikh').hidden=true;shMode='';openTab('gd');refresh()}else runSteps(HELPS[k],sk=>{if(!sk)showMenu()})};
/* الشيخ يعلّم فالح وش صار بالهجوم أول ما يرجع الجيش */
const camelsN=n=>n===1?'متن من الإبل':n===2?'متنين من الإبل':N(n)+(n<11?' متون':' متن')+' من الإبل';
function repText(r){const me=G.me.name,lost=r.sent-r.back,L=[];
 if(r.w){L.push('أبشر يا '+me+'، كسرت القوم! \u0001muscle\u0001');L.push(r.c||r.g?'رجع جيشك من '+r.nm+' ومعه '+[r.c?camelsN(r.c)+(r.sp?' (منها '+N(r.sp)+' فردية ★)':''):'',r.g?N(r.g)+' ذهب':''].filter(Boolean).join(' و')+'.':'رجع جيشك من '+r.nm+'، وما لقينا عنده شي ننهبه.')}
 else{L.push('كسروك القوم يا '+me+'. \u0001sad\u0001');L.push(r.nm+' صد هجومك ورجعنا بدون غنيمة.')}
  L.push(lost>0?'أرسلت '+N(r.sent)+' جندي، رجع '+N(r.back)+' وراح '+N(lost)+'.':'رجعوا كلهم سالمين، '+N(r.back)+' جندي.');if(r.dead)L.push('والشيخ '+r.dead+' مات بالمعركة، وأنا توليت مكانه.');if(r.ld)L.push(r.w?(r.ld.c?'الشيخ قاد الغزو وانحسب له الانتصار، وصارت نسبته '+sgnP(r.ld.b)+'.':'الشيخ قاد الغزو، بس الانتصار ما انحسب له: دفاعهم أقل من ٧٠٪ من هجومك. نسبته '+sgnP(r.ld.b)+'.'):(r.ld.cap?'والشيخ انأسر عند '+r.nm+'، ':'والشيخ فلت ورجع، ')+'ونقصت نسبته إلى '+sgnP(r.ld.b)+'.');if(!r.w)L.push('اكشف دفاعه بالطلائع قبل ما ترجع له.');return L.join('\n')}
function checkReps(){const me=G.me;if(!me||shMode||!$('sheikh').hidden||!me.reps||!me.reps.length||!me.tourDone)return;const r=me.reps[0];closeSheet();shMode='rep';shSay(repText(r));$('shopts').innerHTML=(r.w?'<button data-h="ardah">🥁 إيه، نلعب عرضة</button>':'')+(r.f?'<button data-h="fight">'+IC('swords')+' أحداث المعركة</button>':'');if(r.w)$('shm').appendChild(document.createTextNode('\n\nتبي نلعب عرضة؟'));$('shnext').hidden=false;$('shnext').textContent='تمام';$('shskip').hidden=true;if(r.w)SFX.star();else fxVib([200])}
$('shnext').onclick=()=>{if(shMode==='rep0'||shMode==='maz'){$('sheikh').hidden=true;shMode='';$('shopts').innerHTML='';return}if(shMode==='rep'){$('sheikh').hidden=true;shMode='';act(p=>{if(!p.reps||!p.reps.length)return false;p.reps.shift()}).then(checkReps);return}if(shMode==='away'){closeAway();return}if(shMode!=='steps')return;stepI++;if(stepI>=stepsList.length)finishSteps(false);else showStep()};
$('shskip').onclick=()=>{if(shMode==='steps')finishSteps(true);else{stopSpot();$('sheikh').hidden=true;shMode=''}};
let started=false,subs=[],tickN=0;
async function startSession(user){if(started)return;started=true;lerr('');if(!user.google&&!user.pin){await DB.signOut();started=false;lshow('lform');return}user={...user,auth:user.uid};if(user.pin){const l=await DB.get('links/'+user.uid).catch(e=>{if(e&&e.code==='permission-denied')return null;throw e});if(l&&l.uid)user.uid=l.uid}G.uid=user.uid;lshow('lwait');
 let s=await DB.get('config/season');if(!s){await DB.txn(async tx=>{if(!await tx.get('config/season'))tx.set('config/season',{num:1,t0:Date.now(),g0:0,scale:1,announce:'',st:1})});s=await DB.get('config/season')}
 G.season=s;G.now=gnow();
 let me=await DB.get('players/'+user.uid);if(!me){regUser=user;const fix=user.pin?nameOk($('pname').value)||user.name:'';$('lname').value=fix;$('lname').hidden=!!fix;$('lregt').textContent=fix?'اختر لون إبلك يا '+fix+'، مرة وحدة بس.':'اختر اسمك ولون إبلك، مرة وحدة بس.';lshow('lreg');return}if(me.season!==s.num)me=await freshCamp(me.name,me.color);await openCamp(user,me)}
async function openCamp(user,me){const awB=me.ls||(me.tourDone&&me.seen?{t:me.seen}:null);
 if(markDev(me))needSave=true;if(blocked(me)){G.me=me;showBlocked();G.me=null;return}
 try{localStorage.setItem('bayariq_nm',me.name)}catch(e){}G.me=me;if(unfreeze(me))needSave=true;fixNames(G.me);advanceTo(G.me,Math.min(G.now,SEASON));rebuild();$('login').hidden=true;
 subs.push(DB.listenDoc('config/season',x=>{if(!x)return;G.season=x;G.now=gnow();OFFERS=OFFERS.filter(o=>o.season===x.num);if(G.me&&G.me.season!==x.num)resetCamp();rebuild()}));
 subs.push(DB.listen('players',null,l=>{G.others=l.filter(p=>p.uid!==G.uid);rebuild()}));
 subs.push(DB.listenDoc('players/'+user.uid,d=>{if(!d){if(!saving)resetCamp();return}if(blocked(d)){G.me=d;showBlocked();return}if(!$('lblock').hidden){location.reload();return}if(G.me&&d.ver>G.me.ver&&mine[d.sv]!==d.ver){adoptMe(d);advanceTo(G.me,Math.min(G.now,SEASON))}}));
 const ev=(coll,field,key)=>subs.push(DB.listen(coll,[field,'==',user.uid],l=>{G[key]=G[key].filter(x=>x[field]!==user.uid).concat(l);mapEvents()}));
 ev('attacks','to','attAll');ev('attacks','from','attAll');ev('visits','to','visAll');ev('visits','from','visAll');
 subs.push(DB.listen('offers',['state','==','open'],l=>{OFFERS=l.filter(o=>o.season===G.season.num)}));subs.push(DB.listen('auctions',null,l=>{G.aucAll=l;mapEvents()}));subs.push(DB.listen('alliances',null,l=>{G.alliances=l;rebuild()}));subs.push(DB.listen('maz',null,l=>{G.mazAll=l;mapEvents()}));
 if(me.tourDone)askAway(awB);else me.nwv=NEWSV;
 await save();refresh();if(!G.me.chosen)askColor();else if(!G.me.tourDone)startTour();
 setInterval(()=>{if(!G.me)return;G.now=gnow();G.over=G.now>=SEASON;advanceTo(G.me,Math.min(G.now,SEASON));mapEvents();tickN++;if(needSave?tickN%(netErr?60:5)===0:Date.now()-lastSave>=SAVE_MS)save();if(tickN%12===0)resolveDue();trWatch();mjWatch();refresh();if(!awayTick()&&!mazSay())checkReps()},1000);
 setTimeout(resolveDue,1500);
 document.addEventListener('visibilitychange',()=>{if(!G.me)return;if(document.hidden){if(needSave||Date.now()-lastSave>3e4)save();return}G.now=gnow();advanceTo(G.me,Math.min(G.now,SEASON));resolveDue();if(needSave||Date.now()-lastSave>=SAVE_MS)save()});
 addEventListener('offline',()=>netFail({code:'unavailable'},needSave));addEventListener('online',()=>{if(needSave)save();else netOk()})}
DB.onAuth(u=>{if(u)startSession(u).catch(e=>{console.warn(e);if(G.me){netFail(e,true);return}started=false;lshow('lform');lerr('ما قدرنا نفتح مخيمك. '+(NETMSG[e&&e.code]||'حدّث الصفحة وجرّب مرة ثانية.'))});else lshow('lform')});
requestAnimationFrame(frame);

/* ===== اختيار الجيش بالعدد، والتدريب برقم ===== */
const ATK=['fur','mush','haj','ram'];
function armyOf(me){const a={};for(const k of ATK){const h=me.sol[k]||0,v=selArmy&&selArmy[k]!=null?selArmy[k]:(k==='fur'||k==='mush'?h:0);a[k]=Math.max(0,Math.min(h,Math.floor(+v||0)))}return a}
const armyTot=a=>'الجيش: '+N(sum(a))+' جندي · قوة الهجوم: '+N(attPower(a));
function armyPick(me){const a=armyOf(me);return ATK.map(k=>'<div class="row"><span style="min-width:4.2em">'+SN[k]+'</span><span class="mut" style="min-width:4.5em">عندك '+N(me.sol[k]||0)+'</span><button data-act="as" data-v="'+k+'" data-d="-1" aria-label="أنقص">−</button><input type="number" inputmode="numeric" min="0" max="'+(me.sol[k]||0)+'" data-as="'+k+'" value="'+a[k]+'" style="width:4.2em;text-align:center"><button data-act="as" data-v="'+k+'" data-d="1" aria-label="زِد">+</button><button data-act="as" data-v="'+k+'" data-d="all">الكل</button></div>').join('')+'<div class="mut" id="atot">'+armyTot(a)+'</div>'+leadRow(me)}
function trainMax(p,t){let n=Math.floor(p.gold/SD[t].g);if(t==='fur')n=Math.min(n,furCap(p)-p.sol.fur-qty(p,'fur'));if(t==='haj')n=Math.min(n,p.camels.length-p.sol.haj-qty(p,'haj'));return Math.max(0,n)}
function trainRow(me,t){const mx=G.now>=SEASON?0:trainMax(me,t),v=Math.min(mx,Math.max(1,+((ui.tn||{})[t])||1));return'<div class="row"><input type="number" inputmode="numeric" min="1" max="'+mx+'" data-tn="'+t+'" value="'+(mx?v:0)+'" style="width:5em;text-align:center"><button class="pri" data-act="trn" data-v="'+t+'" '+(mx?'':'disabled')+'>درّب</button><span class="mut">تقدر تجنّد '+N(mx)+' · الواحد '+N(SD[t].m)+' دقيقة</span></div>'}
addEventListener('input',e=>{const d=e.target.dataset||{};if(!G.me)return;
 if(d.as){const s=armyOf(G.me);s[d.as]=Math.max(0,Math.min(G.me.sol[d.as]||0,Math.floor(+e.target.value||0)));selArmy=s;const t=document.getElementById('atot');if(t)t.textContent=armyTot(s)}
 else if(d.tn){(ui.tn=ui.tn||{})[d.tn]=+e.target.value||0}});

/* ===== الطلائع: رحلة كشف ===== */
function scoutBtn(me,p){const n=me.sol.tal||0,v=Math.max(1,Math.min(n,+ui.scn||n));return'<input type="number" inputmode="numeric" min="1" max="'+n+'" data-scn="1" value="'+(n?v:0)+'" style="width:4em;text-align:center"><button data-act="sc" data-v="'+p.name+'" '+(n&&G.now<SEASON?'':'disabled')+'>'+IC('target')+' أرسل طلائع</button><span class="mut">عندك '+N(n)+'</span>'}
function knownTxt(k){if(!k)return'';const L=['دفاعه '+N(k.d)+' (قبل '+T(G.now-k.t)+')'];if(k.s){L.push('ذهبه '+N(k.g));L.push(['fur','mush','haj','ram','tal'].map(x=>SN[x]+' '+N(k.s[x]||0)).join('، '));L.push(k.out&&k.out.length?'جيشه طالع: '+k.out.map(o=>'على '+o.to+' بـ'+N(o.n)+' جندي، يرجع '+(o.back>G.now?'بعد '+T(o.back-G.now):'خلاص رجع')).join('؛ '):'ما عنده جيش طالع')}return L.join(' · ')}
async function sendScout(tg,n){if(!tg||G.now>=SEASON)return;const me=G.me;let msg='';
 await wtxn([me.uid],[],(docs,ex,tx)=>{const p=docs[me.uid];n=Math.min(n,p.sol.tal||0);if(n<1){msg='ما عندك طلائع';return false}p.sol.tal-=n;const id='a'+nid(),t=dist(p,tg)/4;tx.set('attacks/'+id,{id,k:'sc',season:G.season.num,from:p.uid,to:tg.uid,fromName:p.name,toName:tg.name,army:{tal:n},dep:G.now,at:G.now+t,state:'go'});log(p,'أرسلت '+N(n)+' من الطلائع يكشفون '+tg.name+'، يوصلون بعد '+T(t))});
 if(msg){log(G.me,msg);await save()}refresh()}
const oneShot=(coll,w)=>new Promise(res=>{let u=null,done=false;u=DB.listen(coll,w,l=>{if(done)return;done=true;res(l);setTimeout(()=>{if(typeof u==='function')u()},0)})});
async function resolveScout(id){const a0=(G.sc||[]).find(x=>x.id===id);if(!a0)return;
 /* جيش المكشوف الطالع: الرايح من مجموعة الهجمات، والراجع من مستنده */
 let outs=[];try{outs=(await oneShot('attacks',['from','==',a0.to.uid])).filter(x=>x.state==='go'&&!x.k&&inSeason(x))}catch(e){}
 await wtxn([a0.from.uid,a0.to.uid],['attacks/'+id],(docs,ex,tx)=>{const a=ex['attacks/'+id];if(!a||a.state!=='go'||!inSeason(a)||gnow()<a.at)return false;a.state='done';tx.set('attacks/'+id,a);
  const A=docs[a.from],D=docs[a.to];if(!A)return;if(!D||D.season!==A.season){A.ret.push({at:G.now,army:a.army,camels:[],gold:0});return}
  const n=a.army.tal||0,d=D.sol.tal||0,dE=d*(1+.05*(D.b.stent||0));
  if(dE>=n){const k=Math.min(d,n);D.sol.tal=d-k;log(A,'طلائعك ('+N(n)+') ماتوا كلهم عند '+D.name+'، وما رجع منهم أحد');log(D,'جات طلائع '+A.name+' ('+N(n)+') تكشف مخيمك، وطلائعك صدوهم. مات من طلائعك '+N(k));return}
  const lost=Math.min(n-1,Math.floor(dE)),back=n-lost;D.sol.tal=0;if(d>0)log(D,'طلائعك ماتت، وما عرفنا مين');
  const out=outs.map(x=>({to:x.toName||(G.byUid[x.to]||{}).name||'؟',n:sum(x.army),back:x.at+(x.at-x.dep)})).concat((D.ret||[]).filter(r=>r.army&&sum(r.army)).map(r=>({to:(G.byUid[r.fr]||{}).name||'؟',n:sum(r.army),back:r.at})));
  const rep={nm:D.name,t:G.now,d:Math.round(defense(D)),g:Math.floor(D.gold),s:{...D.sol},out};
  A.ret.push({at:G.now+(a.at-a.dep),dep:G.now,fr:D.uid,army:{tal:back},camels:[],gold:0,sc:rep});
  log(A,'وصلت طلائعك مخيم '+D.name+(lost?' ومات منهم '+N(lost):'')+'، والباقين راجعين بالأخبار')})}
const _tcS=tCard;tCard=function(t){return t==='tal'?_tcS(t)+bCard('stent'):_tcS(t)};

/* ===== الشيخ يقود الغزو: نسبة تزيد ٢٪ مع كل انتصار يستاهل، وتنقص ٤٪ مع الكسرة. من −١٠٪ إلى +٢٠٪ ===== */
let selLead=false;
const sgnP=v=>((v||0)>0?'+':'')+D1((v||0)*100)+'٪';
function leadRow(me){const ok=!(me.away>G.now)&&!me.cap;if(!ok)selLead=false;return'<div class="row"><button data-act="lead" aria-pressed="'+!!selLead+'" '+(ok?'':'disabled')+'>'+IC('sheikh')+' الشيخ يقود الغزو</button><span class="mut">نسبته '+sgnP(me.shB)+(ok?'':' · الشيخ مو بالمخيم')+'</span></div>'+(selLead?'<div class="mut">إذا انتصرت ودفاعهم ٧٠٪ أو أكثر من هجومك زادت ٢٪. وإذا انكسرت نقصت ٤٪ وانأسر الشيخ. وما تقدر ترسله زيارة لين يرجع الجيش.</div>':'')}
const ESC_K=['fur','haj','mush','ram'];
const escUi=()=>ui.esc&&typeof ui.esc==='object'?ui.esc:{};
const escTxt=e=>ESC_K.filter(k=>e&&e[k]).map(k=>N(e[k])+' '+SN[k]).join('، ');
function escPick(me){const u=escUi(),o={};for(const k of ESC_K){const v=Math.max(0,Math.min(me.sol[k]||0,Math.floor(+u[k]||0)));if(v)o[k]=v}return o}
function escRow(me){const u=escUi();return'<div class="escb"><div class="row"><span>'+IC('shield')+' حماية تمشي معه</span></div><div class="escg">'+ESC_K.map(k=>{const m=me.sol[k]||0;return'<label><span>'+SN[k]+' <span class="mut">(عندك '+N(m)+')</span></span><input type="number" inputmode="numeric" min="0" max="'+m+'" data-esc="'+k+'" value="'+(u[k]?Math.min(m,Math.max(0,+u[k])):'')+'" placeholder="٠"'+(m?'':' disabled')+'></label>'}).join('')+'</div><div class="mut">قوة الحماية بالهجوم: الفارس ١٠٠، الهجّان ٢٠، الماشي ٢٠، الرامي ١٠.</div></div>'}

/* ===== الأداري يغيّر اسم لاعب: الاسم وكل مكان مربوط فيه، وإذا دخوله بالرقم السري يطلع له رقم جديد للاسم الجديد ===== */
function rnmCard(all){const ps=all.filter(p=>p.uid!==G.uid);return'<div class="card"><h3><span>'+IC('pencil')+' غيّر اسم لاعب</span></h3><div class="row"><select data-k="rnu">'+selopt(ps.map(p=>[p.uid,p.name]),ui.rnu,'اللاعب')+'</select><input type="text" data-rnm="1" value="'+String(ui.rnm||'').replace(/"/g,'&quot;')+'" placeholder="الاسم الجديد" style="flex:1;min-width:0"></div><div class="row"><button data-act="ad_rnm" class="'+(ui.rnc?'pri':'')+'">'+(ui.rnc?'تأكيد: غيّر اسم '+esc((G.byUid[ui.rnu]||{}).name||'')+' إلى '+esc(nameOk(ui.rnm||'')):'غيّر الاسم')+'</button>'+(ui.rnc?'<button data-act="ad_rnmx">إلغاء</button>':'')+'</div>'+(ui.rne?'<div class="mut"><b>'+esc(ui.rne)+'</b></div>':'')+'<div class="mut">يتغير اسمه عند كل اللاعبين (الهدنات والكشف والتحالف والأسرى). إذا دخوله بالرقم السري يطلع لك رقم جديد للاسم الجديد ترسله له. الأخبار والسجلات القديمة تبقى بالاسم القديم. وخله يسكر اللعبة ويفتحها بعد التغيير.</div></div>'}
function renRefs(p,o,n){let ch=false;for(const f of['truce','known']){const m=p[f];if(m&&m[o]!==undefined){m[n]=m[o];delete m[o];ch=true}}
 const walk=(x,d)=>{if(!x||typeof x!=='object'||d>6)return;for(const k in x){const v=x[k];if(typeof v==='string'){if(v===o&&['nm','name','rob','by'].includes(k)&&!(k==='name'&&x.sex)){x[k]=n;ch=true}}else if(v&&typeof v==='object'&&k!=='camels'&&k!=='mk'&&k!=='log')walk(v,d+1)}};
 for(const f of['raidedBy','cap','swcap','cp','pt','rs','trip','strip','shame'])walk(p[f],0);if(p.shame&&p.shame.nm===o){p.shame.nm=n;ch=true}return ch}
async function adminRename(u,n){const pl=G.byUid[u]||G.others.find(x=>x.uid===u);if(!pl)return'اللاعب مو موجود';const o=pl.name;if(o===n)return'نفس الاسم';
 if([G.me,...G.others].some(x=>x.uid!==u&&String(x.name).trim().toLowerCase()===n.trim().toLowerCase()))return'الاسم مأخوذ';
 const np='names/'+hexName(n),op='names/'+hexName(o);if(await DB.get(np))return'الاسم مأخوذ';const od=await DB.get(op);
 /* دخوله بالرقم السري: حساب دخول جديد للاسم الجديد مربوط بنفس المخيم */
 let pin='',g=0;if(od&&od.p){do{pin=String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000)}while(pinWeak(pin));let id;for(let i=0;;i++,g++){try{id=await DB.pinFor(n,pin,g);break}catch(e){if(e.code!=='auth/email-already-in-use'||i>=5)throw e}}await DB.set('links/'+id,{uid:u,name:n})}
 await DB.set(np,od&&od.p?{uid:u,name:n,p:1,g}:{uid:u,name:n});
 await adminPlayer(u,p=>{p.name=n;renRefs(p,o,n);log(p,'تغيّر اسمك من '+o+' إلى '+n)});
 for(const x of G.others.concat(G.me))if(x.uid!==u){const c=JSON.parse(JSON.stringify(x));if(renRefs(c,o,n))await adminPlayer(x.uid,p=>{if(!renRefs(p,o,n))return false})}
 for(const al of G.alliances||[])if((al.mem||[]).some(m=>m.uid===u)){await DB.set('alliances/'+al.id,{...al,mem:al.mem.map(m=>m.uid===u?{...m,name:n}:m)})}
 if(od&&od.uid===u)await DB.del(op);
 ui.rnm='';ui.rnu='';if(pin){ui.np={u,n,x:pin}}return'تم: صار اسمه '+n+(pin?'. رقمه السري الجديد تحت، أرسله له.':'. دخوله بقوقل مثل قبل.')}
addEventListener('input',e=>{const d=e.target.dataset||{};if(d.rnm)ui.rnm=e.target.value});

function feedCard(me){const row=k=>{const mx=feedMax(me,k),room=Math.max(0,Math.floor(cap(me)-me[k])),v=Math.min(mx,Math.max(1,Math.floor(+((ui.fd||{})[k])||Math.min(50,mx))));return'<div><b>'+IC(k==='water'?'water':'wheat')+' '+FEED_N[k]+'</b> <span class="mut">عندك '+N(me[k])+' من '+N(cap(me))+(room?'، يتسع '+N(room):'، المخزن ممتلئ')+'</span></div><div class="row"><input type="number" inputmode="numeric" min="1" max="'+mx+'" data-fd="'+k+'" value="'+(mx?v:0)+'" style="width:5em;text-align:center"><button class="pri" data-act="bfd" data-v="'+k+'" '+(mx?'':'disabled')+'>اشترِ</button><span class="mut">تقدر تشتري '+N(mx)+'</span></div>'};
 return'<div class="card"><h3><span>'+IC('water')+IC('wheat')+' الماء والرودس</span><span class="mut">'+N(FEED_G)+' ذهب للواحد</span></h3>'+row('water')+row('rodes')+'<div class="mut">المخزن يكبر مع المرعى والمخزن. والتاجر المتجول يبيع أرخص لما يمر.</div></div>'}
addEventListener('input',e=>{const d=e.target.dataset||{};if(d.fd)(ui.fd=ui.fd||{})[d.fd]=e.target.value});
