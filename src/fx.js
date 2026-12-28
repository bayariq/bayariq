
/* ===== تأثيرات، شيخ يتمشى، وتحذيرات الهجوم والزيارة ===== */
const FX={b:null,gold:null,sp:null,rb:undefined,seenA:{},seenV:{},ctx:null,sw:null};
(function(){
 const st=document.createElement('style');
 st.textContent='#fxwarn{position:fixed;left:0;right:0;top:var(--hud,120px);z-index:9;display:flex;flex-direction:column;gap:4px;padding:0 8px;pointer-events:none}#fxwarn .v{pointer-events:auto;cursor:pointer}'
 +'#fxwarn div{max-width:624px;width:100%;margin-inline:auto;font-weight:700;font-size:.9rem;padding:4px 10px;border:1.5px solid #fff;border-radius:9px;color:#fff;box-shadow:0 1px 4px rgba(0,0,0,.4);line-height:1.5}'
 +'#fxwarn .a{background:#a82a2a;animation:fxa 1s steps(2) infinite}#fxwarn .v{background:#8a6a1c}'
 +'@keyframes fxa{50%{background:#d13b3b}}'
 +'#fxflash{position:fixed;inset:0;z-index:44;pointer-events:none;opacity:0}#fxflash.go{animation:fxf .7s ease-out}'
 +'@keyframes fxf{0%{opacity:.75}100%{opacity:0}}'
 +'.fxshake{animation:fxs .5s linear}@keyframes fxs{0%,100%{transform:none}20%{transform:translate(-6px,3px)}40%{transform:translate(5px,-4px)}60%{transform:translate(-4px,-2px)}80%{transform:translate(4px,3px)}}'
 +'.fxstar{position:fixed;z-index:46;pointer-events:none;color:#ffd36a;font-size:26px;text-shadow:0 0 6px #fff;animation:fxst 1.1s ease-out forwards}'
 +'@keyframes fxst{0%{opacity:1;transform:translate(0,0) scale(.4)}100%{opacity:0;transform:translate(var(--dx),var(--dy)) scale(1.3)}}'
 +'#speed .pri{animation:fxp 2.4s ease-in-out infinite}@keyframes fxp{50%{box-shadow:0 0 0 5px rgba(255,211,106,.5)}}'
 +'@media (prefers-reduced-motion:reduce){#speed .pri,#fxwarn .a{animation:none}.fxshake,#fxflash.go,.fxstar{animation:none}}';
 document.head.appendChild(st);
 const w=document.createElement('div');w.id='fxwarn';w.hidden=true;document.body.appendChild(w);
 const f=document.createElement('div');f.id='fxflash';document.body.appendChild(f);
 const un=()=>{try{if(!FX.ctx){const A=window.AudioContext||window.webkitAudioContext;if(A)FX.ctx=new A()}const x=FX.ctx;if(!x)return;if(FX.mute){if(x.state==='running')x.suspend();return}try{if(navigator.audioSession&&navigator.audioSession.type!=='playback')navigator.audioSession.type='playback'}catch(e){} /* الآيفون: يطلع الصوت حتى لو زر الصامت شغّال */if(x.state!=='running')x.resume();
  if(!FX.unl){FX.unl=1;const b=x.createBuffer(1,1,22050),s=x.createBufferSource();s.buffer=b;s.connect(x.destination);s.start(0)}}catch(e){}}; // الآيفون يفتح الصوت بس من داخل ضغطة
 for(const ev of['pointerdown','touchend','click','keydown'])document.addEventListener(ev,un,{passive:true,capture:true});
 FX.mute=(()=>{try{return localStorage.getItem('mute')==='1'}catch(e){return false}})();
 const zb=document.getElementById('zoomb');if(zb){const mb=document.createElement('button');mb.id='zmute';const lbl=()=>{mb.textContent=FX.mute?'🔇':'🔊';mb.setAttribute('aria-label',FX.mute?'شغّل الصوت':'اكتم الصوت')};lbl();
  mb.addEventListener('click',e=>{e.stopPropagation();FX.mute=!FX.mute;try{localStorage.setItem('mute',FX.mute?'1':'0')}catch(er){}lbl();const x=FX.ctx;if(x){if(FX.mute)x.suspend();else x.resume()}});zb.appendChild(mb);
  /* زر كبّر الخط: ثلاث درجات تنحفظ في الجوال، والخريطة تبقى بحجمها */
  const FZ=[1,1.15,1.3],fb=document.createElement('button');fb.id='zfont';fb.dir='ltr';let fz=0;try{fz=Math.max(0,FZ.indexOf(+localStorage.getItem('fz')))}catch(er){}
  const fset=()=>{document.documentElement.style.setProperty('--fz',FZ[fz]);fb.textContent=['أA','أA+','أA++'][fz];fb.setAttribute('aria-label','حجم الخط: '+['عادي','كبير','أكبر'][fz]+'. اضغط للتغيير');try{localStorage.setItem('fz',FZ[fz])}catch(er){}};fset();
  fb.addEventListener('click',e=>{e.stopPropagation();fz=(fz+1)%FZ.length;fset();dispatchEvent(new Event('resize'))});zb.appendChild(fb)} // زر كتم الصوت
})();
function fxTone(f,d,type,vol,delay){try{const x=FX.ctx;if(!x||x.state!=='running')return;const o=x.createOscillator(),g=x.createGain(),t=x.currentTime+(delay||0);o.type=type||'square';o.frequency.value=f;g.gain.setValueAtTime(vol||.08,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(x.destination);o.start(t);o.stop(t+d+.02)}catch(e){}}
const SFX={
 up(){[523,659,784,1047].forEach((f,i)=>fxTone(f,.16,'square',.07,i*.09))},
 coin(){fxTone(1318,.09,'square',.06,0);fxTone(1760,.16,'square',.06,.08)},
 star(){[880,1175,1568,2093].forEach((f,i)=>fxTone(f,.18,'triangle',.09,i*.08))},
 alarm(){for(let i=0;i<4;i++)fxTone(i%2?330:494,.18,'sawtooth',.1,i*.2)},
 chime(){fxTone(660,.18,'triangle',.1,0);fxTone(880,.28,'triangle',.1,.16)}
};
function fxVib(p){try{if(navigator.vibrate)navigator.vibrate(p)}catch(e){}}
function fxFlash(col){const f=document.getElementById('fxflash');f.style.background='radial-gradient(circle,'+col+' 0%,rgba(0,0,0,0) 70%)';f.classList.remove('go');void f.offsetWidth;f.classList.add('go')}
function fxShake(){document.body.classList.remove('fxshake');void document.body.offsetWidth;document.body.classList.add('fxshake');setTimeout(()=>document.body.classList.remove('fxshake'),600)}
function fxStars(){const sc=null;const r=sc?sc.getBoundingClientRect():{left:innerWidth/2-50,top:innerHeight/3,width:100,height:100};const cx=r.left+r.width/2,cy=r.top+r.height/2;
 for(let i=0;i<8;i++){const s=document.createElement('span');s.className='fxstar';s.textContent='★';const a=i/8*Math.PI*2;s.style.left=cx+'px';s.style.top=cy+'px';s.style.setProperty('--dx',Math.round(Math.cos(a)*90)+'px');s.style.setProperty('--dy',Math.round(Math.sin(a)*90)+'px');document.body.appendChild(s);setTimeout(()=>s.remove(),1200)}}
function fxCheck(){const me=G.me;if(!me)return;
 const bs=Object.values(me.b||{}).reduce((a,b)=>a+b,0),sp=me.camels.filter(k=>k.sp).length,rb=me.raidedBy?me.raidedBy.at:0;
 if(FX.b!==null){
  if(bs>FX.b){fxFlash('rgba(255,211,106,.9)');SFX.up()}
  const d=me.gold-FX.gold;if(d<-5||(d>12&&G.season.scale<=10))SFX.coin();
  if(sp>FX.sp){fxStars();SFX.star()}
  if(rb!==FX.rb&&rb){fxShake();SFX.alarm();fxVib([300,120,300])}
 }
 const cp=me.cap?me.cap.at:0,rbd=me.trip&&me.trip.rob?me.trip.id:'';if(FX.b!==null&&(cp&&cp!==FX.cp||rbd&&rbd!==FX.rbd)){SFX.alarm();fxVib([300,100,300])}FX.cp=cp;FX.rbd=rbd;
 FX.b=bs;FX.gold=me.gold;FX.sp=sp;FX.rb=rb;
 const A=(G.att||[]).filter(a=>a.to===me&&a.kind==='go'&&seenAtt(a)).sort((a,b)=>a.at-b.at),V=(G.vis||[]).filter(v=>v.to===me&&!v.pre&&!v.opt.mj).sort((a,b)=>a.at-b.at);
 let fireA=false,fireV=false;A.forEach(a=>{if(!FX.seenA[a.id]){FX.seenA[a.id]=1;fireA=true}});V.forEach(v=>{if(!FX.seenV[v.id]){FX.seenV[v.id]=1;fireV=true}});
 if(fireA){SFX.alarm();fxVib([400,150,400,150,400])}else if(fireV){SFX.chime();fxVib([200,100,200])}
 const w=document.getElementById('fxwarn');let h='';
 if(A.length)h+='<div class="a">'+IC('warn')+' هجوم قادم من '+A[0].from.name+' يوصل بعد '+T(Math.max(0,A[0].at-G.now))+(A.length>1?' (و'+N(A.length-1)+' غيره)':'')+'</div>';
 if(V.length){const v=V[0],PU=PURP[v.purpose]||'زيارة';h+='<div class="v" data-id="'+v.id+'">'+IC('sheikh')+' شيخ '+v.from.name+' جايك'+(v.state==='wait'?' وواقف ينتظر ردّك':' بعد '+T(Math.max(0,v.at-G.now)))+'، '+PU+(V.length>1?' (و'+N(V.length-1)+' غيره)':'')+' <u>رد عليه</u></div>'}
 if(w.innerHTML!==h)w.innerHTML=h;w.hidden=!h;
 const hb=document.querySelector('#speed .pri');if(hb)hb.style.animationDelay=(-(performance.now()%2400))+'ms';
}
const _hdr0=hdr;hdr=function(){_hdr0();try{fxCheck()}catch(e){console.warn(e)}};
