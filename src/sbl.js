/* ===== فحول مسبّلة: كل شيخ يسبّل لين ٣ فحول جنب مخيمه. أي لاعب يرسل ناقته مع شيخه أو شويره (ومعها حماية إذا يبي)،
   الفحل يضربها في شبكه، وإذا الشبك مليان تنتظر في شبك سرى لحالها. بعد ١٢ ساعة من الضراب ترجع لاقحة مع حمايتها، وفي الطريق ممكن تنتهب.
   الفحل المسبّل ينتهب مثل أي متن، والنياق اللي عنده ترجع لأهلها ===== */
const SB_MAX=3,SB_H=12;
PURP.sbl='ضراب فحل مسبّل';
const sbOn=(p,c)=>!!(c&&p&&c.sex==='m'&&c.sbl===p.uid);
const sbStuds=p=>(p&&p.camels||[]).filter(c=>sbOn(p,c));
const sbPens=p=>(p&&p.sbp)||[];
const sbStudOk=c=>c&&c.sex==='m';
/* جدول الشبك: كل فحل، اللي وصلن بالترتيب. اللي بدا ضرابها ما يتغير، والباقيات يتقدمن إذا فضى مكان */
function sbPlan(H){const by={};for(const e of sbPens(H).slice().sort((a,b)=>a.arr-b.arr||(a.id<b.id?-1:1)))(by[e.s]=by[e.s]||[]).push(e);for(const s in by){let prev=-1e9;for(const e of by[s]){if(e.mt!=null&&e.mt<=G.now){prev=e.rt;continue}e.mt=Math.max(e.arr,prev);e.rt=e.mt+SB_H;prev=e.rt}}}
const sbQ=(H,sid)=>sbPens(H).filter(e=>e.s===sid).sort((a,b)=>a.mt-b.mt);
const sbFree=(H,sid,arr)=>{let t=arr;for(const e of sbQ(H,sid))t=Math.max(t,e.rt);return t};
const sbMating=(H,sid)=>sbQ(H,sid).find(e=>e.mt<=G.now&&G.now<e.rt);
const sbReady=(p,f)=>f&&f.sex==='f'&&!f.preg&&G.now>=(f.cd||0)&&stage(p,f)>=3;
const sbTrip=(p,who)=>{const r=who==='shuwair'?p.strip:p.trip;return r&&r.pu==='sbl'?r:null};

/* ---- تسبيل الفحل ورجعته ---- */
function sbToggle(cid){let err='';act(p=>{const c=p.camels.find(k=>k.id===cid);if(!c)return false;if(sbOn(p,c)){c.sbl=0;log(p,'رجّعت «'+c.name+'» من الفحول المسبّلة');return}if(c.sex!=='m'||stage(p,c)<3){err='صغير على الضراب';return false}if(sbStuds(p).length>=SB_MAX){err='عندك '+N(SB_MAX)+' فحول مسبّلة، رجّع واحد أول';return false}c.sbl=p.uid;c.ent=false;log(p,'سبّلت «'+c.name+'»: أي شيخ يقدر يجيب ناقته له')});return err}

