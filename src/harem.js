/* ===== الحريم: يطلعن من عند خيمة الشيخ يرفعن المعنويات لما يطلع الجيش، ويستقبلنه إذا رجع منتصر، ويبكين إذا انكسر ===== */
const HRM={pos:0,apos:0,buf:{},ld:{},pl:{},mode:''},HRM_GO=60000,HRM_LOSE=60000,HRM_ARD=120000;
const ARD=[['ard1','الحرايب لاقامت حضرناها'],['ard3','عرضة الدواسر'],['ard2','دحة'],['ard4','عرضة قديمة'],['ard5','عرضة جنوبية']];
const hrmReal=h=>h*3.6e6/(G.season.scale||1); // ساعات اللعبة إلى ملي ثانية حقيقية
const hrmGet=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}},hrmSet=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const hrmArd=()=>{const k=hrmGet('hrmArd','');return ARD.find(a=>a[0]===k)||ARD[0]};
/* الجيش المنتصر الراجع نحفظه، عشان نعرف متى وصل ونبدأ العرضة */
function hrmMode(){const me=G.me;if(!me)return'';let go=false,win=false,lose=false,ard=false;const W=hrmGet('hrmW',{});let ch=false;
 for(const a of G.att||[])if(a.kind==='go'&&a.from===me&&a.dep!==undefined&&hrmReal(G.now-a.dep)<HRM_GO)go=true;
 for(const r of me.ret||[]){if(!r.rp)continue;const f=(G.now-r.dep)/((r.at-r.dep)||1);
  if(r.rp.w){const id=r.dep.toFixed(4)+r.fr;if(!W[id]){W[id]=r.at;ch=true}if(f<1&&hrmReal(r.at-G.now)<=60000)win=true}else if(hrmReal(G.now-r.dep)<HRM_LOSE)lose=true}
 for(const id in W){const e=hrmReal(G.now-W[id]);if(e>=0&&e<HRM_ARD)ard=true;else if(e>=HRM_ARD||e<-hrmReal(48)){delete W[id];ch=true}}
 if(ch)hrmSet('hrmW',W);
 return lose?'lose':ard?'ard':win?'win':go?'cheer':''}
function hrmBuf(k){if(HRM.buf[k]||HRM.ld[k]||!FX.ctx)return HRM.buf[k];HRM.ld[k]=1;fetch('snd/'+k+'.mp3').then(r=>r.arrayBuffer()).then(b=>FX.ctx.decodeAudioData(b)).then(d=>{HRM.buf[k]=d}).catch(()=>{HRM.ld[k]=0});return null}
/* want: {اسم الملف: قوة الصوت}. نشغّل اللي ناقص، ونوقف اللي ما عاد مطلوب، بتلاشي ناعم */
function hrmSound(want){const x=FX.ctx;if(!x)return;const t=x.currentTime;
 for(const k in HRM.pl)if(!(k in want)){const q=HRM.pl[k];delete HRM.pl[k];try{q.g.gain.cancelScheduledValues(t);q.g.gain.setValueAtTime(Math.max(.0001,q.g.gain.value),t);q.g.gain.exponentialRampToValueAtTime(.0001,t+1.5);q.s.stop(t+1.6)}catch(e){}}
 for(const k in want){const v=want[k],q=HRM.pl[k];if(q){if(Math.abs(q.v-v)>.01){q.v=v;q.g.gain.cancelScheduledValues(t);q.g.gain.setValueAtTime(Math.max(.0001,q.g.gain.value),t);q.g.gain.exponentialRampToValueAtTime(v,t+1)}continue}
  const bf=hrmBuf(k);if(!bf||x.state!=='running')continue;const s=x.createBufferSource(),g2=x.createGain();s.buffer=bf;s.loop=true;g2.gain.setValueAtTime(.0001,t);g2.gain.exponentialRampToValueAtTime(v,t+1.5);s.connect(g2);g2.connect(x.destination);s.start();HRM.pl[k]={s,g:g2,v}}}
