
/* ===== رسم المخيم: بيت شعر، منجم، إبل بعددها الحقيقي، خيام الجنود والعشاء ===== */
const VW=400,TAU=Math.PI*2;
const hash=(id,k)=>{const s=Math.sin((+id%100003)*12.9898+k*78.233)*43758.5453;return s-Math.floor(s)};
let g=null,selC=0,selF=null,HIT=[],FLAGHIT=[],BOX={};
const SPR=new Map(),POSM=new Map();
(function(){const st=document.createElement('style');
 st.textContent='.chip{position:absolute;left:0;top:0;padding:1px 7px;min-height:28px;font-size:.8rem;line-height:1.4;background:#2a1c10;color:#f5e3bd;border:1.5px solid #f5e3bd;border-radius:6px;box-shadow:0 1px 3px rgba(0,0,0,.45);white-space:nowrap}.chip.sel{background:var(--acc);color:var(--accfg)}.chip.can{border-color:#7bd88f}.chip i{display:block;height:4px;margin:1px -3px 2px;background:#5b4630;border-radius:2px;overflow:hidden}.chip i u{display:block;height:100%;background:#ffd36a}.chip.bld{border-color:#ffd36a}'
 +'.ccard .big{display:flex;align-items:center;gap:8px}.ccard .big .bar{flex:1;height:12px;border-radius:6px}.ccard .big b{min-width:64px}.ccard .sp .bar i{background:#d9a520}';document.head.appendChild(st)})();
