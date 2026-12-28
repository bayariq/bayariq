
/* ===== الضباب: كل ما قوّيت البرج وسع شوفك ===== */
const VIEW=[0,16,21,27,34,42,51,61,73,87,1e4]; // مدى الشوف بالدرجات لكل مستوى في البرج (٥ نص الخريطة تقريباً، و١٠ كلها)
const viewR=L=>VIEW[Math.max(1,Math.min(10,L||1))]*U;
const farOf=(x,y)=>{const h=home(G.uid);return h?Math.hypot(x-h.x,y-h.y):1e9},inView=(x,y)=>farOf(x,y)<=viewR(G.me.b.tower);
/* ٢ نشوفه مباشر، ١ نعرف مكانه بس (رمادي)، ٠ بالضباب */
let FGS={},fgT=0,fgP=null;
function fogUpd(){const me=G.me,pl=places(),now=performance.now();if(fgP===G.players&&now-fgT<400)return;fgP=G.players;fgT=now;FGS={};const sn=me.sn=me.sn||{},al=new Set(alliesOf(me).map(a=>a.uid)),ds=[];
 const learn=u=>{if(u&&u!==me.uid&&!sn[u]&&G.byUid[u])sn[u]=1};
 G.visAll.forEach(v=>{if(inSeason(v))learn(v.from===me.uid?v.to:v.from)});(me.fights||[]).forEach(f=>learn(f.au));if(me.raidedBy)learn(me.raidedBy.by);if(me.cap)learn(me.cap.by);cpL(me).forEach(c=>learn(c.u));if(me.swcap)learn(me.swcap.by);if(me.trip&&me.trip.hd)learn(me.trip.hd.by);if(me.strip&&me.strip.hd)learn(me.strip.hd.by);if(me.rs)learn(me.rs.cap);
 for(const p of G.players){if(p===me){FGS[p.uid]=2;continue}const h=pl[p.uid],d=h?farOf(h.x,h.y):1e9;ds.push([d,p.uid]);const v=al.has(p.uid)||d<=viewR(me.b.tower);if(v)learn(p.uid);FGS[p.uid]=v?2:sn[p.uid]?1:0}
 ds.sort((a,b)=>a[0]-b[0]).slice(0,2).forEach(q=>{if(!FGS[q[1]])FGS[q[1]]=1})} // أقرب جارين تعرفهم دايم
