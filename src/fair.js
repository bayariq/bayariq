
/* ===== العدل: حد للعطا على قد الحلال، تنبيهات، وعلامة الجوال ===== */
const ADMIN_UID='UezrMSzwgYWWtM7X4xnr6OvJweI2'; // رقم حساب الأداري
const isAdmin=()=>!!G.me&&(ADMIN_UID?G.uid===ADMIN_UID:G.me.name===ADMIN);
const blocked=p=>!!(p&&(p.banned||p.stop));
/* رقم عشوائي محفوظ بالمتصفح: يقول لنا إن حسابين من نفس الجوال، وما فيه أي معلومة شخصية */
const DEV=(()=>{try{let d=localStorage.getItem('bayariq_dev');if(!d){d=Array.from(crypto.getRandomValues(new Uint8Array(8))).map(b=>b.toString(16).padStart(2,'0')).join('');localStorage.setItem('bayariq_dev',d)}return d}catch(e){return''}})();
const markDev=p=>{if(!DEV||(p.dv||[]).includes(DEV))return false;p.dv=(p.dv||[]).concat(DEV).slice(-6);return true};
const sameDev=(a,b)=>!!(a&&b&&a.uid!==b.uid&&(a.dv||[]).some(d=>(b.dv||[]).includes(d)));
const dayNo=()=>Math.floor(clockH(G.now)/24);
const gaveOf=(p,u)=>{const e=(p.gv||{})[u];return e&&e.d===dayNo()?e:{d:dayNo(),c:0,s:0}};
/* الحد باليوم لنفس اللاعب: ناقة لكل ٢٠ من إبله، و٥ خرفان أو عُشر غنمه. نفس الجوال: ناقة بس */
function giveMax(p,q){const g=gaveOf(p,q.uid);return sameDev(p,q)?{c:1,s:5}:{c:Math.max(1,Math.floor((p.camels.length+g.c)/20)),s:Math.max(5,Math.floor((p.sheep+g.s)/10+.001))}}
function giveLeft(p,q){const m=giveMax(p,q),g=gaveOf(p,q.uid);return{c:Math.max(0,m.c-g.c),s:Math.max(0,m.s-g.s)}}
const giveOver=(p,q,c,s)=>{const l=giveLeft(p,q);return c>l.c||s>l.s};
function addGave(p,u,c,s){const g={...gaveOf(p,u)};g.c=Math.max(0,g.c+c);g.s=Math.max(0,g.s+s);const gv={};for(const k in p.gv||{})if(p.gv[k].d>=dayNo())gv[k]=p.gv[k];gv[u]=g;p.gv=gv;const t=(p.gt=p.gt||{}),o=t[u]||{c:0,s:0};t[u]={c:Math.max(0,o.c+c),s:Math.max(0,o.s+s)}}
const sheepN=n=>n===1?'خروف':n===2?'خروفين':N(n)+(n>2&&n<11?' خرفان':' خروف');
const leftTxt=(p,q)=>{const l=giveLeft(p,q);return'باقي لك اليوم لـ'+esc(q.name)+': '+(l.c?camelsN(l.c):'بدون إبل')+'، و'+(l.s?sheepN(l.s):'بدون خرفان')+'.'};
/* فوق الحد: الشيخ يسأله أول، وإذا أصر ينحسب تنبيه والعطا ما يمشي */
let askYes=null;
function askOver(q,what){const n=(G.me.wr&&G.me.wr.n)||0;askYes=()=>strike(q.uid,what);stopSpot();shMode='ask';shSay('هذا فوق حدك اليوم لـ'+q.name+'.\nإذا كمّلت، العطا ما يمشي وينحسب عليك تنبيه'+(n>=2?'، وهذا الثالث فيتوقف حسابك':n===1?' أخير':'')+'.\nمتأكد؟');$('shnext').hidden=true;$('shskip').hidden=true;$('shopts').innerHTML='<button data-h="over_no">لا، رجّعني</button><button data-h="over_yes">متأكد</button>'}
function addStrike(p,q,what,dev){const w=p.wr||{n:0,l:[]};p.wr={n:w.n+1,l:w.l.concat({t:Date.now(),to:q.name,what,dev:!!dev}).slice(-6)};if(p.wr.n>=3&&!p.stop)p.stop={t:Date.now(),why:'كثرة العطا لـ'+q.name};log(p,'تنبيه '+N(p.wr.n)+' من ٣: كثرة العطا لـ'+q.name)}
async function strike(u,what){let n=0;await wtxn([G.uid,u],[],docs=>{const p=docs[G.uid],q=docs[u];if(!p||!q)return false;const dv=sameDev(p,q);addStrike(p,q,what,dv);if(dv)addStrike(q,p,what,true);n=p.wr.n});if(!n)return;
 if(n>=3){showBlocked();return}shMode='rep0';shSay(n===1?'كثّرت العطا يا '+G.me.name+'، وهذا تنبيه أول.\nالعطا الزايد ما مشى. وزّع عطاك على أكثر من لاعب أو انتظر بكرة.':'هذا التنبيه الأخير يا '+G.me.name+'.\nإذا كررتها مرة ثانية يتوقف حسابك لين يفكه الأداري.');$('shopts').innerHTML='';$('shnext').hidden=false;$('shnext').textContent='تمام';$('shskip').hidden=true;fxVib([200,80,200])}
