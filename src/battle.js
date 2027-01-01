
/* ===== المعركة على الخريطة: غيمة غبار وأحداث، ثم اللي طاحوا يبقون كم دقيقة ويختفون ===== */
const FIGHT_S=25,FALL_S=3575; // ثواني الاشتباك، ثم تبقى على الخريطة لين تكمل ساعة
const manN=n=>n===1?'جندي':n===2?'جنديين':N(n)+(n<11?' جنود':' جندي');
const fightAge=f=>(Date.now()-f.ts)/1000;
function fights(){const l=[];for(const p of G.players)for(const f of p.fights||[]){const a=fightAge(f);if(a>=-5&&a<FIGHT_S+FALL_S)l.push({f,p,a:Math.max(0,a)})}return l}
/* ساحة المعركة برا المخيم من جهة المهاجم */
function field(v,u,ts){const h=home(v),q=home(u)||{x:h.x-1,y:h.y};if(!h)return null;const a=Math.atan2(q.y-h.y,q.x-h.x)+(ts?(hash(ts%99991,3)-.5)*.35:0);return{x:h.x+Math.cos(a)*600,y:h.y+60+Math.sin(a)*520}}
const fSide=f=>f.au===G.uid?1:f.du===G.uid?2:0;
function battleEvents(f){const s=fSide(f),hd=f.hid&&s!==2,A=s===1?'جيشك':'جيش '+f.an,D=s===2?'مخيمك':'مخيم '+f.dn,h=k=>f.army[k]||0,e=[];
 e.push('وصل '+A+' '+D+(s?' ('+manN(f.na)+')':'')+'، وثار الغبار.');
 if(h('ram'))e.push('رماة '+f.an+' رموا من بعيد قبل الاشتباك.');
 if(h('fur')||h('haj'))e.push((h('fur')?'الفرسان':'الهجّانة')+' هجموا أول، ولحقهم المشاة.');else e.push('المشاة اشتبكوا وجه لوجه.');
 e.push(f.nd?(f.tw>1?'البرج والمدافعين ردّوا عليهم':'المدافعين ردّوا عليهم')+(s&&!hd?' ('+manN(f.nd)+')':'')+'.':hd?'المدافعين ردّوا عليهم.':'ما لقوا بالمخيم جنود يدافعون.');
 if(f.w){e.push((s===1?'كسرت القوم':s===2?'كسروك القوم':f.an+' كسر القوم')+' وانفتح المخيم.');e.push(f.c||f.g?'الغنيمة: '+[f.c?camelsN(f.c):'',f.g?N(f.g)+' ذهب':''].filter(Boolean).join(' و')+'.':'ما طلعوا بغنيمة.');if(f.fr)e.push('وانفك شيخ '+f.fr+' من الأسر.')}
 else e.push(s===1?'كسروك القوم وانسحب جيشك.':s===2?'كسرت القوم وانسحبوا.':f.dn+' كسر القوم وانسحبوا.');
 e.push(hd?'طاح من '+(s===1?'جيشك':f.an)+' '+N(f.la)+'.':'طاح من '+(s===1?'جيشك':f.an)+' '+N(f.la)+'، ومن '+(s===2?'جيشك':f.dn)+' '+N(f.ld)+'.');return e}