/* ---- أدوات ---- */
const P=(col,pts,close=true)=>{g.beginPath();pts.forEach((p,i)=>i?(p.length===4?g.quadraticCurveTo(...p):p.length===6?g.bezierCurveTo(...p):g.lineTo(p[0],p[1])):g.moveTo(p[0],p[1]));if(close){g.closePath();g.fillStyle=col;g.fill()}else{g.strokeStyle=col;g.stroke()}};
const E=(col,x,y,a,b,r=0)=>{g.fillStyle=col;g.beginPath();g.ellipse(x,y,a,b,r,0,TAU);g.fill()};
const B=(col,x,y,w,h,r=0)=>{g.fillStyle=col;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
const Ln=(col,w,...pts)=>{g.lineWidth=w;g.lineCap='round';g.lineJoin='round';P(col,pts,false)};
const shadow=(x,y,a,b)=>E('rgba(84,44,14,.26)',x,y,a,b);
const mix=(h,a,d)=>{const n=parseInt(h.slice(1),16),f=s=>Math.round(((n>>s)&255)*(1-a)+((parseInt(d.slice(1),16)>>s)&255)*a);return'rgb('+f(16)+','+f(8)+','+f(0)+')'};
function sprite(key,w,h,ox,oy,fn){let s=SPR.get(key);if(!s){const K=3,cn=document.createElement('canvas');cn.width=Math.ceil(w*K);cn.height=Math.ceil(h*K);const o=g;g=cn.getContext('2d');g.scale(K,K);g.translate(ox,oy);fn();g=o;s={cn,w,h,ox,oy};SPR.set(key,s)}return s}
const put=(s,x,y,k=1,flip)=>{g.save();g.translate(x,y);g.scale(flip?-k:k,k);g.drawImage(s.cn,-s.ox,-s.oy,s.w,s.h);g.restore()};
function flag(x,y,t,col,h=26){Ln('#4a2f18',1.6,[x,y],[x,y-h]);const w=i=>Math.sin(t*4+i*.9)*1.6;P(col,[[x,y-h],[x+6,y-h+w(1),x+14,y-h+w(2)],[x+14,y-h+8+w(2)],[x+6,y-h+9+w(1),x,y-h+9]])}
/* ---- بيارق الفوز بالمزاين: صف قدام خيمة الشيخ، بيرق لكل متن فايز (أحسن مركز له) ---- */
const BIRQ=['#0b7a43','#1c56b0','#b02020'],BIRQ_N=['١','٢','٣'];
function flagWins(p){return (p.camels||[]).filter(c=>c.sash).sort((a,b)=>a.sash.r-b.sash.r||(b.sash.s||b.q)-(a.sash.s||a.q)).slice(0,8)}
function flagSpots(p){const w=flagWins(p),n=w.length;if(!n)return[];const sp=n>1?Math.min(34,240/(n-1)):0,x0=203-sp*(n-1)/2;return w.map((c,i)=>({cid:c.id,r:c.sash.r,x:x0+sp*i,y:118}))}
function drawBirq(x,gy,t,col,num){Ln('#4a2f18',2.6,[x,gy],[x,gy-46]);E('#e9b93b',x,gy-48.5,2.3,2.3);const wv=i=>Math.sin(t*4+x*.3+i*.9)*1.8;
 P(col,[[x,gy-46],[x+15,gy-45+wv(1),x+27,gy-44+wv(2)],[x+27,gy-29+wv(2)],[x+15,gy-30+wv(1),x,gy-31]]);
 for(let i=0;i<5;i++)Ln('#e9b93b',1,[x+2.5+i*5.8,gy-28.4+wv(2)],[x+2.5+i*5.8,gy-24.6+wv(2)]);
 g.save();g.fillStyle='#f3c63f';g.font='bold 12px sans-serif';g.textAlign='center';g.fillText(num,x+13.5,gy-33.5+wv(1));g.restore()}
/* ---- الناقة ---- */
const SIZE=[.46,.6,.72,.84,.94,1];
function drawCamel(col,male,st,sp,pose,fr,sash,wsm){const pal=PAL[col],b=pal[0],hl=pal[1],sh=pal[2],dk=mix(sh,.35,'#1a100a'),stud=male&&st>=3,young=st<2;
 const wool=col==='وضح'?'#b99a63':col==='مجاهيم'?'#7a5a42':mix(sh,.3,'#1a100a');
 if(pose==='sit'){shadow(0,0,20,3.5)}else shadow(0,0,17,3.2);
 const up=pose==='sit'?-9:-27,sw=pose==='walk'?[3.4,0,-3.4,0][fr]:0,leg=(x,s,c)=>{if(pose==='sit')return;Ln(c,young?2.8:3.1,[x,up+3],[x+s*.5,up/2+1],[x+s,-1.2]);E(dk,x+s+.5,-.8,2.2,1.2);E(c,x+s*.5,up/2+1,2,2.1)};
 leg(-10,-sw,sh);leg(9,sw,sh);
 if(pose==='sit'){E(sh,-9,-2.6,8,2.8);E(sh,9,-2.6,8,2.8)}
 Ln(sh,1.6,[-15.5,up-3],[-18.5,up+2,-17.5,up+9]);E(dk,-17.5,up+9.5,1.2,2);
 // الرقبة والرأس
 const gz=pose==='graze',hx=gz?27:26,hy=gz?-5:up-(stud?18:17),nw=stud?8:5.4;
 g.lineCap='round';
 const neck=(c,w)=>{g.lineWidth=w;P(c,gz?[[11,up-1],[21,up+6,hx-2,hy-3]]:[[11,up],[21,up+6,21.5,up-6],[22,up-13,hx-2,hy+1]],false)};
 neck(b,nw);if(!gz){g.lineWidth=1.5;P(hl,[[19.6,up-6],[20,up-12,hx-4,hy+1]],false)}
 if(stud){g.lineWidth=3.4;P(wool,gz?[[13,up+3],[20,up+9,hx-5,hy-1]]:[[14,up+4],[23.5,up+6,24.4,up-5],[24.6,up-9,hx-.5,hy+5]],false)}
 // الجسم والسنام
 const hp=stud?20:young?9:13;
 P(b,[[-16,up-1],[-16,up-9,-9,up-8.5],[-5,up-9,stud?-5:-3,up-7-hp,1,up-7.5-hp],[stud?7:5,up-7-hp,7,up-9,11,up-7.5],[16,up-6,15,up+1],[13,up+7,4,up+6.5],[-12,up+8,-16,up-1]]);
 P(sh,[[-15.4,up+1],[-10,up+8,4,up+6.5],[13,up+7,15,up+1],[8,up+4.2,0,up+3.8],[-10,up+4,-15.4,up+1]]);
 P(hl,[[-5,up-8.6],[-3.5,up-7-hp,.6,up-6.8-hp],[-1.4,up-10,-1.6,up-6.5]]);
 if(stud)P(wool,[[-2.2,up-4.5-hp],[0,up-9.5-hp,3.5,up-5.5-hp],[4.6,up-1-hp,5,up+2-hp],[1,up-2.5-hp,-3,up+1-hp]]);
 leg(-12,sw,b);leg(11.5,-sw,b);if(pose==='sit'){E(b,-11,-1.8,7.5,2.4);E(b,11,-1.8,7.5,2.4)}
 // الرأس
 const ang=gz?.75:.12;g.save();g.translate(hx,hy);g.rotate(ang);E(b,0,0,stud?5:4.3,stud?3.7:3.1);E(b,5,1.2,3.8,2.4);E(hl,5.6,.2,2.4,1);E(dk,8,1.4,1,.8);E('#1a100a',1.4,-.9,.9,.9);E(sh,-2.8,-3.1,1.2,2,-.5);Ln(dk,.6,[4.6,2.8],[8,2.7]);if(stud)E(wool,-2.2,-3,2.6,1.6,-.3);g.restore();
 if(sp){ // زينة الفردية
  P('#b8261e',[[-7,up-8.2],[1,up-5.5,9,up-8],[10.5,up+3],[0,up+6,-8.5,up+3]]);P('#e9b93b',[[-8.4,up+.6],[0,up+3.6,10.4,up+.6],[10.6,up+3],[0,up+6,-8.6,up+3]]);
  for(let i=-7;i<=9;i+=3.2){Ln('#e9b93b',.9,[i,up+4.2],[i,up+7.6]);E('#b8261e',i,up+8.2,1,1.2)}E('#f7e3a0',1,up-1.6,2,2);
  if(!gz){Ln('#e9b93b',1.7,[17.5,up-4],[24.8,up-4.5]);E('#b8261e',21.5,up-1.4,1.5,2.2)}Ln('#e9b93b',1.1,[hx+2.4,hy-2.6],[hx+3,hy+3.4]);
  g.save();g.translate(1,up-13-hp);g.fillStyle='#ffd23f';g.strokeStyle='#7a4d05';g.lineWidth=.9;g.beginPath();for(let i=0;i<10;i++){const r=i%2?2:4.7,a=-Math.PI/2+i*Math.PI/5;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.closePath();g.fill();g.stroke();g.restore()}
 if(sash)drawSash(up,gz,nw,SASH[sash-1]);if(wsm)wBrand(wsm,up,gz,hx,hy,ang,b)}
/* وشاح المزاين: قماش عريض بحواشي ذهبية، من الرقبة على الصدر والجنب */
const SASH=['#0b7a43','#1c56b0','#7b2c94']; // الأول أخضر، الثاني أزرق، الثالث بنفسجي
function drawSash(up,gz,nw,col){const band=(c,w)=>{g.lineWidth=w;g.lineCap='butt';P(c,[[4.5,up-8.6],[9,up-1,16.4,up+5.5]],false)};band('#f3c63f',9.6);band(col,6.8);
 if(!gz){g.lineCap='butt';g.lineWidth=7;P('#f3c63f',[[20.6-nw/2-1,up-5.5],[21.4,up-2.2,22+nw/2+1.2,up-5.2]],false);g.lineWidth=4.6;P(col,[[20.6-nw/2-1,up-5.5],[21.4,up-2.2,22+nw/2+1.2,up-5.2]],false)}
 P('#f3c63f',[[12.6,up+2.6],[19.4,up+2.6],[20,up+13.2],[12,up+13.2]]);P(col,[[13.8,up+2.6],[18.2,up+2.6],[18.7,up+11.8],[13.3,up+11.8]]);for(let i=0;i<5;i++)Ln('#f3c63f',1,[12.6+i*1.75,up+13],[12.6+i*1.75,up+15.8]);E('#f3c63f',16,up+6.2,2.5,2.5);E('#fff6d2',16,up+6.2,1.3,1.3)}
function camelSp(k,st,pose,fr,wsm){const male=k.sex==='m',wk=wsm?wKey(wsm):'';return sprite(['c',k.color,male&&st>=3?1:0,st,k.sp?1:0,pose,fr,k.sash?k.sash.r:0,wk].join(),76,74,32,68,()=>drawCamel(k.color,male,st,k.sp,pose,fr,k.sash?k.sash.r:0,wk?wsm:null))}
function sheepDraw(){shadow(0,0,7,1.6);[-3.5,-1.5,2.5,4].forEach(x=>Ln('#3a2a22',1.2,[x,-4],[x,-.6]));E('#e6dcc6',0,-6,7,4.4);[[-4,-7.5],[-1,-8.8],[2.4,-8.2],[4.6,-6.4],[-5.5,-5]].forEach(q=>E('#faf5e9',q[0],q[1],2.7,2.4));E('#3a2a22',7.4,-7.6,2.5,2);E('#3a2a22',5.8,-9,1.3,.8,.4)}
/* ---- الناس ---- */
function man(o){const w=o.f?1.6:0;shadow(0,0,5.5,1.5);if(o.sit){E(o.robe,0,-3.2,5.4,3.6);E(mix('#f3efe6',.25,'#8a7a60'),2.5,-1.6,4,1.8)}else{Ln('#5b3a1e',1.6,[-1.8,-4],[-1.8-w*.6,-.6]);Ln('#5b3a1e',1.6,[1.8,-4],[1.8+w*.6,-.6]);P(o.robe,[[-3,-14],[3,-14],[4.6,-3],[-4.6,-3]]);P('rgba(90,60,20,.18)',[[1,-14],[3,-14],[4.6,-3],[2,-3]])}
 const y=o.sit?-6.5:-14;if(o.belt&&!o.sit)B(o.belt,-3.7,-9.4,7.4,1.6);if(o.bisht){P(o.bisht,[[-3.2,-14],[-1,-14],[-2,-3],[-5.4,-3]]);P(o.bisht,[[3.2,-14],[1,-14],[2,-3],[5.4,-3]]);Ln('#d9b24a',.7,[-1,-14],[-2,-3]);Ln('#d9b24a',.7,[1,-14],[2,-3]);if(o.trim2){Ln('#d9b24a',.7,[-1.9,-13.6],[-2.8,-3.4]);Ln('#d9b24a',.7,[1.9,-13.6],[2.8,-3.4])}}
 if(o.sash&&!o.sit)P(o.sash,[[-3,-13.8],[-.2,-13.8],[4.4,-3.2],[1.6,-3.2]]);
 if(o.dagger&&!o.sit){B('#e9b93b',-.8,-8.8,1.6,2.4,.6);P('#dfe3e6',[[-1.2,-6.4],[1.2,-6.4],[0,-1.6]])}
 E(o.face||'#c98f5f',0,y-2.6,2.5,2.7);P('#2a1c10',[[-1.9,y-1.8],[0,y+1.2,1.9,y-1.8]]);P(o.head,[[-3.4,y+.6],[-3.6,y-6.4,0,y-6.4],[3.6,y-6.4,3.4,y+.6],[2.2,y-3.6],[-2.2,y-3.6]]);B(o.agal||'#1a120b',-2.9,y-5,5.8,1.1,.5);
 if(o.it==='spear'){Ln('#5b3a1e',1.2,[6,-1],[6,-22]);P('#dfe3e6',[[4.8,-21],[7.2,-21],[6,-26]])}
 if(o.it==='bow'){g.lineWidth=1.3;P('#5b3a1e',[[5,-17],[10,-10,5,-3]],false);Ln('#efe6d2',.5,[5,-17],[5,-3])}
 if(o.it==='stick'){Ln('#6b4a2a',1.3,[6,0],[6,-15]);E('#c9a24a',6,-15.5,1.4,1.2)}
 if(o.it==='glass'){Ln('#b58a2e',1.6,[3,-13],[8,-15])}
 if(o.it==='hammer'){const a=o.f?-1:.35;g.save();g.translate(3,-11);g.rotate(a);Ln('#5b3a1e',1.3,[0,0],[8,0]);B('#6d7378',6.6,-2.6,3,5.2,.6);g.restore()}
 if(o.it==='pick'){const a=o.f?-1.1:.2;g.save();g.translate(3,-11);g.rotate(a);Ln('#5b3a1e',1.3,[0,0],[9,0]);g.lineWidth=1.7;P('#7b8288',[[8,-5],[11,0,8,5]],false);g.restore()}}
const manSp=(key,o)=>sprite('m'+key+(o.f||0)+(o.sit?'s':''),34,38,14,32,()=>man(o));
const SO={mush:{robe:'#f3efe6',head:'#b8392e',it:'spear'},ram:{robe:'#dfe8d0',head:'#e9e2cf',it:'bow',belt:'#2f7d3a'},tal:{robe:'#a5855a',head:'#7a5a3a',it:'glass'},haj:{robe:'#f3efe6',head:'#b8392e',it:'spear'},fur:{robe:'#f3efe6',head:'#f3efe6',it:'spear'}};
function horse(f){shadow(0,0,14,2.6);const b='#6b4023',d='#472712';[[-9,1],[8,-1],[-7,-1],[10,1]].forEach((l,i)=>Ln(i<2?d:b,2.3,[l[0],-13],[l[0]+(f?l[1]*2:0),-.8]));g.lineWidth=3;P(d,[[-12,-17],[-17,-14,-15,-6]],false);E(b,0,-16,12.5,5.6);g.lineWidth=6;P(b,[[9,-18],[14,-22,15,-28]],false);g.lineWidth=2;P(d,[[8,-21],[11,-26,13,-31]],false);E(b,18,-29,5,2.7,.45);E('#111',17,-30,.7,.7);B('#b8392e',-5,-22,9,6,2)}
function soldierSp(tp,fc,f,sit){const o={...SO[tp],belt:SO[tp].belt||fc,f,sit};
 if(sit||(tp!=='haj'&&tp!=='fur'))return manSp(tp+fc,sit?{...o,it:0}:o);
 return sprite('r'+tp+fc+f,60,74,26,66,()=>{g.save();if(tp==='fur')horse(f);else{g.scale(.82,.82);drawCamel('شعل',false,5,false,'walk',f?0:1)}g.restore();g.save();g.translate(0,tp==='fur'?-16:-28);const s=g.globalAlpha;g.beginPath();g.rect(-20,-40,44,37);g.clip();man({...o,f:0});g.restore()})}
/* ---- المباني ---- */
const roof=(x,y,w,h,n,a,bands)=>{ // سقف بيت شعر: قمم عند الأعمدة وارتخاء بينها
 const L=x-w/2,s=w/(n-1),top=y-h,fr=y-h*.44;const ridge=[[L+10,fr-h*.2]];for(let i=0;i<n;i++){const px=L+8+i*(w-16)/(n-1),e=i===0||i===n-1;if(i)ridge.push([px-(w-16)/(n-1)/2,top+h*(e||i===1?.2:.15),px,e?top+h*.2:top]);else ridge[0]=[px,top+h*.2]}
 const front=[[x+w/2+9,fr+4]];for(let i=n-1;i>0;i--){front.push([L-9+(i-.5)*(w+18)/(n-1),fr+(i%2?7:6),L-9+(i-1)*(w+18)/(n-1),fr+(i===1?4:1)])}
 P(a,[...ridge,...front]);g.save();g.beginPath();[...ridge,...front].forEach((p,i)=>i?(p.length===4?g.quadraticCurveTo(...p):g.lineTo(...p)):g.moveTo(...p));g.closePath();g.clip();
 bands.forEach((b,i)=>{g.lineWidth=b[1];const yy=top+h*b[2];P(b[0],[[L-12,yy+8],[x,yy-2,x+w/2+12,yy+8]],false)});
 const gr=g.createLinearGradient(0,top,0,fr+6);gr.addColorStop(0,'rgba(255,225,180,.20)');gr.addColorStop(.5,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.35)');g.fillStyle=gr;g.fillRect(L-14,top-4,w+28,h);
 for(let i=0;i<n;i++){const px=L+8+i*(w-16)/(n-1);g.lineWidth=2;P('rgba(0,0,0,.22)',[[px,top],[L-9+i*(w+18)/(n-1),fr+6]],false)}g.restore();return{L,fr,top}};
function beit(x,y,lv,t,fc){const w=118+lv*7,h=58+lv*1.8,n=4+Math.floor(lv/3),fr=y-h*.44;
 shadow(x,y+3,w/2+16,9);
 // الداخل
 P('#2b1a12',[[x-w/2+4,fr-2],[x+w/2-4,fr-2],[x+w/2-2,y],[x-w/2+2,y]]);
 for(let i=0;i<Math.floor(w/14);i++)B(i%2?'#7d1f1a':'#c9a24a',x-w/2+6+i*14,fr+4,10,5);
 P('#a32a22',[[x-w/2+12,y-9],[x+w/2-12,y-9],[x+w/2-5,y+1],[x-w/2+5,y+1]]);P('#d9b24a',[[x-w/2+14,y-6.6],[x+w/2-14,y-6.6],[x+w/2-13,y-5.2],[x-w/2+13,y-5.2]]);
 [[-.36,'#c23b3b'],[-.22,'#2f6f5a'],[.22,'#2f6f5a'],[.36,'#c23b3b']].forEach(c=>{B(c[1],x+w*c[0]-7,y-15,14,6,2.5);B('#e9d9b0',x+w*c[0]-1,y-15,2,6)});
 const r=roof(x,y,w,h,n,'#211a17',[['#efe6d2',2.6,.13],['#8f2a22',4,.24],['#efe6d2',1.4,.31],['#3a2f29',3,.4]].concat(lv>=5?[['#d9b24a',1.8,.37]]:[]));
 for(let i=0;i<n;i++){const px=r.L-5+i*(w+10)/(n-1);Ln('#7a5530',2.4,[px,fr+3],[px,y+3])}
 [[-1],[1]].forEach(([d])=>{Ln('#cbb083',.9,[x+d*(w/2+8),fr+4],[x+d*(w/2+27),y+6]);Ln('#cbb083',.9,[x+d*(w/2-8),r.top+h*.22],[x+d*(w/2+24),y-12]);E('#5b3a1e',x+d*(w/2+27),y+6,1.8,1.4);E('#5b3a1e',x+d*(w/2+24),y-12,1.8,1.4)});
 if(lv>=5)for(let i=0;i<n;i++){const px=r.L+8+i*(w-16)/(n-1);E('#e9b93b',px,r.top+h*(i===0||i===n-1||i===1?.2:.15)-1,1.9,1.9)}
 if(lv>=3&&fc){flag(x-w/2+12,r.fr+3,t,fc,20);flag(x+w/2-12,r.fr+3,t,fc,20)}
 if(lv>=8){P('#a32a22',[[x-15,y],[x+15,y],[x+25,y+12],[x-25,y+12]]);Ln('#d9b24a',1.2,[x-15,y],[x-25,y+12]);Ln('#d9b24a',1.2,[x+15,y],[x+25,y+12]);[-1,1].forEach(d=>{const px=x+d*(w/2-13);Ln('#5b3a1e',2,[px,y+2],[px,y-13]);E('rgba(255,211,106,.35)',px,y-16,5.5,5.5);E('#ffd36a',px,y-16,2.6,3)})}
 return{w,h}}
function fire(x,y,t){for(let i=0;i<7;i++)E(i%2?'#8d8272':'#6f6558',x+Math.cos(i/7*TAU)*8,y+Math.sin(i/7*TAU)*3.6,2.5,1.9);const f=Math.sin(t*9)*1.4;P('#e8641b',[[x-5,y],[x-5,y-7,x+f*.6,y-14-f],[x+6,y-7,x+5,y]]);P('#ffc83d',[[x-2.6,y],[x-2.4,y-4,x+f*.4,y-8-f*.6],[x+3,y-4,x+2.6,y]]);for(let i=0;i<3;i++){const a=(t*.35+i/3)%1;E('rgba(120,105,90,'+(.22*(1-a))+')',x+Math.sin(a*5+i)*5,y-14-a*26,2+a*5,2+a*4)}}
function dallah(x,y,k=1){g.save();g.translate(x,y);g.scale(k,k);P('#c9962c',[[-3,0],[-4.4,-4,-1.6,-6],[-2.2,-9,0,-10],[2.2,-9,1.6,-6],[4.4,-4,3,0]]);Ln('#c9962c',1.4,[2.4,-5],[6.4,-8.4]);g.lineWidth=1.1;P('#c9962c',[[-2.6,-7],[-6.4,-5,-3.4,-1.4]],false);E('#f1d27a',-1,-4,.8,2);g.restore()}
function mineArt(x,y,lv,t){const k=1+lv*.025,X=dx=>x+dx*k,Y=dy=>y+dy*k;shadow(x,y+2,56*k,8);
 P('#8a6f55',[[X(-54),Y(0)],[X(-48),Y(-26)],[X(-30),Y(-44)],[X(-18),Y(-66)],[X(2),Y(-74)],[X(18),Y(-58)],[X(34),Y(-46)],[X(46),Y(-22)],[X(54),Y(0)]]);
 P('#a88a6a',[[X(-48),Y(-26)],[X(-30),Y(-44)],[X(-18),Y(-66)],[X(2),Y(-74)],[X(-6),Y(-48)],[X(-22),Y(-32)],[X(-30),Y(-8)],[X(-54),Y(0)]]);
 P('#6d5642',[[X(2),Y(-74)],[X(18),Y(-58)],[X(34),Y(-46)],[X(46),Y(-22)],[X(54),Y(0)],[X(30),Y(0)],[X(24),Y(-28)],[X(8),Y(-44)]]);
 for(let i=0;i<3+lv*2;i++){const a=hash(i,1),b=hash(i,2),px=X(-36+a*72),py=Y(-12-b*(48-Math.abs(a-.5)*66)),tw=.55+.45*Math.sin(t*2.4+i*1.9);if(Math.abs(px-x)<17&&py>y-32)continue;P('#e0a91f',[[px-3,py],[px-.6,py-2.8],[px+3,py-1],[px+1.4,py+2.4]]);g.globalAlpha=tw;E('#fff2b0',px,py-.8,1.1,1.1);g.globalAlpha=1}
 P('#17100b',[[x-13,y],[x-13,y-20],[x-9,y-28,x,y-28],[x+9,y-28,x+13,y-20],[x+13,y]]);Ln('#8a5a2c',3.6,[x-14,y],[x-14,y-25]);Ln('#8a5a2c',3.6,[x+14,y],[x+14,y-25]);Ln('#a36d38',4.2,[x-18,y-26.5],[x+18,y-26.5]);E('#ffd36a',x+9,y-20,1.6,2);
 Ln('#5d4a38',1.2,[x-5,y-4],[x-12,y+20]);Ln('#5d4a38',1.2,[x+5,y-4],[x+12,y+20]);for(let i=0;i<5;i++)Ln('#7a5530',1.6,[x-7-i*1.3,y+1+i*4.4],[x+7+i*1.3,y+1+i*4.4]);
 const cy=y+6+6*Math.sin(t*.7);B('#4b5158',x-9,cy-9,18,9,2);for(let i=0;i<5;i++)E(i%2?'#ffd451':'#e0a91f',x-6+i*3,cy-9.5-(i%2)*1.6,2.5,2.1);E('#23272b',x-5.5,cy+.6,2.4,2.4);E('#23272b',x+5.5,cy+.6,2.4,2.4);
 const n=1+Math.floor((lv+1)/2);for(let i=0;i<n;i++){const s=manSp('mw'+(i%2),{robe:i%2?'#cdb78d':'#b79a6c',head:'#efe6d2',it:'pick',f:Math.floor(t*2.2+i*.7)%2});put(s,x+(i%2?1:-1)*(27+Math.floor(i/2)*10),y+6+(i%3)*4,.9,i%2===1)}}
function watch(x,y,lv,t,fc){const h=58+lv*3.4,stone=lv>=6,mud=lv>=3&&lv<6,base=stone?'#8f8a7d':mud?'#a87f52':'#b79c72',dark=stone?'#6f6a5e':mud?'#7d5c36':'#92774f',plat=stone?'#7d7668':mud?'#96754a':'#a98c60';shadow(x,y+1,19,5);P(base,[[x-13,y],[x-10,y-h],[x+10,y-h],[x+13,y]]);P(dark,[[x+3,y],[x+3,y-h],[x+10,y-h],[x+13,y]]);g.lineWidth=.8;for(let i=1;i<h/8;i++){Ln(stone?'rgba(50,45,38,.4)':'rgba(80,55,25,.35)',.8,[x-12.6+i*.35,y-i*8],[x+12.6-i*.35,y-i*8]);Ln(stone?'rgba(50,45,38,.35)':'rgba(80,55,25,.3)',.8,[x-6+(i%2)*6,y-i*8],[x-6+(i%2)*6,y-i*8+8])}
 if(stone)for(let i=1;i<h/12;i++)Ln('rgba(50,45,38,.3)',.8,[x-11.5+(i%2)*7,y-i*12],[x-4.5+(i%2)*7,y-i*12]);
 B(plat,x-14,y-h-5,28,7,1);if(lv>=9)B('#d9b24a',x-14,y-h-5,28,1.6,1);for(let i=0;i<4;i++)B(plat,x-14+i*7.6,y-h-11,5,7,1);P('#2a1c10',[[x-4,y],[x-4,y-11],[x,y-16,x+4,y-11],[x+4,y]]);B('#2a1c10',x-2,y-h*.62,4,8,2);if(lv>=6)put(manSp('wr'+fc,{...SO.ram,belt:fc}),x-3,y-h-4,.8);if(lv>=4)flag(x+8,y-h-9,t,fc,24);else Ln('#4a2f18',1.6,[x+8,y-h-9],[x+8,y-h-31])}
function palm(x,y,t,k=1){g.save();g.translate(x,y);g.scale(k,k);shadow(2,0,9,2.4);g.lineWidth=4;P('#7a5530',[[0,0],[3,-16,1,-32]],false);for(let i=1;i<7;i++)Ln('#5d3f22',1,[-1+i*.3,-i*4.6],[3.4+i*.2,-i*4.6-1]);const s=Math.sin(t*1.1+x)*1.6;[[-19,-26],[-15,-40],[-4,-47],[8,-46],[18,-38],[21,-25]].forEach((e,i)=>{g.lineWidth=4.4;P(i%2?'#4f8a3a':'#38702c',[[1,-32],[e[0]*.6,e[1]-6,e[0]+s,e[1]+6]],false)});E('#b5651d',-2,-30,2,2.6);E('#b5651d',4,-29,2,2.6);g.restore()}
function pasture(x,y,lv,t){const a=54+lv*1.7,b=26+lv*1.9;E('#b9a154',x,y,a+6,b+4);E('#6e9a43',x,y,a,b);E('#83ad50',x-6,y-4,a*.82,b*.7);for(let i=0;i<16+lv*4;i++){const r=Math.sqrt(hash(i,3)),q=hash(i,4)*TAU,px=x+Math.cos(q)*r*a*.92,py=y+Math.sin(q)*r*b*.9,s=Math.sin(t*1.6+i)*.9;Ln('#4c7a2e',1.2,[px,py],[px-2+s,py-5]);Ln('#5f9238',1.2,[px,py],[px+2+s,py-5.5])}
 if(lv>=5){E('#8b7440',x-34,y+16,15,6.5);E('#2f86a8',x-34,y+16,12.5,5)}
 if(lv>=7){E('#4c7a2e',x-a*.78,y+6,10,6);E('#5f9238',x+a*.8,y-2,11,6.5);E('#4c7a2e',x+10,y-b*.8,9,5.5)}
 E('#8b7440',x+4,y+4,25+lv,10.5+lv*.3);E('#2f86a8',x+4,y+4,22+lv,8.6+lv*.3);const s=Math.sin(t*1.3)*3;Ln('rgba(220,245,255,.75)',1.1,[x-8+s,y+1],[x+3+s,y+1]);Ln('rgba(220,245,255,.55)',1.1,[x+6-s,y+7],[x+14-s,y+7]);
 const n=2+Math.floor(lv/2);for(let i=0;i<n;i++)palm(x+[-38,36,-20,22,-48,48,2][i],y+[2,-4,-14,-15,12,12,-18][i],t,.82+.06*(i%3))}
function storeT(x,y,lv,t){shadow(x,y+2,38,6);P('#3a2517',[[x-27,y-19],[x+27,y-19],[x+29,y],[x-29,y]]);const n=2+Math.floor(lv/2);for(let i=0;i<Math.min(7,n+2);i++){const px=x-21+i*7;P(i%2?'#d8bd86':'#c3a368',[[px-5,y],[px-6,y-9,px-1.6,y-10],[px,y-12.6,px+1.6,y-10],[px+6,y-9,px+5,y]]);Ln('#7a5530',.9,[px-2,y-9.8],[px+2,y-9.8])}roof(x,y,56,44,3,'#6a4327',[['#e0c48c',2.4,.16],['#4c2d18',3,.3]]);Ln('#7a5530',2,[x-31,y-16],[x-31,y+2]);Ln('#7a5530',2,[x+31,y-16],[x+31,y+2]);
 for(let i=0;i<Math.min(3,1+Math.floor(lv/4));i++){const px=x+38+i*9;shadow(px,y+3,5,1.6);P('#b0643a',[[px-2.4,y+3],[px-6,y-4,px-2,y-9],[px+2,y-9],[px+6,y-4,px+2.4,y+3]]);E('#7d4021',px,y-9,2.4,1)}}
function fence(x,y,w,h,c='#8a6238',gate,q=0,cap='#a97c48'){const d='#5f4021',ph=8+q*3,rails=q>=2?[-2.4,-6.4,-10.8]:q>=1?[-2.4,-6,-9.6]:[-2.4,-6];const post=(a,b)=>{Ln(d,2.4+q*.5,[a,b+1],[a,b-ph]);E(cap,a,b-ph-.4,1.5,1)};const rail=(a,b,e,f)=>rails.forEach(o=>Ln(c,1.5,[a,b+o],[e,f+o]));return{back(){rail(x,y,x+w,y);for(let i=0;i<=w+.1;i+=w/Math.round(w/18))post(x+i,y);rail(x,y,x,y+h);rail(x+w,y,x+w,y+h);for(let i=14;i<h;i+=14){post(x,y+i);post(x+w,y+i)}},front(){if(gate){const m=x+w/2;rail(x,y+h,m-18,y+h);rail(m+18,y+h,x+w,y+h);for(let i=0;i<=w+.1;i+=w/Math.round(w/18))if(Math.abs(x+i-m)>17)post(x+i,y+h)}else{rail(x,y+h,x+w,y+h);for(let i=0;i<=w+.1;i+=w/Math.round(w/18))post(x+i,y+h)}}}}
const EMB={mush(){Ln('#fff',1.6,[0,6],[0,-5]);P('#fff',[[-2,-4],[2,-4],[0,-9]])},ram(){g.lineWidth=1.5;P('#fff',[[-2,-8],[5,-1,-2,6]],false);Ln('#fff',.8,[-2,-8],[-2,6]);Ln('#fff',1.2,[-6,-1],[4,-1])},haj(){g.save();g.translate(-1,7);g.scale(.26,.26);g.filter='none';P('#fff',[[-16,0],[-16,-28],[-8,-34],[0,-46],[8,-34],[14,-30],[21,-30],[23,-44],[33,-44],[33,-38],[27,-37],[25,-23],[13,-19],[13,0],[9,0],[9,-17],[-11,-17],[-11,0]]);g.restore()},fur(){g.save();g.translate(0,7);g.scale(.28,.28);P('#fff',[[-12,0],[-9,-18],[-3,-34],[4,-44],[8,-38],[20,-26],[17,-20],[8,-24],[9,-12],[14,0]]);g.restore()},tal(){g.lineWidth=1.4;P('#fff',[[-7,-1],[0,-8,7,-1],[0,6,-7,-1]],false);E('#fff',0,-1,2.2,2.2)}};
function tentS(x,y,k,t,col,tp){const b=tp==='tal'?['#8a7350','#6e5a3c','#a38a62']:tp==='haj'?['#d9b98a','#b7935f','#e8cfa6']:['#e8dcc0','#c9b78f','#f5ecd6'];g.save();g.translate(x,y);g.scale(k,k);shadow(0,1,36,6);P(b[0],[[-34,0],[-6,-46],[4,-48],[12,0]]);P(b[1],[[12,0],[4,-48],[12,-46],[38,-5]]);P('#2a1c10',[[-19,0],[-6,-32],[3,0]]);P(b[2],[[-19,0],[-6,-32],[-24,-4]]);
 P(col,[[-32.4,-2.8],[-29,-8.6],[-22.6,-8.6],[-23.6,-2.8]]);P(col,[[3.4,-2.8],[1.8,-8.6],[10.4,-8.6],[11.5,-2.8]]);P(mix(col,.25,'#1a100a'),[[11.5,-2.8],[10.4,-8.6],[34,-12.4],[36.4,-7.4]]);
 Ln('#cbb083',1,[-28,-10],[-42,4]);Ln('#cbb083',1,[30,-14],[46,1]);Ln('#5b3a1e',2.2,[0,-46],[0,-68]);const w=Math.sin(t*3+x)*1.4;P(col,[[0,-68],[12,-69+w,24,-66+w],[24,-48+w],[12,-50+w,0,-49]]);g.save();g.translate(12,-57.5+w*.7);g.scale(.92,.92);EMB[tp]();g.restore();g.restore()}
/* ---- التصليح: سقالات وعمّال وغبار ---- */
function works(x,y,w,h,t){const L=x-w/2,n=Math.max(2,Math.round(w/30));for(let i=0;i<=n;i++){const px=L+i*w/n;Ln('#b98546',2.4,[px,y+4],[px,y-h]);Ln('#8d6231',.8,[px+.9,y+4],[px+.9,y-h])}[.34,.72].forEach(f=>{Ln('#d6a563',3,[L-4,y-h*f],[L+w+4,y-h*f]);Ln('#9a6d38',.9,[L-4,y-h*f+1.6],[L+w+4,y-h*f+1.6])});for(let i=0;i<n;i++)Ln('#a87a43',1.2,[L+i*w/n,y-h*.34],[L+(i+1)*w/n,y-h*.72]);
 const W1=(px,py,i)=>put(manSp('bw'+(i%2),{robe:i%2?'#d8c397':'#b99c6e',head:i%2?'#b8392e':'#efe6d2',it:'hammer',f:Math.floor(t*3+i*.5)%2}),px,py,1,i%2===1);W1(L+w*.22,y-h*.34,0);W1(L+w*.72,y-h*.72,1);W1(L+w*.9,y+6,2);
 for(let i=0;i<6;i++){const a=(t*.6+i/6)%1;E('rgba(222,190,140,'+(.6*(1-a))+')',L+w*hash(i,7)+Math.sin(i*3)*6,y+3-a*16,3+a*7,2.4+a*5)}
 for(let i=0;i<3;i++)B(i%2?'#b98546':'#d6a563',L+w+6,y+1-i*3,17,2.4,1)}
/* ---- توزيع المكان ---- */
function campLay(me){const L=me.b.pen,hp=Math.round(176*(1+.3*(L-1))),cap0=penCap(L),out=Math.max(0,me.camels.filter(k=>!k.fp||!me.b.fpen).length-cap0),oh=out?Math.ceil(out/9)*36+12:0;
 const slv=me.b.spen||1,flv=me.b.fpen||1,sw=104+Math.round((slv-1)*2.2),sh=88+(slv-1)*5,fw=104+Math.round((flv-1)*2.2),fh=88+(flv-1)*5;
 return{pen:{x:14,y:380,w:372,h:hp},spen:{x:Math.round(198-sw/2),y:232,w:sw,h:sh},fpen:{x:386-fw,y:232,w:fw,h:fh},H:380+hp+(oh||0)+34,out,cap0}}
function buildings(me){const l=campLay(me),b=me.b;const tw=118+b.tent*7;return{l,
 tent:{x:203,y:136,w:tw,h:62,chip:[203,64-b.tent*1.6]},mine:{x:64,y:118,w:104,h:74,chip:[64,32]},tower:{x:352,y:150,w:34,h:64+b.tower*3,chip:[346,56-b.tower*3]},
 past:{x:72,y:272,w:118,h:56,chip:[72,212]},store:{x:334,y:220,w:72,h:46,chip:[334,176]},spen:{x:l.spen.x+l.spen.w/2,y:l.spen.y+l.spen.h,w:l.spen.w,h:l.spen.h,chip:[l.spen.x+l.spen.w/2,l.spen.y+l.spen.h+11]},fpen:b.fpen||me.qs.some(q=>q.b==='fpen')?{x:l.fpen.x+l.fpen.w/2,y:l.fpen.y+l.fpen.h,w:l.fpen.w,h:l.fpen.h,chip:[l.fpen.x+l.fpen.w/2,l.fpen.y+l.fpen.h+11]}:null,
 pen:{x:200,y:l.pen.y+l.pen.h,w:372,h:l.pen.h,chip:[200,l.pen.y-6]}}}
/* مكان كل ناقة: خانة لكل متن، والانتقال بينها مشي */
function slots(list,bx,ar=1.28){const n=Math.max(list.length,1),cols=Math.max(1,Math.ceil(Math.sqrt(n*bx.w/bx.h/ar))),rows=Math.ceil(n/cols),cw=bx.w/cols,ch=bx.h/rows,k=Math.min(1,cw/47,ch/30);
 return list.map((c,i)=>{const r=Math.floor(i/cols),j=i%cols;return{c,k,cw,x:bx.x+cw*(j+.5)+(hash(c.id,1)-.5)*cw*.3,y:bx.y+ch*(r+.82)+(hash(c.id,2)-.5)*ch*.22}})}
function camelsOf(me,l,t,dt){let POS=POSM.get(me.uid);if(!POS)POSM.set(me.uid,POS=new Map());const away=tripInfo(me),gone=away&&me.trip.cam;const sorted=me.camels.filter(k=>k.id!==gone).map(k=>[hash(k.id,9),k]).sort((a,b)=>a[0]-b[0]).map(a=>a[1]),fp=me.b.fpen?sorted.filter(k=>k.fp):[],rest=me.b.fpen?sorted.filter(k=>!k.fp):sorted,pn=l.pen;let all=[];
 if(me.released)all=slots(rest,{x:8,y:pn.y-18,w:384,h:pn.h+(l.H-pn.y-pn.h)+6});
 else{all=slots(rest.slice(0,l.cap0),{x:pn.x+8,y:pn.y+4,w:pn.w-22,h:pn.h-10});if(l.out)all=all.concat(slots(rest.slice(l.cap0),{x:12,y:pn.y+pn.h+6,w:376,h:l.H-pn.y-pn.h-14}))}
 if(fp.length)all=all.concat(slots(fp,{x:l.fpen.x+4,y:l.fpen.y+6,w:l.fpen.w-10,h:l.fpen.h-8}));
 const live=new Set(),res=all.map(s=>{const id=s.c.id;live.add(id);const rel=me.released&&!s.c.fp,ph=hash(id,3)*60,cy=(t+ph)%26,mv=rel?1:cy<7?1:0,amp=rel?26:Math.min(9,s.cw*.2),tx=s.x+Math.sin((rel?t*.16:(cy<7?cy/7:1)*Math.PI*2)+ph)*amp*(rel||cy<7?1:Math.sin(ph)?1:1),ty=s.y;
  let p=POS.get(id);if(!p){p={x:tx,y:ty,d:hash(id,4)<.5?1:-1};POS.set(id,p)}const dx=tx-p.x,dy=ty-p.y,far=Math.hypot(dx,dy),q=Math.min(1,dt*(far>30?1.4:3));p.x+=dx*q;p.y+=dy*q;const walking=far>.35||mv&&far>.12;if(Math.abs(dx)>.25)p.d=dx>0?1:-1;
  const h=hash(id,5),pose=walking?'walk':h<.34?'stand':h<.67?'graze':(cy>14?'sit':'stand');const st=stage(me,s.c);
  return{c:s.c,st,x:p.x,y:p.y,d:p.d,k:s.k*SIZE[st]*(s.c.sex==='m'&&st>=3?1.2:1),pose,fr:walking?Math.floor(t*5+ph)%4:0}});
 for(const id of POS.keys())if(!live.has(id))POS.delete(id);return res}
/* ---- السور والبوابة: يتطوران مع مستوى البرج ---- */
function wallAdd(me,t,fc,own,H,add){const tw=me.b.tower,tier=tw>=9?3:tw>=6?2:tw>=3?1:0,top=88,bot=H-4,gx=200,gw=[0,42,50,58][tier],hh=[7,13,19,26][tier],mat=[null,['#a37f52','#7d5c36','#c49a68'],['#8f8a7d','#6f6a5e','#a49e90'],['#7d7668','#5d574c','#948d7e']][tier];
 const alert=own&&typeof G!=='undefined'&&!!(G.att&&G.att.some(a=>a.to===me&&(typeof seenAtt!=='function'||seenAtt(a))));
 const open=!alert&&(!!tripInfo(me)||me.away>G.now||(me.swAway||0)>G.now||(typeof G!=='undefined'&&!!(G.att&&G.att.some(a=>a.from===me))));
 const band=(x0,x1,yb,h)=>{if(tier===0){for(let x=x0+5,i=Math.round(x0/13);x<x1-2;x+=13,i++){if(hash(i,21)<.22||Math.abs(x-gx)<20)continue;Ln('#8a6238',2.2,[x,yb],[x,yb-6-hash(i,22)*2.5]);E('#9a8a76',x+5,yb-1.5,3.4,2)}return}
  B(mat[0],x0,yb-h,x1-x0,h,1);B(mat[2],x0,yb-h,x1-x0,2.4,1);for(let x=x0+10;x<x1-4;x+=16)Ln('rgba(60,45,25,.28)',.8,[x,yb-h+3],[x,yb-2]);if(tier>=2)for(let x=x0+8;x<x1-6;x+=15)B(mat[1],x,yb-h-3.4,7,3.4,1);if(alert)B('rgba(200,40,30,.5)',x0,yb-h-1.6,x1-x0,2.2,1)};
 const side=(x,y0,y1)=>{if(tier===0){for(let y=y0+6,i=Math.round(y0/13);y<y1;y+=13,i++){if(hash(i,23)<.22)continue;Ln('#8a6238',2.2,[x,y],[x,y-6-hash(i,24)*2.5])}return}B(mat[0],x-2.5,y0,5,y1-y0,1);if(tier>=2)for(let y=y0+8;y<y1-4;y+=15)B(mat[1],x-3.5,y,7,3.4,1)};
 const turret=(x,y,fl)=>{B(mat[1],x-8,y-30,16,30,1);B(mat[0],x-9.5,y-34,19,5,1);for(let i=0;i<3;i++)B(mat[1],x-9.5+i*7,y-38,5,4.4,1);if(fl)flag(x,y-36,t,fc,22)};
 const gate=()=>{if(tier===0)return;B(mat[1],gx-gw/2-4,bot-hh-3,7,hh+3,1);B(mat[1],gx+gw/2-3,bot-hh-3,7,hh+3,1);if(tier>=2){flag(gx-gw/2-.5,bot-hh-3,t,fc,tier>=3?30:24);flag(gx+gw/2+3.5,bot-hh-3,t,fc,tier>=3?30:24)}
  if(open){B('#6e4f2c',gx-gw/2,bot-hh+3,5,hh-3,1);B('#6e4f2c',gx+gw/2-5,bot-hh+3,5,hh-3,1)}else{B('#7a5a34',gx-gw/2,bot-hh+2,gw,hh-2,1);Ln('#5f4021',2,[gx-gw/2+3,bot-hh/2],[gx+gw/2-3,bot-hh/2]);Ln('#5f4021',1.6,[gx,bot-hh+2],[gx,bot-1]);B('#3a2a18',gx-1.5,bot-hh/2-2,3,4,1)}
  if(tier>=3){fire(gx-gw/2-10,bot-1,t);fire(gx+gw/2+10,bot-1,t)}};
 add(top,()=>{band(0,400,top,hh*.72);if(tier>=3){turret(10,top,1);turret(390,top,1)}});
 add(215,()=>{side(4,top,215);side(396,top,215)});
 add(348,()=>{side(4,215,348);side(396,215,348)});
 add(bot,()=>{side(4,348,bot);side(396,348,bot);if(tier===0)band(0,400,bot,hh);else{band(0,gx-gw/2,bot,hh);band(gx+gw/2,400,bot,hh)}gate();
  if(tier>=3){turret(10,bot,0);turret(390,bot,0)}
  if(alert)[86,200,314].forEach((x,i)=>put(manSp('wg'+i,{...SO.ram,belt:fc}),x,bot-hh+2,.85));else if(tier>=2)put(manSp('gd'+fc,{...SO.mush,belt:fc}),gx+gw/2+13,bot+1,1.12)})}
/* ---- إطار المخيم ---- */
function campScene(t,me,dt,own){const bl=buildings(me),l=bl.l,fc=FLAGC[me.color];const items=[],add=(y,f)=>items.push({y,f}),q=b=>me.qs.some(x=>x.b===b);
 [[[200,150],[206,190,200,226],[196,250,130,262]],[[66,140],[90,196,180,186]],[[350,160],[300,200,210,196]],[[206,200],[268,240,266,380]],[[386,430],[430,400,452,400]]].forEach(p=>{g.lineWidth=15;P('rgba(250,222,168,.5)',p,false)});
 const f=(b,c)=>B(c,b.x,b.y,b.w,b.h,6);f(l.pen,'rgba(150,96,44,.20)');f(l.spen,'rgba(120,130,60,.26)');if(me.b.fpen||q('fpen'))f(l.fpen,'rgba(160,50,30,.16)');
 const BX={};for(const b of['tent','mine','tower','past','store','spen','fpen','pen'])if(bl[b])BX[b]=bl[b];if(own){BOX=BX;HIT=[]}
 wallAdd(me,t,fc,own,l.H,add);
 add(136,()=>{beit(203,136,me.b.tent,t,fc);if(q('tent'))works(203,138,BX.tent.w+10,60,t)});
 const fspots=flagSpots(me);if(fspots.length)add(152,()=>fspots.forEach(sp=>drawBirq(sp.x,152,t,BIRQ[sp.r-1],BIRQ_N[sp.r-1])));
 add(160,()=>{fire(203,164,t);dallah(189,167,.95);dallah(217,168,.8);});
 add(118,()=>{mineArt(64,118,me.b.mine,t);if(q('mine'))works(64,122,96,66,t)});
 add(150,()=>{watch(352,150,me.b.tower,t,fc);if(q('tower'))works(352,152,36,60+me.b.tower*3,t)});if(me.shd&&me.season===G.season.num)add(151,()=>drawShd(me,t));
 add(252,()=>{pasture(72,272,me.b.past,t);if(q('past'))works(72,290,92,44,t)});
 add(220,()=>{storeT(330,220,me.b.store,t);if(q('store'))works(330,222,70,40,t)});
 const sf=fence(l.spen.x,l.spen.y,l.spen.w,l.spen.h,'#8a6238',false,me.b.spen>=7?2:me.b.spen>=4?1:0);add(l.spen.y,sf.back);add(l.spen.y+l.spen.h,()=>{sf.front();if(q('spen'))works(l.spen.x+l.spen.w/2,l.spen.y+l.spen.h+2,96,40,t)});
 const ns=Math.min(120,Math.floor(me.sheep));if(ns)slots(Array.from({length:ns},(_,i)=>({id:i*37+5})),{x:l.spen.x+7,y:l.spen.y+2,w:l.spen.w-18,h:l.spen.h-6},1.2).forEach(s=>{const i=s.c.id,m=Math.sin(t*.5+i);add(s.y,()=>put(sprite('sheep',22,18,9,14,sheepDraw),s.x+m*2,s.y,Math.min(.95,s.cw/17),Math.cos(t*.5+i)<0))});
 if(BX.fpen){const fq=(me.b.fpen||1)>=7?2:(me.b.fpen||1)>=4?1:0,ff=fence(l.fpen.x,l.fpen.y,l.fpen.w,l.fpen.h,'#b8392e',false,fq,fq>=2?'#e9b93b':'#a97c48');add(l.fpen.y,()=>{ff.back();flag(l.fpen.x+3,l.fpen.y,t,'#e9b93b',24);flag(l.fpen.x+l.fpen.w-3,l.fpen.y,t,'#e9b93b',24)});add(l.fpen.y+l.fpen.h,()=>{ff.front();if(q('fpen'))works(l.fpen.x+l.fpen.w/2,l.fpen.y+l.fpen.h+2,96,40,t)})}
 const pf=fence(l.pen.x,l.pen.y,l.pen.w,l.pen.h,'#8a6238',me.released,me.b.pen>=7?2:me.b.pen>=4?1:0),pb=l.pen.y+l.pen.h;add(l.pen.y,()=>{pf.back();
  B('#7a5530',l.pen.x+l.pen.w-64,l.pen.y+3,54,11,3);B('#2f86a8',l.pen.x+l.pen.w-61,l.pen.y+4.6,48,6,2);Ln('rgba(225,246,255,.8)',1,[l.pen.x+l.pen.w-52+Math.sin(t)*3,l.pen.y+7],[l.pen.x+l.pen.w-38+Math.sin(t)*3,l.pen.y+7]);
  E('#b48a35',l.pen.x+30,l.pen.y+12,20,6);E('#dcbc5c',l.pen.x+30,l.pen.y+8,16,6.5);for(let i=0;i<9;i++)Ln('#f0d98a',.9,[l.pen.x+18+i*3,l.pen.y+9],[l.pen.x+16+i*3.4,l.pen.y+3+(i%3)])});
 add(pb,()=>{pf.front();if(q('pen'))works(200,pb+2,150,40,t)});
 camelsOf(me,l,t,dt).forEach(s=>add(s.y,()=>{if(own&&s.c.id===selC){g.lineWidth=2;g.strokeStyle='#fff';g.fillStyle='rgba(255,211,106,.5)';g.beginPath();g.ellipse(s.x,s.y,24*s.k,8*s.k,0,0,TAU);g.fill();g.stroke()}put(camelSp(s.c,s.st,s.pose,s.fr,me.wsm),s.x,s.y,s.k,s.d<0);if(dgOn(s.c)){const cy=s.y-(s.pose==='sit'?44:66)*s.k,r=Math.max(4,6*s.k);E('#7a4d05',s.x,cy+1,r,r);E('#f3c63f',s.x,cy,r,r);E('#ffe9a3',s.x-r*.3,cy-r*.3,r*.35,r*.35)}if(own)HIT.push({id:s.c.id,x:s.x,y:s.y-22*s.k,r:Math.max(11,23*s.k)})}));
 sheikhWalk(t,me,add);
 if(me.thalul&&!tripInfo(me)&&!(me.away>G.now))add(176,()=>put(thalulSp(-1,0),292,176,.82,true));
 items.sort((a,b)=>a.y-b.y).forEach(o=>o.f());return l.H}
function shkTier(p){const r=ranks(p);return r.za>0?2:(r.qa>0||r.aq>0||r.fa>0)?1:0}
const escSp=i=>manSp('esc'+i,{robe:i?'#cdb78d':'#b79a6c',head:'#efe6d2',it:'spear',f:0});
function sheikhWalk(t,me,add){if(me.away>G.now||tripInfo(me))return;const tier=shkTier(me),fc=FLAGC[me.color],c=Math.cos(t*.22),w=Math.abs(c)>.25,sx=205+Math.sin(t*.22)*52;
 if(tier>=1)add(184,()=>{const rw=tier>=2?200:140;B(tier>=2?'#7d1f1a':'#8f2a22',205-rw/2,188,rw,8,3);B('#d9b24a',205-rw/2,188,rw,1.4,1);B('#d9b24a',205-rw/2,194.6,rw,1.4,1);if(tier>=2){dallah(205-rw/2+11,197,.85);dallah(205+rw/2-11,197,.85)}});
 if(tier>=1)add(185,()=>put(escSp(0),sx-20,187,1.3));
 if(tier>=2)add(185.5,()=>put(escSp(1),sx+20,187,1.3,true));
 add(186,()=>put(sheikhSp(w?Math.floor(t*4)%2:0,0,tier,fc),sx,186,1.45,c<0))}
const sheikhSp=(f,mad,tier=0,fc='')=>manSp((mad?'sheikhm':'sheikh')+'t'+tier+fc,tier>=2?{robe:'#f7f3ea',head:'#fbf8f0',bisht:'#2e1a24',it:'stick',f,face:mad?'#d2452f':0,trim2:1,agal:'#e9b93b',dagger:1,sash:fc||'#b8392e'}:tier===1?{robe:'#f7f3ea',head:'#fbf8f0',bisht:'#5b3a1e',it:'stick',f,face:mad?'#d2452f':0,trim2:1,sash:fc||'#b8392e'}:{robe:'#f7f3ea',head:'#fbf8f0',bisht:'#5b3a1e',it:'stick',f,face:mad?'#d2452f':0});
/* معصب: دخان من راسه وعلامة غضب */
function anger(x,y,k,t){for(let i=0;i<4;i++){const a=(t*1.3+i/4)%1,d=i%2?1:-1;E('rgba(255,255,255,'+(.85*(1-a))+')',x+d*(5+a*9)*k,y-a*9*k,(1.6+a*3)*k,(1.4+a*2.6)*k)}const s=1+.18*Math.sin(t*9);g.save();g.translate(x+9*k,y-9*k);g.scale(k*s,k*s);g.lineWidth=2.1;for(let i=0;i<4;i++){g.rotate(Math.PI/2);P('#d4211a',[[1.6,-6],[1.8,-1.8,6,-1.6]],false)}g.restore()}
/* الذلول: أنحف وأعلى، وعليها شداد وخرج */
const thalulArt=(fr,ride)=>{g.save();g.scale(.95,1.04);drawCamel('شقح',false,5,false,fr<0?'stand':'walk',Math.max(0,fr));g.restore();P('#1f4f7a',[[-9,-37],[1,-41],[11,-36],[12,-24],[0,-21],[-10,-24]]);P('#e9b93b',[[-9.6,-27],[0,-24],[12,-27],[12,-24],[0,-21],[-10,-24]]);for(let i=-8;i<11;i+=3.6)Ln('#e9b93b',1,[i,-23],[i,-18]);Ln('#6b4a2a',2,[-4,-40],[-5,-47]);Ln('#6b4a2a',2,[6,-39],[7,-46]);if(ride){g.save();g.translate(1,-30);g.beginPath();g.rect(-20,-40,44,36);g.clip();man({robe:'#f7f3ea',head:'#fbf8f0',bisht:'#5b3a1e',it:'stick'});g.restore()}};
const thalulSp=(fr,ride)=>sprite('th'+fr+ride,80,86,34,78,()=>thalulArt(fr,ride));
/* ---- إطار الجيش ---- */
const TENT_N=50; // كل خيمة تكفي ٥٠ جندي، ولكل نوع خيامه
const ABOX={mush:{x:8,y:60,w:186,h:124,c:50},ram:{x:206,y:60,w:186,h:124,c:50},haj:{x:8,y:212,w:186,h:130,c:202},fur:{x:206,y:212,w:186,h:130,c:202},tal:{x:107,y:366,w:186,h:112,c:356}};
const TCOL={mush:'#b8392e',ram:'#2f7d3a',haj:'#b8743a',fur:'#2f5f8a',tal:'#5b4a3a'};
const tentsOf=(p,tp)=>Math.max(1,Math.ceil(p.sol[tp]/TENT_N)),SHOWN=9; // أكثر عدد صحون تنشاف، والباقي يتعشون داخل الخيام
function armyLay(me){const S=sum(me.sol),pl=dinnerOn()?Math.ceil(S/10):0,v=Math.min(SHOWN,pl),rows=Math.ceil(v/3);return{S,pl,v,H:494+(v?rows*112+16:0)}}
function plate(x,y,r,n,fed,t,idx,kinds,fc,add){add(y-r*.4,()=>{E('rgba(84,44,14,.18)',x,y+2,r*.78,r*.46);E('#8f2a22',x,y,r*.74,r*.42);E('#e0c48c',x,y,r*.66,r*.36);E('#a33a2c',x,y,r*.6,r*.32);E('#8d9499',x,y,r*.47,r*.25);E('#dfe4e6',x,y-1,r*.44,r*.225);if(fed){E('#f1d98c',x,y-2.4,r*.38,r*.18);E('#f9eab8',x-2,y-3.6,r*.28,r*.11);E('#9c5523',x,y-6.5,r*.2,r*.115);E('#b96c32',x-1,y-8,r*.15,r*.07);[[-.1,-.14],[.1,.17]].forEach(q=>{Ln('#8a4a1e',2.6,[x+r*q[0],y-5],[x+r*q[1],y-1.5]);E('#f3e6cc',x+r*q[1],y-1,1.3,1.2)});E('#9c5523',x-r*.24,y-9.5,r*.085,r*.065);E('#7d401a',x-r*.2,y-12,r*.04,r*.03,-.5);E('#2a1508',x-r*.26,y-10,.7,.7);for(let i=0;i<2;i++){const a=(t*.5+i/2+idx*.3)%1;E('rgba(255,255,255,'+(.4*(1-a))+')',x-5+i*9+Math.sin(a*6)*2,y-12-a*14,1.6+a*2.4,1.6+a*2)}}});
 for(let i=0;i<n;i++){const a=(i+.5)/10*TAU,px=x+Math.cos(a)*r*.96,py=y+Math.sin(a)*r*.58+3;add(py,()=>put(soldierSp(kinds[i],fc,0,true),px,py+Math.sin(t*3+i*2+idx)*.5,r/46))}}
/* خيام النوع الواحد: تزيد مع عدده. وجنودها يدخلون ويطلعون، وقدامها جزء منهم بس */
function tentRow(tp,n,bx,t,add){const v=Math.min(6,n),k=v<3?1:v<5?.74:.6,gap=bx.w/v,doors=[];for(let i=0;i<v;i++){const x=bx.x+gap*(i+.5),y=bx.y+62+(v>2?(i%2)*7:0);doors.push([x-5*k,y]);add(y,()=>tentS(x,y,k*1.08,t,TCOL[tp],tp))}return doors}
function yard(tp,n,bx,doors,fc,t,add){const ride=tp==='haj'||tp==='fur',out=Math.min(ride?7:8,n),rd=ride?Math.min(3,Math.ceil(out/2)):0;
 for(let i=0;i<rd;i++){const sp=.09+.02*i,ph=i*2.1,x=bx.x+bx.w/2+Math.sin(t*sp*2+ph)*(bx.w*.34),y=bx.y+96+i*13,d=Math.cos(t*sp*2+ph)<0;add(y,()=>put(soldierSp(tp,fc,Math.floor(t*4+i)%2),x,y,1,d))}
 for(let i=rd;i<out;i++){const T0=15+hash(i,31)*9,f=((t+hash(i,32)*40)/T0)%1,dr=doors[(i+Math.floor((t+hash(i,32)*40)/T0))%doors.length],sx=bx.x+12+hash(i+Math.floor((t+hash(i,32)*40)/T0)*7,33)*(bx.w-24),sy=bx.y+82+hash(i,34)*(bx.h-84);
  if(f<.24)continue;let u=f<.42?(f-.24)/.18:f<.82?1:1-(f-.82)/.18;const mv=f<.42||f>=.82,x=dr[0]+(sx-dr[0])*u,y=dr[1]+1+(sy-dr[1])*u,d=(sx-dr[0])*(f<.42?1:-1)<0;
  add(y,()=>{g.globalAlpha=Math.min(1,u*5);put(manSp('a'+tp+fc,{...SO[tp],belt:SO[tp].belt||fc,f:mv?Math.floor(t*5+i)%2:0}),x,y,(.72+.28*Math.min(1,u*3))*1.1,mv&&d);g.globalAlpha=1})}}
/* في الليل: قدام كل خيمة نار صغيرة، والجنود جالسين حولها */
function tentFires(tp,doors,fc,t,add,sit){const live=g.canvas&&g.canvas.id==='cv';for(let i=0;i<doors.length;i++){const x=doors[i][0]+5,y=doors[i][1]+30;
 add(y,()=>{g.save();g.translate(x,y);g.scale(.7,.7);fire(0,0,t+i);g.restore()});
 if(live){const m=g.getTransform(),q=m.transformPoint(new DOMPoint(x,y-3));GLOWS.push({x:q.x,y:q.y,r:46*m.a,k:.8})}
 if(sit)[[-1,-.25],[1,-.25],[0,1]].forEach((a,j)=>{const px=x+a[0]*17,py=y+a[1]*10+2;add(py,()=>put(soldierSp(tp,fc,0,true),px,py+Math.sin(t*2+i+j)*.3,1,a[0]>0))})}}
function armyScene(t,me,own){const L=armyLay(me),fc=FLAGC[me.color],items=[],add=(y,f)=>items.push({y,f});
 const din=own&&L.v,nk=nightK(hourNow());for(const tp in ABOX){const bx=ABOX[tp],n=own?tentsOf(me,tp):1,doors=tentRow(tp,n,bx,t,add);if(own&&!din&&nk<=.3)yard(tp,me.sol[tp],bx,doors,fc,t,add);if(nk>.3)tentFires(tp,doors,fc,t,add,!din&&(!own||me.sol[tp]>0))} // عدد جيش غيرك ما ينشاف، لازم تكشفه بالطلائع
 if(me.qs.some(q=>q.b==='barr')){add(124,()=>works(101,126,120,52,t));add(125,()=>works(299,126,120,52,t))}
 add(204,()=>fire(200,206,t));add(40,()=>{flag(14,50,t,fc,40);flag(386,50,t,fc,40)});
 if(din){const kinds=[];for(const k of Object.keys(SD))for(let i=0;i<me.sol[k];i++)kinds.push(k);const fed=!(me.eatDebt>.01);for(let i=0;i<L.v;i++){const r=Math.floor(i/3),m=Math.min(3,L.v-r*3);plate(200+(i%3-(m-1)/2)*128,548+r*112,48,Math.min(10,L.S-i*10),fed,t,i,kinds.slice(i*10,i*10+10),fc,add)}}
 items.sort((a,b)=>a.y-b.y).forEach(o=>o.f());return L.H}
/* ---- بطاقة الناقة ---- */
function camelCard(id){const me=G.me,k=me.camels.find(c=>c.id===id);if(!k){selC=0;return''}const st=stage(me,k),days=ageD(k),fpn=me.camels.filter(c=>c.fp).length,fpc=fpCap(me),kind=k.sex==='m'?(st>=3?'فحل':'قعود'):(st>=3?'ناقة':'بكرة'),yr=Math.min(1,(days-st*3)/3),ml=k.sex==='m',H=ml?'ه':'ها',nx=st<5?[stName(k,st+1),(st+1)*3]:days<oldAt?[ml?'هرش':'فاطر',oldAt]:null;
 return'<div class="card ccard'+(vip(k)?' goldc':'')+'"><h3><span>'+k.name+goldTag(k).replace('<br>',' ')+sashTag(k)+'</span><span class="mut">'+kind+' · '+k.color+'</span></h3>'+
 '<div class="big'+(k.sp?' sp':'')+'"><b>'+IC('gem')+' الجمال</b>'+bar(k.q,100)+'<b style="text-align:end">'+N(k.q)+'٪</b></div>'+
 '<div class="big"><b>'+IC('cake')+' السن</b>'+bar(nx?yr:1,1)+'<b style="text-align:end">'+stName(k,st)+'</b></div><div class="mut">عمر'+H+' '+N(days)+' يوم'+(nx?' · '+(ml?'يصير ':'تصير ')+nx[0]+' بعد '+N(Math.max(1,nx[1]-days))+' يوم':' · '+(ml?'كبير':'كبيرة')+' بالعمر')+'</div>'+
 '<div class="mut">'+(k.preg?pregStage(k)+'، تولد بعد '+T(Math.max(0,k.preg-G.now)):k.sex==='f'&&G.now<k.cd?'خلفة، ترتاح بعد الولادة '+T(k.cd-G.now):k.sex==='f'&&st>=3?'حايل، جاهزة للضراب':st<3?(ml?'صغير':'صغيرة')+' على الضراب':G.now<(k.cd||0)?'يستريح '+T(k.cd-G.now):'جاهز يضرب')+(ml&&k.qb>k.q?' · جماله نازل من الضراب، يرجع ١ كل يوم راحة لين '+N(k.qb)+'٪':'')+(ml&&!k.pd&&st>=3?' · جاب '+N(k.fd||0)+' من '+N(STUD_N)+' فرديات عشان يصير منتج':'')+' · قيمت'+H+' '+N(price(k))+' ذهب</div>'+kinTxt(k)+
 (ui.ren===k.id?renCard():'')+'<div class="row"><button data-act="ren" data-v="'+k.id+'">'+IC('pencil')+' سمّ'+H+'</button>'+(vip(k)?'<button data-act="fpt" data-v="'+k.id+'" aria-pressed="'+k.fp+'" '+(!k.fp&&fpn>=fpc?'disabled':'')+'>شبك الفرديات</button>':'')+'<button data-act="hold" data-v="'+k.id+'" aria-pressed="'+isAuto(me,k)+'">'+(ml?'يضرب تلقائي':'ضراب تلقائي')+'</button>'+(ml&&st>=3?'<button data-act="sbt" data-v="'+k.id+'" aria-pressed="'+sbOn(me,k)+'" '+(!sbOn(me,k)&&sbStuds(me).length>=SB_MAX?'disabled':'')+'>'+IC('camel')+' '+(sbOn(me,k)?'رجّعه للمخيم':'سبّل بعيرك')+'</button>':'')+(sbOn(me,k)?'':'<button data-act="ent" data-v="'+k.id+'" aria-pressed="'+k.ent+'">مزاين</button><button data-act="osell" data-v="'+k.id+'">'+IC('handshake')+' اعرض'+H+' للبيع</button>')+'</div></div>'}
/* ---- اللوحات فوق المباني ---- */
const _tCard=tCard;tCard=function(t){if(t==='barr'){const S=sum(G.me.sol);return bCard('barr')+'<div class="card"><h3><span>العشاء</span><span class="mut">الساعة ٨ الليل</span></h3><div class="mut">'+(S?(dinnerOn()?(G.me.eatDebt>.01?'الصحون فاضية، ما فيه غنم تكفي.':'الجنود على العشاء الحين.'):'العشاء الجاي بعد '+T(dinnerIn())+'.')+' '+N(S)+' جندي على '+N(Math.ceil(S/10))+' صحن'+(S>SHOWN*10?' (تشوف '+N(SHOWN)+' والباقي يتعشون داخل الخيام)':'')+'، ويحتاجون '+D1(S/10)+' خروف. عندك '+N(G.me.sheep)+'.':'ما عندك جنود للحين.')+'</div></div>'}return _tCard(t)};
const CHIPS=[]; // مكان كل لوحة على أرض المخيم، ويحركها الرسم مع الخريطة
function chipsUI(){const me=G.me,box=$('chips'),b=buildings(me);CHIPS.length=0;
 for(const k of['mine','tent','tower','past','store','spen','fpen','pen'])if(b[k])CHIPS.push([k,...b[k].chip]);CHIPS.push(['barr',AX+200,24]);Object.keys(SD).forEach(k=>CHIPS.push([k,AX+ABOX[k].x+ABOX[k].w/2,ABOX[k].c-14]));
 const sig=CHIPS.map(k=>k[0]).join();if(box.dataset.sig!==sig){box.dataset.sig=sig;box.innerHTML=CHIPS.map(k=>'<button class="chip" data-v="'+k[0]+'"></button>').join('')}
 CHIPS.forEach((k,i)=>{const el=box.children[i],b=k[0],isB=!SN[b],q=isB&&me.qs.find(x=>x.b===b);el.className='chip'+(sheet==='obj'&&(b==='barr'||SN[b]?selT:selB)===b?' sel':'')+(q?' bld':isB&&!canUp(me,b)?' can':'');
  const tx=isB?BN[b]+(b==='pen'?' '+N(me.camels.length)+'/'+N(penCap(me.b.pen)):b==='spen'?' '+N(me.sheep)+'/'+N(sheepCap(me)):' '+N(me.b[b])):SN[b]+' '+N(me.sol[b])+(qty(me,b)?' +'+N(qty(me,b)):'');
  const h=q?tx+'<i><u style="width:'+Math.max(4,Math.min(100,(1-(q.end-Math.min(G.now,SEASON))/qDur(q))*100))+'%"></u></i>'+(G.now>=SEASON?'متوقفة · انتهى الموسم':IC('hammer')+' '+T(Math.max(0,q.end-G.now))):tx;if(el.dataset.h!==h){el.dataset.h=h;el.innerHTML=h}})}