/* البيع الرخيص أو الغالي حيل ينحسب من العطا */
function saleGift(o){const v=price(o.camel);return o.price<v*.7?'s':o.price>v*1.5?'b':''}
/* تكرار النهب بنفس اليوم: الثانية نص الغنيمة، والثالثة بدون */
function raidCount(p,u){const r=(p.rd||{})[u];return r&&r.d===dayNo()?r.n:0}
function addRaid(p,u){const rd={};for(const k in p.rd||{})if(p.rd[k].d>=dayNo())rd[k]=p.rd[k];rd[u]={d:dayNo(),n:raidCount(p,u)+1};p.rd=rd}
/* لوحة الأداري: المشبوهين */
function pSus(){const all=[G.me,...G.others].filter(p=>p.season===G.season.num),cards=[],nm=u=>{const p=all.find(q=>q.uid===u);return p?esc(p.name):'لاعب'};
 all.filter(p=>p.stop||(p.wr&&p.wr.n)).sort((a,b)=>(b.stop?9:b.wr.n)-(a.stop?9:a.wr.n)).forEach(p=>cards.push('<div style="border-top:1px solid var(--line);padding-top:7px"><b>'+(p.stop?''+IC('stop')+' ':''+IC('warn')+' ')+esc(p.name)+'</b> <span class="mut">'+(p.stop?'موقوف: '+esc(p.stop.why):'تنبيه '+N(p.wr.n)+' من ٣')+'</span>'+((p.wr&&p.wr.l)||[]).map(w=>'<div class="mut">'+ago(w.t)+': حاول يعطي '+esc(w.to)+' '+esc(w.what)+(w.dev?' (نفس الجوال)':'')+'</div>').join('')+'<div class="row"><button class="pri" data-act="ad_free" data-v="'+p.uid+'">'+(p.stop?'فك الإيقاف':'امسح التنبيهات')+'</button></div></div>'));
 const dev=[];all.forEach((p,i)=>all.slice(i+1).forEach(q=>{if(sameDev(p,q))dev.push(esc(p.name)+' و'+esc(q.name))}));if(dev.length)cards.push('<div style="border-top:1px solid var(--line);padding-top:7px"><b>'+IC('phone')+' من نفس الجوال</b>'+dev.map(d=>'<div>'+d+'</div>').join('')+'<div class="mut">ممكن يكونون أخوان، فما ينوقف أحد بسببها لحالها.</div></div>');
 const one=[];all.forEach(p=>{for(const u in p.gt||{}){const t=p.gt[u],q=all.find(x=>x.uid===u),r=q&&(q.gt||{})[p.uid];if(q&&t.c>=3&&!(r&&(r.c||r.s)))one.push(esc(p.name)+' عطى '+nm(u)+' '+camelsN(t.c)+(t.s?' و'+sheepN(Math.round(t.s)):'')+' بدون مقابل')}});if(one.length)cards.push('<div style="border-top:1px solid var(--line);padding-top:7px"><b>'+IC('gift')+' عطا من طرف واحد</b>'+one.map(d=>'<div>'+d+'</div>').join('')+'</div>');
 return'<div class="card"><h3><span>'+IC('flag')+' حسابات مشبوهة</span></h3>'+(cards.join('')||'<div class="mut">ما فيه شي يلفت الانتباه.</div>')+'</div><div class="card"><h3><span>رقم حسابك UID</span></h3><div style="direction:ltr;text-align:left;font-family:monospace;overflow-wrap:anywhere;-webkit-user-select:all;user-select:all">'+G.uid+'</div><div class="row"><button data-act="uidcp">انسخه</button></div></div>'}
GUIDE.push(['العطا والعدل','تقدر تعطي نفس اللاعب باليوم راس لكل ٢٠ من إبلك، و٥ خرفان أو عُشر غنمك. الفردية ما تنعطى، بس تنباع. إذا تعديت الحد يجيك تنبيه، ثم تنبيه أخير، والثالث يوقف حسابك. ونهب نفس اللاعب مرة ثانية بنفس اليوم غنيمته النص، والثالثة بدون غنيمة.']);