/* زر اختيار العرضة: يطلع وقت رجعة الجيش المنتصر والعرضة */
function hrmChip(show){let c=document.getElementById('hrmchip');
 if(!c){const st=document.createElement('style');st.textContent='#hrmchip{position:fixed;left:50%;transform:translateX(-50%);top:calc(var(--hud,120px) + 44px);z-index:9;background:#7e1410;color:#fff;border:1.5px solid #e3b54d;border-radius:18px;padding:5px 14px;font-weight:700;font-size:.9rem;box-shadow:0 2px 6px rgba(0,0,0,.35);cursor:pointer;white-space:nowrap}#hrmlist{position:fixed;left:50%;transform:translateX(-50%);top:calc(var(--hud,120px) + 84px);z-index:10;background:#fff8ea;border:1.5px solid #e3b54d;border-radius:12px;padding:6px;display:flex;flex-direction:column;gap:4px;box-shadow:0 4px 14px rgba(0,0,0,.35)}#hrmlist button{font-weight:700;padding:7px 16px;border-radius:9px;border:1px solid #d9c49a;background:#fff;color:#3a2410}#hrmlist button[aria-pressed=true]{background:#7e1410;color:#fff;border-color:#7e1410}';document.head.appendChild(st);
  c=document.createElement('div');c.id='hrmchip';c.hidden=true;document.body.appendChild(c);
  c.addEventListener('click',()=>{let l=document.getElementById('hrmlist');if(l){l.remove();return}l=document.createElement('div');l.id='hrmlist';const cur=hrmArd()[0];
   l.innerHTML=ARD.map(a=>'<button data-k="'+a[0]+'" aria-pressed="'+(a[0]===cur)+'">'+a[1]+'</button>').join('');
   l.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;hrmSet('hrmArd',b.dataset.k);l.remove();hrmChip(true)});document.body.appendChild(l)})}
 const txt='🥁 عرضتك: '+hrmArd()[1]+' ▾';if(c.textContent!==txt)c.textContent=txt;if(c.hidden===show)c.hidden=!show;
 if(!show){const l=document.getElementById('hrmlist');if(l)l.remove()}}
/* امرأة بثوب بدوي أحمر مطرّز وشيلة وبرقع. pose: w يمشي، c يهزّج، k يبكي ويكب التراب */
const HRM_C=[['#b3241d','#7e1410','#e3b54d'],['#a51f2c','#741420','#e8c062'],['#bf2f1f','#861b10','#d9a843']];
function woman(x,y,pose,t,i,dir,blk,old){const k=1.3,bl='#121010',[rd,dk,gd]=blk?['#221e1d','#0e0c0c','#6b5a3a']:HRM_C[i%3],ph=t*6+i*1.7;g.save();g.translate(x,y);g.scale(dir*k,k);
 const bob=pose==='c'?Math.abs(Math.sin(ph))*1.4:pose==='w'?Math.abs(Math.sin(ph*1.3))*.8:0,bend=pose==='k'?2.2:0,sw=pose==='c'?Math.sin(ph)*.9:pose==='w'?Math.sin(ph*1.3)*.6:0;
 shadow(0,0,6.6,1.7);g.translate(0,-bob);
 if(old)P(bl,[[-3.8,-19],[3.8,-19],[6.6+sw,-.6],[-6.6+sw,-.6]]); // عباة الراس
 // الثوب: واسع من تحت ويتمايل
 P(rd,[[-2.8+bend*.4,-15.2],[2.8+bend,-15.2],[4.4+bend*.5,-8],[6.2+sw,0],[3,.5],[0,.1],[-3,.5],[-6.2+sw,0],[-4.2,-8]]);
 P(dk,[[1.2+bend,-15.2],[2.8+bend,-15.2],[4.4+bend*.5,-8],[6.2+sw,0],[3,.5],[2.4,-7]]);
 Ln('rgba(60,0,0,.45)',.45,[-1.6+bend*.3,-9],[-2.6+sw*.6,.2]);Ln('rgba(255,210,190,.22)',.45,[-3.2+bend*.2,-9],[-4.8+sw*.8,0]);
 // التطريز: حزام سدو عند الذيل
 P(gd,[[-6.1+sw,-2.6],[6.1+sw,-2.6],[6.2+sw,0],[-6.2+sw,0]]);
 for(let q=-5;q<5;q+=1.25){P(q%2.5?'#1f4d38':'#f3e6c8',[[q+sw,-.15],[q+.62+sw,-2.4],[q+1.25+sw,-.15]])}
 for(let q=-5.4;q<=5.4;q+=1.8)E('#fff3d6',q+sw,-3.1,.32,.32);
 // صدرية مطرزة
 P(gd,[[-1.9+bend*.5,-15],[1.9+bend*.9,-15],[1.1+bend*.8,-10.6],[-1.1+bend*.5,-10.6]]);
 for(let q=0;q<3;q++){E('#1f4d38',bend*.7,-14.1+q*1.35,.5,.5);E('#fff3d6',bend*.7,-14.1+q*1.35,.22,.22)}
 Ln(gd,.55,[-2.7+bend*.4,-11.2],[2.9+bend,-11.2]);
 // الرأس والشيلة السودا نازلة على الكتوف وفيها خرز ذهبي
 const hx=bend,hy=-17.8+bend*.6;
 P(bl,[[hx-3.6,hy-1],[hx+3.8,hy-1],[hx+4.6,hy+5.8],[hx+1.5,hy+4.6],[hx-1.5,hy+4.6],[hx-4.4,hy+5.8]]);E(bl,hx,hy-.6,3.4,3.6);
 for(let q=-3;q<=3;q+=1)E(gd,hx+q*.95,hy-2.9+Math.abs(q)*.18,.33,.33);
 for(let q=0;q<4;q++){E(gd,hx-4.2+q*.12,hy+1.5+q*1.1,.28,.28);E(gd,hx+4.4-q*.12,hy+1.5+q*1.1,.28,.28)}
 // البرقع: ذهبي بعود بالنص وفتحتين للعيون
 P('#b8923f',[[hx-1.9,hy-1.7],[hx+2.2,hy-1.7],[hx+1.8,hy+1.4],[hx+.15,hy+2.6],[hx-1.5,hy+1.4]]);P('rgba(255,240,190,.35)',[[hx-1.9,hy-1.7],[hx+.15,hy-1.7],[hx+.15,hy+2.5],[hx-1.5,hy+1.4]]);
 Ln('#5e4518',.5,[hx+.15,hy-1.7],[hx+.15,hy+2.5]);E('#3a2410',hx-1,hy-.5,.75,.42);E('#3a2410',hx+1.35,hy-.5,.75,.42);E('#f2e6d0',hx-.85,hy-.55,.22,.16);E('#f2e6d0',hx+1.5,hy-.55,.22,.16);
 // الأيادي بأكمام حمر وأساور
 const arm=(a,b,c)=>{Ln(rd,2,...(c?[a,c,b]:[a,b]));E(gd,b[0],b[1]+.6,.7,.45);E('#c99a6a',b[0],b[1],.65,.65)};
 if(pose==='c'){const u=Math.sin(ph)>0;arm([-2.5,-13.6],[-4.8,u?-21.5:-18.5],[-4.6,-16.5]);arm([2.5,-13.6],[4.8,u?-18.5:-21.5],[4.6,-16.5])}
 else if(pose==='k'){const th=Math.sin(t*2.2+i)>.1,uh=th?hy-4.6:hy-1.2;arm([-2+bend,-13.5],[hx-1,uh],[-4.8+bend,-17.2]);arm([2+bend,-13.5],[hx+1.2,uh],[5+bend,-17.2]);
  for(let j=0;j<8;j++){const f=(t*.85+i*.37+j*.125)%1;g.globalAlpha=Math.max(0,1-f*1.1);E(j%3?'#8f6535':'#b8925a',hx+(j%4-1.5)*1.6+Math.sin(j*5+f*5)*1.4*f,hy-4+f*22,1.25-f*.4,1-f*.3)}
  g.globalAlpha=.35;E('#a07a48',bend*.5,-.6,7+Math.sin(t*3+i)*.8,1.9);g.globalAlpha=1}
 else{const s2=Math.sin(ph*1.3)*1.2;arm([-2.6,-13.6],[-3.6-s2,-6.2]);arm([2.6,-13.6],[3.6+s2,-6.2])}
 g.restore()}
