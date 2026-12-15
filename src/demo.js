
/* ===== نسخة التجربة: لاعبين وهميين، وكل شي في ذاكرة الصفحة وما ينحفظ ===== */
(async function(){
 const now=Date.now()/3.6e6+3,sp=60,d=((((19.2-now)%24)+24)%24)/(sp-1),A=40; // نبدأ قبل العشاء بشوي، والساعة في اللعبة دقيقة
 const st=document.createElement('style');st.textContent='#demo{position:fixed;right:8px;bottom:calc(68px + env(safe-area-inset-bottom,0px));z-index:6;background:rgba(42,28,16,.86);color:#f5e3bd;font-size:.72rem;line-height:1.5;padding:4px 9px;border-radius:9px;max-width:62vw;pointer-events:none}';document.head.appendChild(st);
 const n=document.createElement('div');n.id='demo';n.textContent='نسخة تجربة: اللاعبين وهميين وما ينحفظ شي. الساعة تمر في دقيقة.';document.body.appendChild(n);
 await DB.set('config/season',{num:1,t0:Date.now()-d*3.6e6,g0:A-d*sp,scale:sp,announce:'',st:1});G.season=await DB.get('config/season');G.now=gnow();
 const deal=(p,o)=>{Object.assign(p.b,o.b);p.gold=o.gold;p.camels=[];for(let i=0;i<o.n;i++){const f=i%4!==0,k=mkCamel(p,[5,4,3,5,2,0,4,1][i%8],f?'f':'m');k.color=i%3?p.color:COLORS[(i+o.c)%6];k.sp=f&&i%9===2;k.pd=!f&&i%12===0;k.hold=k.sp||k.pd;if(k.sp)k.q=78+i%17;if(k.sp||k.pd)k.rate=40+i%40;k.fp=false;p.camels.push(k)}if(p.b.fpen)p.camels.filter(k=>k.sp).slice(0,3).forEach(k=>k.fp=true);p.sol={...p.sol,...o.sol};p.sheep=o.sheep;p.water=p.rodes=120;p.tourDone=true;p.chosen=true;p.log=[]};
 const bots=[['سلطان','وضح',38,40,5],['مشعل','صفر',66,36,4],['عايض','مجاهيم',30,66,6],['نايف','شقح',70,64,3],['ركاض','شعل',50,80,2],['دغيم','حمر',18,30,7]];
 for(let i=0;i<bots.length;i++){const[nm,cl,x,y,L]=bots[i],p=mkPlayer('B'+i,nm,cl);p.x=x;p.y=y;deal(p,{b:{tent:L,mine:L-1,past:L,tower:Math.max(1,L-2),pen:1+i%3,store:2,barr:L-1,fpen:i%2,spen:2},gold:500,n:24+i*6,c:i,sol:{mush:20+i*6,ram:12,haj:5,fur:3,tal:5},sheep:30});p.protEnd=i===2?G.now+60:0;await DB.set('players/B'+i,p)}
 await DB.google();for(let i=0;i<50&&!regUser;i++)await new Promise(r=>setTimeout(r,60));await register('فالح','حمر');
 for(let i=0;i<50&&!G.me;i++)await new Promise(r=>setTimeout(r,100));
 await act(p=>{p.x=49;p.y=58;deal(p,{b:{tent:5,mine:3,past:4,tower:3,pen:2,store:2,barr:3,fpen:1,spen:2},gold:3000,n:42,c:1,sol:{mush:34,ram:22,haj:8,fur:7,tal:6},sheep:24});p.tourDone=true;p.protEnd=0;p.xp=40;p.sn={B5:1}});endTour();
 /* التاجر يمر بعد دقيقة، وفيه عروض جاهزة من اللاعبين */
 const cdx=Math.floor((G.now+trOff())/24);TRAT[cdx]=G.now+1;TRAT[cdx+1]=G.now+9;
 for(const i of[0,2,3]){const p=await DB.get('players/B'+i),c=p.camels.splice(i===2?p.camels.findIndex(k=>k.sp):i+3,1)[0];p.ver++;await DB.set('players/B'+i,p);await DB.set('offers/d'+i,{id:'d'+i,season:1,uid:p.uid,name:p.name,camel:c,price:Math.round(price(c)*(1.1+i*.1)),state:'open'})}
 /* معركة بين لاعبين وهميين أول ما تفتح */
 setTimeout(async()=>{const p=await DB.get('players/B1'),q=G.byUid.B4;p.fights=[{ts:Date.now(),w:1,au:'B4',du:'B1',an:q.name,dn:p.name,ac:q.color,dc:p.color,army:{mush:40,ram:15,fur:6},df:{mush:26,ram:12,haj:5},na:61,nd:43,tw:2,la:14,ld:13,c:3,g:50}];p.ver++;await DB.set('players/B1',p)},12000);
 /* شيوخ يتزاورون: مرة غنم ومرة ناقة */
 /* اللاعب الوهمي يرد على شيخك بعد ١٢ ثانية: مرتين يوافق ومرة يعتذر */
 let bn=0;const ans={};setInterval(()=>{for(const v of G.vis)if(v.from.uid===G.uid&&!v.pre&&!ans[v.id]){ans[v.id]=1;setTimeout(()=>{if(!G.vis.some(q=>q.id===v.id))return;const n=bn++%4;if(n===3){/* مرة يربط شيخك وهو ضيفه */const iv=setInterval(async()=>{const q=G.vis.find(q=>q.id===v.id);if(!q){clearInterval(iv);return}if(G.now<q.at)return;clearInterval(iv);await wtxn([v.to.uid,G.uid],['visits/'+v.id],(docs,ex,tx)=>grabTx(docs,ex,tx,v.to.uid,G.uid,v.id,'cap',100)?false:undefined)},1000);return}decideVisit(v.id,n===2?{refuse:true,rep:'العذر والسموحة، هالأيام مشغولين.'}:{sheep:n+1,rep:n?'حياك الله، وسلّم على ربعك.':'أبشر يا فالح، وهذا خروف للشيخ.'}).catch(()=>{})},12000)}},2000);
 /* جيش يطلع لك من الضباب */
 setTimeout(async()=>{const p=await DB.get('players/B5'),me=G.me,t=dist(p,me);await DB.set('attacks/dm',{id:'dm',season:1,from:'B5',to:G.uid,fromName:p.name,toName:me.name,army:{mush:14,ram:4},dep:G.now,at:G.now+t,state:'go'})},75000);
 /* أصحاب الأسرى يدفعون الفدية بعد نص دقيقة */
 const pd={};setInterval(()=>{const c=capMine(G.me);if(!c||pd[c.u+c.end])return;pd[c.u+c.end]=1;setTimeout(()=>wtxn([G.uid,c.u],[],docs=>{const k=docs[G.uid],p=docs[c.u];if(!k.cp||k.cp.u!==c.u||!p.cap)return false;const r=Math.min(p.cap.r,p.gold);p.gold-=r;k.gold+=r;k.cp=null;log(k,'وصلتك فدية شيخ '+p.name+': '+N(r)+' ذهب');freeSheikh(p,G.now)}).catch(()=>{}),35000)},3000);
 let k=0;const go=async()=>{const f=k%bots.length,to=k%3===0?G.uid:'B'+((f+1+k%4)%bots.length);k++;const A=G.byUid['B'+f],T1=G.byUid[to];if(!A||!T1||to==='B'+f||tripInfo(A))return;const pu=to===G.uid?(k%2?'truce':'gift'):['gift','sabeel','truce'][k%3],t=dist(A,T1),p=await DB.get('players/B'+f),cm=p.camels.find(c=>c.sp)||p.camels[1],id='v'+nid();
  p.trip={id,to,s:1,dep:G.now,at:G.now+t,dur:t,back:0,cargo:pu==='gift'?'sheep':pu==='sabeel'?'camel':'',cam:pu==='sabeel'?cm.id:0,pu};p.away=G.now+2*t;p.ver=(p.ver||0)+1;await DB.set('players/B'+f,p);
  if(to===G.uid)await DB.set('visits/'+id,{id,season:1,from:'B'+f,to,fromName:A.name,toName:T1.name,purpose:pu,opt:{paid:1},note:pu==='gift'?'هذي من حلال المخيم، تستاهل.':['نبي نهدي اللعب بيننا كم يوم، وش رايك؟','جاري وما بيننا إلا الخير.'][k%2],at:G.now+t,state:'go'})};
 await go();await go();await go();setInterval(()=>go().catch(()=>{}),16000)})();
