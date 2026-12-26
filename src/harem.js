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
/* امرأة ببرقع. pose: w يمشي، c يهزّج، k يبكي ويكب التراب */
function woman(x,y,pose,t,i,dir){const k=1.15,bl='#141212',rd='#a8231c',ph=t*6+i*1.7;g.save();g.translate(x,y);g.scale(dir*k,k);
 const bob=pose==='c'?Math.abs(Math.sin(ph))*1.4:pose==='w'?Math.abs(Math.sin(ph*1.3))*.8:0,bend=pose==='k'?2.2:0;
 shadow(0,0,5.6,1.5);g.translate(0,-bob);
 P(rd,[[-3+bend*.4,-15],[3+bend,-15],[5.4,0],[-5.4,0]]);P('rgba(60,0,0,.28)',[[1+bend,-15],[3+bend,-15],[5.4,0],[2.6,0]]);B('#e0b04a',-5.3,-2.4,10.6,1.3,.4);for(let q=-4;q<=4;q+=2)E(q%4?'#f4ead2':'#2a5a3c',q,-1.75,.45,.45);Ln('#e0b04a',.7,[bend*.6,-14.6],[bend*.4,-8.5]);for(let q=0;q<3;q++)E('#f4ead2',bend*.55,-13.4+q*1.9,.4,.4);P(bl,[[-3.4+bend*.4,-16.4],[3.6+bend,-16.4],[4.2+bend,-11.5],[-4+bend*.4,-11.5]]);
 const hx=bend,hy=-17.6+bend*.6;E(bl,hx,hy,3.3,3.5);B('#a8853a',hx-1.9,hy-1.6,4.4,3.4,.9);Ln('#6b5320',.5,[hx+.3,hy-1.6],[hx+.3,hy+1.8]);E('#d2a273',hx-.7,hy-.4,.55,.32);E('#d2a273',hx+1.3,hy-.4,.55,.32);
 if(pose==='c'){const u=Math.sin(ph)>0;Ln(rd,1.7,[-2.6,-13.5],[-4.6,u?-21:-18]);Ln(rd,1.7,[2.6,-13.5],[4.6,u?-18:-21])}
 else if(pose==='k'){const th=Math.sin(t*2.2+i)>.1,uh=th?hy-4.6:hy-1.2;
  Ln(rd,1.8,[-2+bend,-13.5],[-4.6+bend,-17.2],[hx-1,uh]);Ln(rd,1.8,[2+bend,-13.5],[4.8+bend,-17.2],[hx+1.2,uh]);
  for(let j=0;j<8;j++){const f=(t*.85+i*.37+j*.125)%1;g.globalAlpha=Math.max(0,1-f*1.1);E(j%3?'#8f6535':'#b8925a',hx+(j%4-1.5)*1.6+Math.sin(j*5+f*5)*1.4*f,hy-4+f*22,1.25-f*.4,1-f*.3)}
  g.globalAlpha=.35;E('#a07a48',bend*.5,-.6,6.5+Math.sin(t*3+i)*.8,1.8);g.globalAlpha=1}
 else{const s=Math.sin(ph*1.3)*1.2;Ln(rd,1.7,[-2.6,-13.5],[-3.4-s,-6]);Ln(rd,1.7,[2.6,-13.5],[3.4+s,-6])}
 g.restore()}
function drawHarem(t){const me=G.me;if(!me)return;let m='';try{m=hrmMode()}catch(e){}
 hrmSound(m==='cheer');if(m)HRM.mode=m;
 const dt=Math.min(.1,t-(HRM.t||t));HRM.t=t;HRM.pos=Math.max(0,Math.min(1,HRM.pos+(m?1:-1)*dt/3));
 if(HRM.pos<=0||cam.z<.1)return;const h=home(G.uid);if(!h)return;const bx=h.x-OX,by=h.y-OY,mode=HRM.mode;
 const out=m&&HRM.pos>=1,n=6;
 for(let i=0;i<n;i++){const d0=Math.max(0,Math.min(1,HRM.pos*1.6-i*.12)),tx=[124,146,168,240,262,284][i],ty=162+(i%2)*7,x=203+(tx-203)*d0,y=146+(ty-146)*d0;
  if(d0<=0)continue;g.globalAlpha=Math.min(1,d0*3);woman(bx+x,by+y,out?(mode==='lose'?'k':'c'):'w',t,i,out?1:(m?(tx<203?-1:1):(tx<203?1:-1)));g.globalAlpha=1}}