const fogOf=p=>{fogUpd();return FGS[p.uid]||0},knowP=p=>fogOf(p)>0;
const seenN=L=>G.players.filter(p=>{if(p===G.me)return false;const h=home(p.uid);return h&&farOf(h.x,h.y)<=viewR(L)}).length;
const hidN=()=>G.players.filter(p=>!knowP(p)).length;
/* الجيش الجاي: ما نشوفه ولا نتحذر منه إلا داخل مدى البرج */
function seenAtt(a){if(a.from===G.me)return true;const s=gateA(a.from.uid),e=field(a.to.uid,a.from.uid);if(!s||!e)return true;const f=Math.max(0,Math.min(1,(G.now-a.dep)/(a.at-a.dep)));return f>=1||inView(s.x+(e.x-s.x)*f,s.y+(e.y-s.y)*f)}
/* الشيخ: شيخك واللي جاي لك يبانون دايم، وغيرهم داخل المدى بس */
function seenTrip(p,i,who){if(p===G.me||tripTo(p,who)===G.uid||i.ph==='wait'&&tripTo(p,who)==='MJ')return true;const q=tripAt(p,i,who);return!!q&&inView(q.x,q.y)}
/* ---- الرسم ---- */
const FCV=document.createElement('canvas');let FTL=null;
function fogTile(){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');for(let i=0;i<46;i++){const r=26+hash(i,71)*52,cx=hash(i,72)*256,cy=hash(i,73)*256,w=i%3?'255,246,226':'150,122,88',a=i%3?.2:.15;for(const ox of[-256,0,256])for(const oy of[-256,0,256]){const X=cx+ox,Y=cy+oy;if(X<-r||X>256+r||Y<-r||Y>256+r)continue;const q=x.createRadialGradient(X,Y,0,X,Y,r);q.addColorStop(0,'rgba('+w+','+a+')');q.addColorStop(1,'rgba('+w+',0)');x.fillStyle=q;x.fillRect(X-r,Y-r,2*r,2*r)}}return c}
function drawFog(t){const me=G.me,z=cam.z,R=viewR(me.b.tower);if(me.b.tower>=10)return;const cs=[[0,0],[VWp,0],[0,VHp],[VWp,VHp]].map(q=>wld(q[0],q[1]));if(cs.every(q=>farOf(q[0],q[1])<R))return;
 const q=6,w=Math.ceil(VWp/q)+1,h=Math.ceil(VHp/q)+1;if(FCV.width!==w||FCV.height!==h){FCV.width=w;FCV.height=h}const c=FCV.getContext('2d');c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';c.globalAlpha=1;c.clearRect(0,0,w,h);c.fillStyle='rgba(206,187,156,.97)';c.fillRect(0,0,w,h);
 if(!FTL)FTL=fogTile();const L=Math.log2(420/z),b=Math.floor(L),fr=L-b,[ox,oy]=scr(0,0),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
 for(const[e,al]of[[b,1-fr],[b+1,fr]]){const W=Math.pow(2,e),s=W*z/q/256,dr=still?0:t*5/q,pt=c.createPattern(FTL,'repeat');pt.setTransform(new DOMMatrix([s,0,0,s,(ox/q+dr)%(W*z/q),(oy/q+dr*.35)%(W*z/q)]));c.globalAlpha=al;c.fillStyle=pt;c.fillRect(0,0,w,h)}
 c.globalAlpha=1;c.globalCompositeOperation='destination-out';
 const hole=(x,y,r0,r1,a=1)=>{const[sx,sy]=scr(x,y),X=sx/q,Y=sy/q,A=r0*z/q,Z=r1*z/q;if(X+Z<0||Y+Z<0||X-Z>w||Y-Z>h)return;const gr=c.createRadialGradient(X,Y,0,X,Y,Z);gr.addColorStop(0,'rgba(0,0,0,'+a+')');gr.addColorStop(Math.min(.98,A/Z),'rgba(0,0,0,'+a+')');gr.addColorStop(Math.min(.99,(A/Z+1)/2),'rgba(0,0,0,'+a*.45+')');gr.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=gr;c.fillRect(X-Z,Y-Z,2*Z,2*Z)},px=n=>n/z;
 const H=home(G.uid);hole(H.x,H.y,R,R+6*U);hole(MK.x,MK.y,3.4*U,6.5*U);hole(MJ.x,MJ.y,3*U,6*U);
 for(const p of G.players){const s=fogOf(p),k=home(p.uid);if(p===me||!k)continue;if(s===2)hole(k.x,k.y,4.5*U,8*U);else if(s===1)hole(k.x,k.y,2*U,5.5*U,.35);if(p.pt&&p.pt.u===G.uid&&G.now<p.pt.end){const a=ptPos(p);if(a)hole(a.x,a.y,Math.max(1.4*U,px(22)),Math.max(3.6*U,px(48)),.8)}const i=tripInfo(p);if(i&&tripTo(p)===G.uid&&i.ph!=='back'){const a=tripAt(p,i);if(a)hole(a.x,a.y,Math.max(1.3*U,px(20)),Math.max(3.5*U,px(46)),.8)}}
 const mi=tripInfo(me);if(mi){const a=tripAt(me,mi);if(a)hole(a.x,a.y,Math.max(1.3*U,px(20)),Math.max(3.5*U,px(46)),.85)}
 for(const m of marches())if(m.own){const a=gateA(m.a),b=field(m.b,m.a);if(a&&b)hole(a.x+(b.x-a.x)*m.f,a.y+(b.y-a.y)*m.f,Math.max(1.6*U,px(24)),Math.max(4*U,px(54)),.85)}
 for(const{f,p}of fights())if(fSide(f)){const a=field(p.uid,f.au,f.ts);if(a)hole(a.x,a.y,2.4*U,4.6*U,.9)}
 if(me.pt&&G.now<me.pt.end){const a=ptPos(me);if(a)hole(a.x,a.y,Math.max(1.4*U,px(22)),Math.max(3.6*U,px(48)),.85)}
 const d=trader();if(d){const a=trPos(d);hole(a.x,a.y,Math.max(1.4*U,px(24)),Math.max(4*U,px(54)),.85)}
 const S=$('cv').S;g.save();g.setTransform(S,0,0,S,0,0);g.imageSmoothingEnabled=true;g.drawImage(FCV,0,0,w*q,h*q);g.restore()}
/* المخيم اللي تعرف مكانه وما تشوفه: خيمة رمادية */
const greyIcon=()=>sprite('icgrey',120,92,60,74,()=>{shadow(0,2,50,8);P('#57524b',[[-38,-22],[38,-22],[40,0],[-40,0]]);roof(0,0,80,52,4,'#6f6a62',[['#b9b3a8',3,.14],['#8d877c',4,.28]]);for(let i=0;i<4;i++)Ln('#8b857a',2.4,[-43+i*28.6,-22],[-43+i*28.6,2])});
const greyK=()=>Math.max(42/(cam.z*104),2.2);
function drawGrey(){const z=cam.z,k=greyK();for(const p of G.players){if(fogOf(p)!==1)continue;const h=home(p.uid);if(!h)continue;put(greyIcon(),h.x,h.y,k);const[ix,iy]=scr(h.x,h.y);ICO.push({k:p.uid,b:[ix-24,iy-32,48,36]});label(p.name,h.x,h.y+12*k,12,'rgba(86,80,72,.92)','#f2ece0',4,p.uid,68)}}
GUIDE.push(['الضباب والبرج','ما تشوف إلا اللي داخل مدى برجك، والباقي ضباب. كل ما رقّيت البرج وسع شوفك: مستوى ٥ نص الخريطة تقريباً، و١٠ كلها. المخيم الرمادي تعرف مكانه بس. والجيش الجاي عليك ما يبان ولا يجيك تحذيره إلا إذا دخل مداك. ومخيمات حلفائك والسوق تبان دايم.']);