/* رجل العرضة: kind r صف، s يلعب بالسيف بالنص، d طبّال، h الشيخ */
function ardMan(x,y,t,kind,i,dir){const k=1.3,bt=t*1.8+(kind==='r'?0:i*.5),wh='#f4f1e8',sk='#c99a6a',sw=Math.sin(bt*Math.PI)*1.1,jp=kind==='s'?Math.abs(Math.sin(bt*Math.PI))*3.2:0;
 g.save();g.translate(x+(kind==='r'?sw*.8:0),y);g.scale(dir*k,k);shadow(0,0,5.6,1.5);g.translate(0,-jp);
 P(wh,[[-2.9,-15],[2.9,-15],[4.3,0],[-4.3,0]]);P('rgba(120,110,90,.22)',[[1,-15],[2.9,-15],[4.3,0],[2,0]]);
 if(kind==='h'){P('#5a3a1e',[[-3.6,-15.2],[-.6,-15.2],[-1.4,0],[-4.8,0]]);P('#5a3a1e',[[.6,-15.2],[3.6,-15.2],[4.8,0],[1.4,0]]);Ln('#e3b54d',.6,[-.6,-15.2],[-1.4,0]);Ln('#e3b54d',.6,[.6,-15.2],[1.4,0])}
 P('#c8332b',[[-3.5,-19.6],[3.5,-19.6],[4.4,-13.6],[2.4,-14.6],[-2.4,-14.6],[-4.4,-13.6]]);E(sk,0,-17.3,2.4,2.7);E('#2a1a10',0,-15.9,1.5,.8);
 E('#c8332b',0,-19.7,3.5,1.7);for(const q of[-2,0,2])E('#f4f1e8',q,-19.9,.45,.45);Ln('#111',.9,[-3.2,-20.2],[3.2,-20.2]);
 const hand=(a,b)=>{Ln(wh,1.9,a,b);E(sk,b[0],b[1],.65,.65)},sword=(h,ang,len)=>{const ex=h[0]+Math.cos(ang)*len,ey=h[1]+Math.sin(ang)*len;Ln('#dfe4ea',.9,h,[ex,ey]);Ln('#e3b54d',1.2,[h[0]-Math.sin(ang)*1.2,h[1]+Math.cos(ang)*1.2],[h[0]+Math.sin(ang)*1.2,h[1]-Math.cos(ang)*1.2])};
 if(kind==='r'){const up=Math.sin(bt*Math.PI)>0,h=up?[3.8,-21]:[3.6,-17];hand([2.5,-13.6],h);sword(h,up?-1.5:-2.3,9);hand([-2.5,-13.6],[-3.4,-7])}
 else if(kind==='s'){const an=t*5+i*2,h=[Math.cos(an)*2.5,-22+Math.sin(an)*1];hand([2.5,-13.6],h);sword(h,an+Math.PI*.15,10);hand([-2.5,-13.6],[-5,-16+Math.sin(bt*Math.PI)*2])}
 else if(kind==='d'){E('#8a5a2a',-3.8,-11,3.9,3.9);E('#ead6aa',-3.8,-11,3.3,3.3);hand([-2.5,-13.6],[-5.6,-11]);const hit=Math.sin(bt*Math.PI*2)>0;hand([2.5,-13.6],hit?[-2.2,-11.5]:[1.8,-15])}
 else{const h=[3.6,-21.5];hand([2.5,-13.6],h);sword(h,-1.45+Math.sin(bt*Math.PI)*.15,10);hand([-2.5,-13.6],[-3.2,-7.5])}
 g.restore()}