const deadSp=(tp,fc,v)=>sprite('dd'+tp+fc+v,44,26,22,16,()=>{E('rgba(84,44,14,.24)',0,3,15,4);g.save();g.translate(v?8:-8,2);g.rotate(v?-Math.PI/2+.12:Math.PI/2-.12);g.scale(.95,.95);g.beginPath();g.rect(-12,-30,24,29);g.clip();man({...SO[tp],belt:fc,it:0});g.restore();Ln('#5b3a1e',1.2,[-15,7],[8,9]);if(tp==='mush'||tp==='fur'||tp==='haj')P('#dfe3e6',[[8,7.8],[13,9.3],[8,10.4]])});
function drawBattles(t){const z=cam.z;for(const{f,p,a}of fights()){const c=field(p.uid,f.au,f.ts);if(!c||!fSide(f)&&!inView(c.x,c.y))continue;const k=Math.max(1,(z<.1?20:30)/(z*100)),sd=f.ts%9973,dust=a<FIGHT_S,ev=fSide(f);
  // اللي طاحوا: يبانون شوي شوي مع الاشتباك، ويختفون بآخر نص دقيقة
  const fade=Math.max(0,Math.min(1,(FIGHT_S+FALL_S-a)/30)),sh=Math.min(1,a/FIGHT_S),la=Math.min(16,Math.ceil(f.la/(f.la>60?f.la/16:f.la>16?f.la/16:1))),hd=f.hid&&ev!==2,ld=hd?0:Math.min(16,Math.ceil(f.ld/(f.ld>16?f.ld/16:1))),ks=Object.keys(f.army).filter(x=>f.army[x]),kd=hd?['mush']:Object.keys(f.df||{}).filter(x=>f.df[x]);
  if(z>.05){const b=[];for(let i=0;i<la+ld;i++){const mine=i<la,arr=mine?ks:kd;if(!arr.length||(i%16)/16>sh)continue;const an=hash(sd+i,1)*TAU,rr=Math.sqrt(hash(sd+i,2));b.push({x:c.x+Math.cos(an)*rr*125*k,y:c.y+Math.sin(an)*rr*62*k,tp:arr[i%arr.length],fc:FLAGC[mine?f.ac:f.dc],v:hash(sd+i,3)<.5?1:0})}
   g.globalAlpha=fade;b.sort((q,w)=>q.y-w.y).forEach(q=>put(deadSp(q.tp,q.fc,q.v),q.x,q.y,1.1*k));g.globalAlpha=1}
  if(dust){const inn=Math.min(1,a/2),out=Math.min(1,(FIGHT_S-a)/4),al=inn*out;
   // مقاتلين يدخلون ويطلعون من الغبار
   for(let i=0;i<10;i++){const mine=i%2,arr=mine?ks:kd.length?kd:ks,tp=arr[i%arr.length],an=i/10*TAU+Math.sin(t*1.7+i)*.4,r=(118+Math.sin(t*3.1+i*1.9)*34)*k,x=c.x+Math.cos(an)*r,y=c.y+Math.sin(an)*r*.52+10*k;g.globalAlpha=al;put(soldierSp(tp,FLAGC[mine?f.ac:f.dc],Math.floor(t*8+i)%2),x,y+Math.abs(Math.sin(t*9+i))*-3*k,1.05*k,Math.cos(an)>0);g.globalAlpha=1}
   for(let i=0;i<62;i++){const L=2.2+hash(i,4)*1.6,u=((t+hash(i,5)*9)/L)%1,an=hash(i,6)*TAU+t*.25,r=hash(i,7)*118*k*(1+u*.35),x=c.x+Math.cos(an)*r,y=c.y+Math.sin(an)*r*.45-u*46*k-6*k,R0=(22+hash(i,8)*25)*k*(.6+u*.8);E(i%3===0?'rgba(246,222,178,'+(.8*(1-u*u)*al).toFixed(3)+')':i%3===1?'rgba(205,160,104,'+(.78*(1-u*u)*al).toFixed(3)+')':'rgba(168,122,72,'+(.6*(1-u*u)*al).toFixed(3)+')',x,y,R0,R0*.78)}
   for(let i=0;i<5;i++){const n=Math.floor(t*3.3+i*.37),q=(t*3.3+i*.37)%1;if(q>.45)continue;const x=c.x+(hash(n*7+i,1)-.5)*150*k,y=c.y+(hash(n*7+i,2)-.6)*70*k,s=(7+6*q)*k;g.lineWidth=2*k;for(let j=0;j<4;j++){const an=j*Math.PI/4+.3;P('rgba(255,250,215,'+(al*(1-q*2)).toFixed(2)+')',[[x-Math.cos(an)*s,y-Math.sin(an)*s],[x+Math.cos(an)*s,y+Math.sin(an)*s]],false)}}
   g.globalAlpha=al;flag(c.x-62*k+Math.sin(t*2)*8*k,c.y+4*k,t,FLAGC[f.ac],58*k);flag(c.x+54*k+Math.sin(t*2.3+2)*8*k,c.y+6*k,t+1,FLAGC[f.dc],58*k);g.globalAlpha=1;
   const L=battleEvents(f);label(''+L[Math.min(L.length-1,Math.floor(a/(FIGHT_S/L.length)))],c.x,c.y+74*k,12,'#7a1a12','#fff',ev?.5:1.8,'f'+f.ts,150*k*z)}
  else if(z>.16)label('ساحة معركة '+f.an+' و'+f.dn,c.x,c.y+72*k,11,'rgba(70,45,25,.85)','#fff',6,'f'+f.ts,150*k*z);
  TRIPS.push({ft:f,x:c.x,y:c.y-10*k,r:(dust?115:90)*k})}}
function battleCard(f){const s=fSide(f),L=battleEvents(f);return'<div class="card"><h3><span>'+IC('swords')+' معركة '+f.an+' و'+f.dn+'</span><span class="mut">'+(s?(f.w?s===1:s===2)?'كسرت القوم '+IC('muscle')+'':'كسروك القوم':'')+'</span></h3><div style="display:flex;flex-direction:column;gap:7px">'+L.map((e,i)=>'<div style="display:flex;gap:8px"><b style="color:var(--acc)">'+N(i+1)+'</b><span>'+e+'</span></div>').join('')+'</div></div>'}
/* معركة تخصني: تنبيه وصوت أول ما تبدأ */
const HEARD={};
function myFight(){const m=fights().find(q=>fSide(q.f)&&q.a<FIGHT_S);if(m&&!HEARD[m.f.ts]){HEARD[m.f.ts]=1;for(let i=0;i<7;i++){fxTone(1800+hash(i,1)*1400,.07,'triangle',.07,i*.17);fxTone(90+hash(i,2)*50,.16,'sawtooth',.07,i*.17)}fxVib([80,60,80,60,160])}return m}
function flyFight(f,p){const c=field(p,f.au,f.ts);if(!c)return;closeSheet();flyTo(c.x,c.y,.95,800)}
GUIDE.push(['المعركة','أول ما يوصل الجيش تشوف غيمة غبار برا المخيم، وتحتها أحداث المعركة أول بأول. اضغط عليها تقرأ الأحداث كاملة. وبعدها اللي طاحوا يبقون ٥ دقايق ويختفون.']);