/* ---- إرسال الناقة ---- */
function sbWhy(me,H,sid,fid,who){if(!H||H===me)return'اختر فحل غيرك';const m=H.camels.find(c=>c.id===sid);if(!sbOn(H,m))return'اختر الفحل';const f=me.camels.find(c=>c.id===fid);if(!sbReady(me,f))return'اختر ناقة جاهزة للضراب';if(who==='shuwair'){if(me.b.tent<3)return'شوير ينفتح من خيمة الشيخ مستوى ٣';if(me.swAway>G.now)return'شويرك مسافر'}else if(me.away>G.now)return capOf(me)?'شيخك أسير':'شيخك مسافر';return''}
async function sbSend(hu,sid,fid,who){who=who==='shuwair'?'shuwair':'sheikh';const H=G.byUid[hu],w=sbWhy(G.me,H,sid,fid,who);if(w)return w;const E=escPick(G.me);let err='';
 await act(p=>{const w2=sbWhy(p,H,sid,fid,who);if(w2){err=w2;return false}const f=p.camels.find(c=>c.id===fid),t0=sDist(p,H),t=who==='shuwair'?swDur(p,t0):t0;deliver(p);{const old=who==='shuwair'?p.strip:p.trip;if(old&&old.esc){addSol(p,old.esc);old.esc=null}}
  p.camels=p.camels.filter(c=>c!==f);f.fp=false;f.ent=false;const tr={id:'s'+nid(),to:hu,s:p.season,dep:G.now,at:G.now+t,dur:t,back:0,cargo:'',cam:0,pu:'sbl',bl:[f],sb:{s:sid},who};const es={};for(const k of ESC_K){const v=Math.max(0,Math.min(p.sol[k]||0,Math.floor(+E[k]||0)));if(v){es[k]=v;p.sol[k]-=v}}if(sum(es))tr.esc=es;
  if(who==='shuwair'){p.swAway=G.now+2*t+WAIT_H;p.strip=tr;p.sw=p.sw||{xp:0,rej:0}}else{p.away=G.now+2*t+WAIT_H;p.trip=tr}const m=H.camels.find(c=>c.id===sid);
  log(p,(who==='shuwair'?'سار شويرك':'سار شيخك')+' بـ«'+f.name+'» إلى فحل '+H.name+' «'+(m?m.name:'')+'»'+(tr.esc?'، ومعها حماية '+N(sum(es))+' ('+escTxt(es)+')':'')+'، يوصل بعد '+T(t))});
 if(!err){ui.esc={};ui.sbf=''}return err}

/* ---- الوصول: الفحل يضربها أو تنتظر في السرى، والشيخ يرجع ---- */
async function sbArrive(pu,who){const p0=G.byUid[pu],r0=p0&&sbTrip(p0,who);if(!r0)return;await wtxn([pu,r0.to],[],docs=>{const p=docs[pu],H=docs[r0.to],tr=p&&sbTrip(p,who);if(!p||!tr||tr.id!==r0.id||tr.back||G.now<tr.at||holdOf(p,who)||cpOf(p,who))return false;
  const f=(tr.bl||[])[0];if(!f||!H){turnBack(p,tr.id,tr.at);return}const m=H.camels.find(c=>c.id===tr.sb.s);
  if(!sbOn(H,m)){turnBack(p,tr.id,tr.at);log(p,'فحل '+H.name+' ما عاد مسبّل، و«'+f.name+'» راجعة معه');return}
  tr.bl=[];const e={id:tr.id,s:m.id,sn:m.name,sq:m.q,spd:m.pd?1:0,u:p.uid,un:p.name,c:f,e:tr.esc||null,arr:tr.at};tr.esc=null;H.sbp=sbPens(H).concat(e);sbPlan(H);turnBack(p,tr.id,tr.at);
  const wt=e.mt-tr.at;log(p,'وصلت «'+f.name+'» فحل '+H.name+' «'+m.name+'»'+(wt>.01?'، والشبك مليان: تنتظر في السرى، يجي دورها بعد '+T(e.mt-G.now):'، والفحل يضربها الحين')+'. ترجع لاقحة بعد '+T(e.rt-G.now));
  log(H,'ناقة '+p.name+' «'+f.name+'» وصلت فحلك «'+m.name+'»'+(wt>.01?' وتنتظر في السرى':''))})}

