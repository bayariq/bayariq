/* ===== الحريم: يطلعن من عند خيمة الشيخ يرفعن المعنويات لما يطلع الجيش، ويستقبلنه إذا رجع منتصر، ويبكين إذا انكسر ===== */
const HRM={pos:0,buf:null,src:null,gain:null,load:false,mode:''},HRM_GO=600000,HRM_LOSE=60000;
const hrmReal=h=>h*3.6e6/(G.season.scale||1); // ساعات اللعبة إلى ملي ثانية حقيقية
function hrmMode(){const me=G.me;if(!me)return'';let go=false,win=false,lose=false;
 for(const a of G.att||[])if(a.kind==='go'&&a.from===me&&a.dep!==undefined&&hrmReal(G.now-a.dep)<HRM_GO)go=true;
 for(const r of me.ret||[]){if(!r.rp)continue;const f=(G.now-r.dep)/((r.at-r.dep)||1);if(r.rp.w&&f>=.8&&f<1)win=true;if(!r.rp.w&&hrmReal(G.now-r.dep)<HRM_LOSE)lose=true}
 return lose?'lose':go||win?'cheer':''}
function hrmLoad(){if(HRM.load||!FX.ctx)return;HRM.load=true;fetch('snd/hareem.mp3').then(r=>r.arrayBuffer()).then(b=>FX.ctx.decodeAudioData(b)).then(d=>{HRM.buf=d}).catch(()=>{HRM.load=false})}
function hrmSound(on){const x=FX.ctx;if(!x)return;
 if(on){if(HRM.src)return;hrmLoad();if(!HRM.buf||x.state!=='running')return;const s=x.createBufferSource(),gn=x.createGain();s.buffer=HRM.buf;s.loop=true;gn.gain.setValueAtTime(.0001,x.currentTime);gn.gain.exponentialRampToValueAtTime(.7,x.currentTime+1.5);s.connect(gn);gn.connect(x.destination);s.start();HRM.src=s;HRM.gain=gn}
 else if(HRM.src){const s=HRM.src,gn=HRM.gain,t=x.currentTime;HRM.src=null;try{gn.gain.cancelScheduledValues(t);gn.gain.setValueAtTime(gn.gain.value,t);gn.gain.exponentialRampToValueAtTime(.0001,t+1.5);s.stop(t+1.6)}catch(e){}}}
/* امرأة بثوب بدوي أحمر مطرّز وشيلة وبرقع. pose: w يمشي، c يهزّج، k يبكي ويكب التراب */
const HRM_C=[['#b3241d','#7e1410','#e3b54d'],['#a51f2c','#741420','#e8c062'],['#bf2f1f','#861b10','#d9a843']];
function woman(x,y,pose,t,i,dir){const k=1.3,bl='#121010',[rd,dk,gd]=HRM_C[i%3],ph=t*6+i*1.7;g.save();g.translate(x,y);g.scale(dir*k,k);
 const bob=pose==='c'?Math.abs(Math.sin(ph))*1.4:pose==='w'?Math.abs(Math.sin(ph*1.3))*.8:0,bend=pose==='k'?2.2:0,sw=pose==='c'?Math.sin(ph)*.9:pose==='w'?Math.sin(ph*1.3)*.6:0;
 shadow(0,0,6.6,1.7);g.translate(0,-bob);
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
function drawHarem(t){const me=G.me;if(!me)return;let m='';try{m=hrmMode()}catch(e){}
 hrmSound(m==='cheer');if(m)HRM.mode=m;
 const dt=Math.min(.1,t-(HRM.t||t));HRM.t=t;HRM.pos=Math.max(0,Math.min(1,HRM.pos+(m?1:-1)*dt/3));
 if(HRM.pos<=0||cam.z<.1)return;const h=home(G.uid);if(!h)return;const bx=h.x-OX,by=h.y-OY,mode=HRM.mode;
 const out=m&&HRM.pos>=1,n=6;
 for(let i=0;i<n;i++){const d0=Math.max(0,Math.min(1,HRM.pos*1.6-i*.12)),tx=[120,144,168,240,264,288][i],ty=162+(i%2)*7,x=203+(tx-203)*d0,y=146+(ty-146)*d0;
  if(d0<=0)continue;g.globalAlpha=Math.min(1,d0*3);woman(bx+x,by+y,out?(mode==='lose'?'k':'c'):'w',t,i,out?1:(m?(tx<203?-1:1):(tx<203?1:-1)));g.globalAlpha=1}}
