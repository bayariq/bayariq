
/* ===== الليل والنهار: لون فوق الخريطة حسب ساعة اللعبة، والنار تضوي في الليل (الأسماء تنرسم فوقه فتبقى واضحة) ===== */
/* ألوان ضرب (multiply): أبيض = نهار بدون تغيير */
const SKY=[[0,62,74,138],[4.6,62,74,138],[5.4,170,150,205],[6.3,245,205,220],[7.2,255,255,255],[16.6,255,255,255],[17.4,255,214,160],[18.3,232,158,150],[19.2,62,74,138],[24,62,74,138]];
function skyAt(h){for(let i=1;i<SKY.length;i++){const B=SKY[i];if(h<=B[0]){const A=SKY[i-1],k=(h-A[0])/(B[0]-A[0]||1),m=j=>A[j]+(B[j]-A[j])*k;return[m(1),m(2),m(3)]}}return SKY[0].slice(1)}
const nightK=h=>{const s=skyAt(h);return Math.max(0,Math.min(1,(225-s[1])/(225-74)))};
let GLOW=[],GLOWS=[];
function drawSky(){const h=hourNow(),s=skyAt(h);if(s[0]>254&&s[1]>254&&s[2]>254){GLOW=[];GLOWS=[];return}const[a,b]=wld(0,0),[c,d]=wld(VWp,VHp);
 g.save();g.globalCompositeOperation='multiply';g.fillStyle='rgb('+(s[0]|0)+','+(s[1]|0)+','+(s[2]|0)+')';g.fillRect(a-10,b-10,c-a+20,d-b+20);
 const n=nightK(h);if(n>.02&&cam.z>=.1){g.globalCompositeOperation='lighter';const tt=performance.now()/1000;
  for(const q of GLOW){const r=q.r*(1+Math.sin(tt*7+q.x)*.04),gr=g.createRadialGradient(q.x,q.y,0,q.x,q.y,r);gr.addColorStop(0,'rgba(255,170,70,'+(.42*n*q.k).toFixed(3)+')');gr.addColorStop(.45,'rgba(255,120,40,'+(.16*n*q.k).toFixed(3)+')');gr.addColorStop(1,'rgba(255,110,30,0)');g.fillStyle=gr;g.fillRect(q.x-r,q.y-r,2*r,2*r)}
  g.setTransform(1,0,0,1,0,0);for(const q of GLOWS){const r=q.r,gr=g.createRadialGradient(q.x,q.y,0,q.x,q.y,r);gr.addColorStop(0,'rgba(255,170,70,'+(.42*n*q.k).toFixed(3)+')');gr.addColorStop(.45,'rgba(255,120,40,'+(.16*n*q.k).toFixed(3)+')');gr.addColorStop(1,'rgba(255,110,30,0)');g.fillStyle=gr;g.fillRect(q.x-r,q.y-r,2*r,2*r)}}
 g.restore();GLOW=[];GLOWS=[]}