/* ---- الرجعة: بعد ١٢ ساعة من الضراب، أو على طول إذا الفحل ما عاد مسبّل ---- */
function sbDue(H){return sbPens(H).some(e=>G.now>=e.rt||e.mt>G.now&&!sbOn(H,H.camels.find(c=>c.id===e.s)))}
async function sbResolve(hu){const H0=G.byUid[hu];if(!H0)return;const us=[...new Set(sbPens(H0).map(e=>e.u))];await wtxn([hu,...us],[],docs=>{const H=docs[hu];if(!H)return false;sbPlan(H);let ch=false;const keep=[];
  for(const e of sbPens(H)){const m=H.camels.find(c=>c.id===e.s),ok=sbOn(H,m),mated=e.mt<=G.now;let dep=null;if(mated&&G.now>=e.rt)dep=e.rt;else if(!mated&&!ok)dep=G.now;if(dep==null){keep.push(e);continue}ch=true;const V=docs[e.u],f=e.c;if(!V)continue;
   if(mated&&!f.preg){const q=m&&m.id===e.s?m:null;f.preg=e.mt+24;f.cd=0;f.sq=q?q.q:e.sq;f.sm=(q?q.pd:e.spd)?1:0;f.sid=0;f.sr={i:e.s,n:e.sn,o:H.name};f.pr=0;if(q)bullUse(q)}
   const t=sDist(V,H);V.sbr=(V.sbr||[]).concat({id:e.id,h:H.uid,hn:H.name,c:f,e:e.e,dep,at:dep+t,ok:mated?1:0});
   log(V,mated?'ضرب فحل '+H.name+' «'+e.sn+'» ناقتك «'+f.name+'»، وهي راجعة لاقحة'+(e.e?' مع حمايتها':'')+'، توصل بعد '+T(Math.max(0,dep+t-G.now)):'فحل '+H.name+' «'+e.sn+'» ما عاد مسبّل، و«'+f.name+'» راجعة لك بدون ضراب'+(e.e?' مع حمايتها':''));
   if(mated)log(H,'فحلك «'+e.sn+'» ضرب ناقة '+V.name+' «'+f.name+'»')}
  if(!ch)return false;H.sbp=keep;sbPlan(H)})}
/* صاحب الناقة يسحبها من السرى قبل دورها */
/* تحويل ناقة من سرى فحل لسرى فحل ثاني في نفس المخيم: تنحط آخر السرى */
async function sbMove(hu,id,sid){let err='';await wtxn([G.uid,hu],[],docs=>{const H=docs[hu],V=docs[G.uid];if(!H)return false;sbPlan(H);const e=sbPens(H).find(x=>x.id===id),m=H.camels.find(c=>c.id===sid&&sbOn(H,c));if(!e||e.u!==G.uid){err='ما لقيناها';return false}if(e.mt<=G.now){err='الفحل بدا يضربها';return false}if(!m||m.id===e.s){err='الفحل هذا مو مسبّل';return false}
  const from=e.sn;e.s=m.id;e.sn=m.name;e.sq=m.q;e.spd=m.pd?1:0;e.arr=G.now;e.mt=null;e.rt=null;sbPlan(H);log(V,'حوّلت «'+e.c.name+'» من سرى «'+from+'» لسرى «'+m.name+'» عند '+H.name);if(V!==H)log(H,V.name+' حوّل ناقته «'+e.c.name+'» من سرى «'+from+'» لسرى «'+m.name+'»')});return err}
async function sbPull(hu,id){let err='';await wtxn([G.uid,hu],[],docs=>{const H=docs[hu],V=docs[G.uid];if(!H)return false;sbPlan(H);const e=sbPens(H).find(x=>x.id===id);if(!e||e.u!==G.uid){err='ما لقيناها';return false}if(e.mt<=G.now){err='الفحل بدا يضربها';return false}
  H.sbp=sbPens(H).filter(x=>x!==e);sbPlan(H);V.sbr=(V.sbr||[]).concat({id:e.id,h:H.uid,hn:H.name,c:e.c,e:e.e,dep:G.now,at:G.now+sDist(V,H),ok:0});log(V,'سحبت «'+e.c.name+'» من سرى فحل '+H.name+'، وهي راجعة لك');log(H,V.name+' سحب ناقته «'+e.c.name+'» من سرى فحلك')});return err}