const ARD_L=(()=>{const l=[];for(let j=0;j<5;j++){l.push({k:'r',x:116-j*2,y:150+j*13,d:1,i:j});l.push({k:'r',x:290+j*2,y:150+j*13,d:-1,i:j})}
 [[150,145],[203,141],[256,145]].forEach(([x,y],j)=>l.push({k:'d',x,y,d:j<1?1:-1,i:j}));[[186,174],[222,174]].forEach(([x,y],j)=>l.push({k:'s',x,y,d:j?-1:1,i:j}));
 l.push({k:'h',x:204,y:194,d:1,i:0});[162,183,204,225,246].forEach((x,j)=>l.push({k:'w',x,y:212,d:1,i:j}));return l})();
function drawHarem(t){const me=G.me;if(!me)return;let m='';try{m=hrmMode()}catch(e){}
 const ak=hrmArd()[0];hrmSound(m==='ard'?{[ak]:.85,hareem:.28}:m==='cheer'||m==='win'?{hareem:.7}:{});hrmChip(m==='win'||m==='ard');
 const wm=m==='ard'?'':m;if(wm)HRM.mode=wm;
 const dt=Math.min(.1,t-(HRM.t||t));HRM.t=t;HRM.pos=Math.max(0,Math.min(1,HRM.pos+(wm?1:-1)*dt/3));HRM.apos=Math.max(0,Math.min(1,HRM.apos+(m==='ard'?1:-1)*dt/1.5));
 if(cam.z<.1)return;const h=home(G.uid);if(!h)return;const bx=h.x-OX,by=h.y-OY,mode=HRM.mode;
 if(HRM.pos>0){const out=wm&&HRM.pos>=1;
  for(let i=0;i<6;i++){const d0=Math.max(0,Math.min(1,HRM.pos*1.6-i*.12)),tx=[120,144,168,240,264,288][i],ty=162+(i%2)*7,x=203+(tx-203)*d0,y=146+(ty-146)*d0;
   if(d0<=0)continue;g.globalAlpha=Math.min(1,d0*3);woman(bx+x,by+y,out?(mode==='lose'?'k':'c'):'w',t,i,out?1:(wm?(tx<203?-1:1):(tx<203?1:-1)),mode==='lose');g.globalAlpha=1}}
 if(HRM.apos>0){g.globalAlpha=HRM.apos;for(const q of ARD_L.slice().sort((a,b)=>a.y-b.y)){if(q.k==='w')woman(bx+q.x,by+q.y,'c',t*.7,q.i,1,false,true);else ardMan(bx+q.x,by+q.y,t,q.k,q.i,q.d)}g.globalAlpha=1}}