/* ---- الناقة في الطريق ---- */
function sbPos(V,cv){const a=gateA(cv.h),b=gateA(V.uid);if(!a||!b)return null;const t=cv.hd?Math.min(G.now,cv.hd.at):G.now,f=Math.max(0,Math.min(1,(t-cv.dep)/Math.max(.01,cv.at-cv.dep)));return{x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f,dir:b.x>=a.x?1:-1}}
/* توصل لمخيم صاحبها، أو تنشال إذا نهبوها */
function sbTick(p){if(!p.sbr||!p.sbr.length)return;const keep=[];for(const cv of p.sbr){if(cv.hd){if(G.now<cv.hd.at)keep.push(cv);continue}if(G.now<cv.at){keep.push(cv);continue}const f=cv.c;f.hold=true;f.auto=false;f.sbl=0;p.camels.push(f);if(cv.e)addSol(p,cv.e);log(p,'وصلت «'+f.name+'» من فحل '+cv.hn+(cv.ok?' لاقحة':'')+(cv.e?' مع حمايتها':''))}p.sbr=keep.length?keep:null}
function sbGrabWhy(me,V,cv){if(!cv||cv.hd)return'فاتت';if(V===me)return'ناقتك';if(sameDev(me,V))return'من نفس الجوال';if(me.alId&&me.alId===V.alId)return'حليفك';if((me.truce||{})[V.name]>G.now)return'بينكم هدنة';if(prot(V))return'صاحبها لاعب جديد محمي';if(me.pt&&G.now<me.pt.end)return'فرسانك طالعين';if(G.now>=cv.at)return'وصلت';const a=sbPos(V,cv);if(!a||!inView(a.x,a.y))return'بعيدة عن مدى برجك';if(riders(me)<1)return'ما عندك فرسان ولا هجّانة';return''}
async function sbGrab(u,id,nn){const V0=G.byUid[u],cv0=V0&&(V0.sbr||[]).find(c=>c.id===id),w=sbGrabWhy(G.me,V0,cv0);if(w)return w;let err='';
 await wtxn([G.uid,u],[],(docs,ex,tx)=>{const me=docs[G.uid],V=docs[u],cv=V&&(V.sbr||[]).find(c=>c.id===id);const w2=sbGrabWhy(me,V,cv);if(w2&&w2!=='بعيدة عن مدى برجك'){err=w2;return false}const a=sbPos(V,cv),h=gateA(G.uid);if(!a||!h){err='فاتت';return false}
  const ride=Math.max(RIDE_MIN,Math.hypot(a.x-h.x,a.y-h.y)/RIDE_V),te=G.now+ride,px=Math.round(a.x),py=Math.round(a.y);let n=takeRiders(me,Math.max(1,Math.floor(+nn||1)));if(!sum(n)){err='ما عندك فرسان';return false}
  if(prot(me)){me.protEnd=0;log(me,'انتهت حمايتك لأنك تعرضت لناقة '+V.name)}let efT='';
  if(cv.e&&sum(cv.e)>0){const E=cv.e,f=fight(n,E);if(!f.w){const R=fightRes(E,n,f.pb,f.pa);repTx(tx,{kd:'sbl',an:me.name,dn:V.name,A:{...n},w:0,la:R.dL,ld:R.dW,hid:weak(f),at:te});cv.e=R.W;me.pt={k:'rob',f:1,w:0,u,nm:V.name,n:R.L,dep:G.now,at:te,end:te+ride,x:px,y:py,s:0,cs:[],tx:'',res:weak(f)?'حماية ناقة '+V.name+' صدتهم، ومات منهم '+N(R.dL):'حماية ناقة '+V.name+' صدتهم، مات منهم '+N(R.dL)+' ومن الحماية '+N(R.dW)+' (فرصتك كانت '+pctT(f.P)+pwT(f,'الحماية')+')'};log(me,'طلع فرسانك لناقة '+V.name+' «'+cv.c.name+'»، وحمايتها صدتهم');log(V,'فرسان '+me.name+' لحقوا ناقتك «'+cv.c.name+'»، وحمايتها صدتهم: مات منهم '+N(R.dL)+' ومن الحماية '+N(R.dW));return}
   const R=fightRes(n,E,f.pa,f.pb);repTx(tx,{kd:'sbl',an:me.name,dn:V.name,A:{...n},D:{...E},w:1,la:R.dW,ld:R.dL,at:te,loot:'«'+cv.c.name+'»'});n=R.W;if(sum(R.L))addSol(V,R.L);cv.e=null;efT='حمايتها انكسرت: مات منها '+N(R.dL)+' ومن فرسانك '+N(R.dW)+' (فرصتك '+pctT(f.P)+pwT(f,'الحماية')+')'}
  cv.hd={by:G.uid,nm:me.name,at:te};const c={...cv.c,fp:false,ent:false,hold:false,sbl:0};me.pt={k:'rob',w:0,u,nm:V.name,n,dep:G.now,at:te,end:te+ride,x:px,y:py,s:0,cs:[c],tx:c.name,res:efT};
  log(me,'طلع '+N(sum(n))+' من فرسانك لناقة '+V.name+' «'+c.name+'» ينهبونها'+(efT?' · '+efT:''));log(V,'فرسان '+me.name+' نهبوا ناقتك «'+c.name+'» وهي راجعة من فحل '+cv.hn+(efT?' · '+efT:''))});return err}

/* ---- الرسم: الفحول وشبوكها جنب المخيم، والنياق في الطريق ---- */
const sbSpot=(p,i)=>{const h=places()[p.uid];return h&&{x:h.x-OX-150,y:h.y-OY+90+i*150}};
function drawSbl(t){const z=cam.z;if(z<.1)return;for(const p of G.players){const st=sbStuds(p);if(!st.length||fogOf(p)!==2)continue;const pens=sbPens(p);
  st.forEach((m,i)=>{const o=sbSpot(p,i);if(!o)return;const{x,y}=o,q=pens.filter(e=>e.s===m.id).sort((a,b)=>a.mt-b.mt),cur=q.find(e=>e.mt<=G.now),wait=q.filter(e=>e!==cur);
   put(camelSp(m,stage(p,m),'stand',0),x+60,y+8,1);
   const pen=(px,py,w,hh,c)=>{Ln('#8a6238',2.2,[px,py],[px+w,py]);Ln('#8a6238',2.2,[px,py+hh],[px+w,py+hh]);Ln('#8a6238',2.2,[px,py],[px,py+hh]);Ln('#8a6238',2.2,[px+w,py],[px+w,py+hh]);for(let k=0;k<=w;k+=12)Ln('#a97c48',1.6,[px+k,py-3],[px+k,py+hh+3]);if(c)put(camelSp(c,3,'stand',0),px+w/2,py+hh-4,.72)};
   pen(x-10,y-34,52,44,cur&&cur.c);wait.slice(0,8).forEach((e,j)=>pen(x-70-(j%4)*46,y-30+Math.floor(j/4)*44,40,38,e.c));
   if(wait.length>8)label('+'+N(wait.length-8),x-250,y-10,11,'rgba(42,28,16,.86)','#fff',3,'sbm'+p.uid+i,0);
   if(z<.75)label('«'+m.name+'» '+N(m.q)+'٪',x+60,y+22,11,'rgba(42,28,16,.86)','#fff',4,'sbn'+p.uid+i,0);
   TRIPS.push({sbh:p.uid,x:x+10,y:y-10,r:90})});
  const o=sbSpot(p,0);if(o)label('فحول مسبّلة'+(p.uid===G.uid?'':' · '+p.name),o.x-40,o.y-60,12.5,'#7a4a21','#fff',5,'sbt'+p.uid,0)}
 for(const V of G.players)for(const cv of V.sbr||[]){if(cv.hd&&G.now>=cv.hd.at||G.now>=cv.at)continue;const a=sbPos(V,cv);if(!a)continue;const own=V===G.me;if(!own&&!inView(a.x,a.y))continue;const k=Math.max(1.35,21/(z*26)),fr=Math.floor(t*5)%4;
  put(camelSp(cv.c,stage(V,cv.c),'walk',fr),a.x,a.y,.85*k,a.dir<0);if(z<.75)label(own?'«'+cv.c.name+'» راجعة لك':'ناقة '+V.name,a.x,a.y+10*k,12,own?'#b8392e':'rgba(42,28,16,.86)','#fff',own?3:6,'sbc'+cv.id,50);TRIPS.push({sbc:{u:V.uid,id:cv.id},x:a.x,y:a.y-10*k,r:30*k})}}

/* ---- البطاقات ---- */
let sbErr='';const sbE=()=>sbErr?'<div class="err">'+esc(sbErr)+'</div>':'';
function sbInfo(H,m){const st=stage(H,m),d=ageD(m);return'<div class="ln"><b>«'+esc(m.name)+'»</b>'+sashTag(m)+'<div class="big"><b>'+IC('gem')+' الجمال</b>'+bar(m.q,100)+'<b style="text-align:end">'+N(m.q)+'٪</b></div><div class="mut">'+stName(m,st)+' · عمره '+N(d)+' يوم · '+esc(m.color)+(m.pd?' · فحل منتج':' · جاب '+N(m.fd||0)+' من '+N(STUD_N)+' فرديات عشان يصير منتج')+(m.qb>m.q?' · جماله نازل من الضراب، أصله '+N(m.qb)+'٪':'')+(G.now<(m.cd||0)?' · يستريح '+T(m.cd-G.now):'')+'</div>'+kinTxt(m)+'</div>'}
function sbCard(hu){const H=G.byUid[hu],me=G.me;if(!H)return'';const st=sbStuds(H);if(!st.length)return'<div class="card"><div class="mut">ما عند '+esc(H.name)+' فحول مسبّلة الحين.</div></div>';sbPlan(H);const own=H===me;
 let h='<div class="card goldc"><h3><span>'+IC('camel')+' فحول مسبّلة</span><span class="mut">'+(own?'فحولك':'عند '+esc(H.name))+'</span></h3><div class="mut">أي شيخ يجيب ناقته، والفحل يضربها ببلاش. ترجع لاقحة بعد '+N(SB_H)+' ساعة من الضراب، وإذا الشبك مليان تنتظر في السرى.</div></div>';
 for(const m of st){const q=sbQ(H,m.id),cur=q.find(e=>e.mt<=G.now),wait=q.filter(e=>e!==cur);
  h+='<div class="card">'+sbInfo(H,m)+'<div><b>الشبك:</b> '+(cur?'ناقة '+esc(cur.un)+' «'+esc(cur.c.name)+'»، تطلع بعد '+T(cur.rt-G.now):'فاضي')+'</div><div><b>السرى:</b> '+(wait.length?N(wait.length)+' نياق':'ما فيه أحد')+'</div>'+wait.map((e,i)=>'<div class="mut">'+N(i+1)+'. ناقة '+esc(e.un)+' «'+esc(e.c.name)+'»، يجي دورها بعد '+T(e.mt-G.now)+(e.u===G.uid?' <button data-act="sbpull" data-u="'+hu+'" data-v="'+e.id+'">اسحبها</button>'+st.filter(x=>x.id!==m.id).map(x=>' <button data-act="sbmv" data-u="'+hu+'" data-v="'+e.id+'" data-s="'+x.id+'">حوّلها لـ«'+esc(x.name)+'»</button>').join(''):'')+'</div>').join('')+(H===G.me?'<div class="row" style="margin-top:6px"><button data-act="sbt" data-v="'+m.id+'">'+IC('camel')+' رجّع بعيرك</button></div>':'')+'</div>'}
 if(own)return h+'<div class="card"><div class="mut">تقدر ترجّع أي فحل للمخيم من بطاقته في تبويب الإبل. والنياق اللي تنتظر في سراه ترجع لأهلها بدون ضراب.</div></div>';
 const who=ui.sbw==='shuwair'?'shuwair':'sheikh',sid=+ui.sbs||st[0].id,fs=me.camels.filter(f=>sbReady(me,f)).sort((a,b)=>b.q-a.q),t0=sDist(me,H),t=who==='shuwair'?swDur(me,t0):t0,arr=G.now+t,wt=sbFree(H,sid,arr)-arr;
 h+='<div class="card"><h3><span>'+IC('sheikh')+' جب ناقتك</span></h3><div class="row"><select data-k="sbs" style="flex:1;min-width:0">'+selopt(st.map(m=>[m.id,'«'+m.name+'»، جمال '+N(m.q)+'٪']),sid,'اختر الفحل')+'</select></div><div class="row"><select data-k="sbf" style="flex:1;min-width:0">'+selopt(fs.map(f=>[f.id,f.name+(f.sp?'، فردية':'')+'، جمال '+N(f.q)+'٪']),ui.sbf,fs.length?'اختر ناقتك':'ما عندك ناقة جاهزة للضراب')+'</select></div>'+
  '<div class="row"><button data-act="sbwho" data-v="sheikh" aria-pressed="'+(who==='sheikh')+'">'+IC('sheikh')+' مع الشيخ</button><button data-act="sbwho" data-v="shuwair" aria-pressed="'+(who==='shuwair')+'" '+(me.b.tent<3?'disabled':'')+'>'+IC('shuwair')+' مع الشوير</button></div>'+escRow(me)+
  '<div class="mut">توصل بعد '+T(t)+(wt>.01?'، وتنتظر في السرى تقريباً '+T(wt):'، والشبك فاضي')+'. وترجع لاقحة بعد '+N(SB_H)+' ساعة من الضراب، وفي الطريق ممكن ينهبونها.</div><button class="pri" data-act="sbgo" data-u="'+hu+'">سيّرها</button>'+sbE()+'</div>';return h}
function sbcCard(o){const V=G.byUid[o.u],cv=V&&(V.sbr||[]).find(c=>c.id===o.id),me=G.me;if(!cv||cv.hd&&G.now>=cv.hd.at||G.now>=cv.at)return'<div class="card"><div class="mut">وصلت أو راحت.</div></div>';const own=V===me,w=own?'':sbGrabWhy(me,V,cv);
 return'<div class="card"><h3><span>'+IC('camel')+' '+(own?'ناقتك':'ناقة '+esc(V.name))+' «'+esc(cv.c.name)+'»</span><span class="mut">جمال '+N(cv.c.q)+'٪'+(cv.c.sp?' · فردية':'')+'</span></h3><div>راجعة من فحل '+esc(cv.hn)+(cv.ok?' لاقحة':'')+'، توصل بعد '+T(cv.at-G.now)+'</div>'+(cv.hd?'<div class="mut">فرسان '+esc(cv.hd.nm)+' لاحقينها.</div>':'')+(own&&cv.e?'<div class="mut">'+IC('shield')+' معها حماية '+N(sum(cv.e))+' ('+escTxt(cv.e)+').</div>':'')+
  (own?'':gnRow(me)+'<button class="pri" data-act="sbgrab" data-u="'+o.u+'" data-v="'+cv.id+'" '+(w?'disabled':'')+'>'+IC('horse')+' انهبها</button>'+(w?'<div class="mut">'+w+'.</div>':'<div class="mut">إذا معها حماية، لازم فرسانك يكسرونها أول.</div>')+sbE())+'</div>'}
/* لستة الفحول المسبّلة عند الكل، في مخيم الشيوخ */
function sbList(){const l=[];for(const p of G.players)for(const m of sbStuds(p))l.push({p,m});if(!l.length)return'';l.sort((a,b)=>b.m.q-a.m.q);
 return'<div class="card"><h3><span>'+IC('camel')+' الفحول المسبّلة</span><span class="mut">'+N(l.length)+'</span></h3><table>'+l.map(({p,m})=>{const q=sbQ(p,m.id),wq=q.filter(e=>e.mt>G.now).length;return'<tr><td><b>«'+esc(m.name)+'»</b> '+N(m.q)+'٪<br><span class="mut">'+stName(m,stage(p,m))+(m.pd?' · منتج':'')+'</span></td><td>'+(p===G.me?'عندك':esc(p.name))+'</td><td>'+(q.some(e=>e.mt<=G.now)?'الشبك مليان':'الشبك فاضي')+(wq?'<br><span class="mut">السرى '+N(wq)+'</span>':'')+'</td><td><button data-act="sbopen" data-u="'+p.uid+'">شوف</button></td></tr>'}).join('')+'</table></div>'}
GUIDE.push(['فحول مسبّلة','من بطاقة أي فحل (لقي وأكبر) في تبويب الإبل اضغط «سبّل بعيرك»، وينحط جنب مخيمك. لك لين ٣ فحول مسبّلة. أي شيخ يضغط عليها في الخريطة ويشوف كل معلوماتها، ويرسل ناقته مع شيخه أو شويره، ومعها حماية إذا يبي، ببلاش وبدون استئذان. الفحل يضربها أول ما توصل، وإذا شبكه مليان تنتظر في شبك سرى لحالها لين يجي دورها، وكل ناقة تاخذ ١٢ ساعة. بعدها ترجع لاقحة مع حمايتها، وفي الطريق ممكن ينهبونها. وصاحبها يقدر يسحبها من السرى قبل دورها. والفحل المسبّل ينتهب مثل أي متن إذا انكسر المخيم، والنياق اللي عنده ترجع لأهلها. وكل ضرابة تنزّل جمال الفحل ١٪ ويرجع شوي شوي. وتلقى لستة الفحول المسبّلة في مخيم الشيوخ.']);
