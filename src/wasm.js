/* ---- الوسم: يركّبه اللاعب من علامة إلى ثلاث، ويختار مكانه على الناقة. وسم لكل لاعب بالموسم، وإذا كان مأخوذ يطلب موافقة صاحبه (الموافقة لهالموسم بس) ---- */
const WM={mt:'المطرق',rg:'الرقمة',bb:'الباب',hq:'الحلقة',hl:'الهلال',ir:'العِراض',mq:'المقص',mg:'المغزل',hy:'الحية',th:'الطحيحي',ms:'المشعاب',bk:'الباكورة',msh:'المشط',md:'المضباع',ql:'القلايد',mf:'المفتاح'},WPOS={rq:'الرقبة',fk:'الفخذ',kd:'الخد'},WMAX=3;
const WSVG={mt:'<path d="M12 3v18"/>',rg:'<circle cx="12" cy="12" r="3.4" fill="currentColor" stroke="none"/>',bb:'<path d="M17 5H7v14h10"/>',hq:'<circle cx="12" cy="12" r="7"/>',hl:'<path d="M5 19v-6a7 7 0 0 1 14 0v6"/>',ir:'<circle cx="12" cy="7" r="2.6" fill="currentColor" stroke="none"/><circle cx="7" cy="16" r="2.6" fill="currentColor" stroke="none"/><circle cx="17" cy="16" r="2.6" fill="currentColor" stroke="none"/>',mq:'<path d="M6 4l12 16M18 4L6 20"/>',mg:'<path d="M5 4h14M12 4v16"/>',hy:'<path d="M16 4c-5 0-8 2-8 4.5S11 12 12 12s4 1 4 3.5S13 20 8 20"/>',th:'<path d="M10 6a2.5 2.5 0 0 1 5 0v10a4 4 0 0 1-8 0"/>',ms:'<path d="M9 21V8a4 4 0 0 1 8 0"/>',bk:'<path d="M16 3v14a3 3 0 0 1-3 3H7"/>',msh:'<path d="M7 4v16M7 5h10M7 12h10M7 19h10"/>',md:'<path d="M15 3v18M15 5L6 13h9"/>',ql:'<path d="M5 9h14M5 15h14"/>',mf:'<path d="M18 3.5h-8v16.5H6M10 8.5h6"/>'};
const wGlyph=(m,s,r)=>'<svg viewBox="0 0 24 24" width="'+(s||18)+'" height="'+(s||18)+'" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(r?'<g transform="rotate('+r*90+' 12 12)">'+(WSVG[m]||'')+'</g>':(WSVG[m]||''))+'</svg>';
const wOk=w=>!!(w&&Array.isArray(w.m)&&w.m.length>=1&&w.m.length<=WMAX&&w.m.every(m=>WM[m])&&WPOS[w.pos]);
const WDIR=['لفوق','يمين','لتحت','يسار'],WTWO=['واقف','نايم'];
/* العلامات اللي تلف: [الفعل، اتجاهها الأصلي] أربع اتجاهات، أو وضعين (واقف/نايم). الرقمة والحلقة والعِراض والمقص ما تلف */
const WROT={bb:['مفتوح',1],hl:['فاتح',2],mg:['راسه',0],th:['راسه',0],ms:['راسه',0],bk:['راسه',0],msh:['سنونه',1],md:['راسه',3],mt:[0,0],hy:[0,0,['واقفة','نايمة']],ql:[0,0,['نايمة','واقفة']],mf:['راسه',0]},wSt=x=>WROT[x]?(WROT[x][0]?4:2):1;
/* اتجاه كل علامة: كل خطوة ربع لفّة مع عقارب الساعة. الوسوم القديمة بدون اتجاه = ٠ */
const wR=w=>w.m.map((x,i)=>(((w.r&&+w.r[i])||0)&3)%wSt(x));
const wCopy=w=>({m:w.m.slice(),r:wR(w),pos:w.pos});
const wKey=w=>wOk(w)?w.m.map((x,i)=>x+(wR(w)[i]?':'+wR(w)[i]:'')).join('-')+'@'+w.pos:'';
const wMk=(x,r)=>{const d=WROT[x];return WM[x]+(!d?'':d[0]?' '+d[0]+' '+WDIR[(d[1]+r)%4]:' '+(d[2]||WTWO)[r])};
const wName=w=>wOk(w)?w.m.map((x,i)=>wMk(x,wR(w)[i])).join(' و')+' على '+WPOS[w.pos]:'';
function wDraw(w,s,title){if(!wOk(w))return'';return'<span class="wsm" role="img" aria-label="'+(title?esc(title)+': ':'')+'وسم '+wName(w)+'" title="'+wName(w)+'">'+w.m.map((m,i)=>wGlyph(m,s,wR(w)[i])).join('')+'</span>'}
/* صاحب الوسم: اللي عنده نفس التركيبة ونفس المكان، والأول هو اللي ما خذاه بموافقة أحد */
function wOwner(w,except){const k=wKey(w);if(!k)return null;const all=[G.me,...G.others].filter(p=>p&&p.season===G.season.num&&p.uid!==except&&wKey(p.wsm)===k);return all.find(p=>!p.wsmBy)||all[0]||null}
function setWasm(p,w){if(!wOk(w))return false;const o=wOwner(w,p.uid);if(o)return false;p.wsm=wCopy(w);p.wsmBy=null;p.wpend=null;log(p,'صار وسمك: '+wName(w))}
async function wasmRequest(w){const me=G.me,o=wOwner(w,me.uid);if(!o||!wOk(w))return'';let msg='';
 await wtxn([me.uid,o.uid],[],docs=>{const p=docs[me.uid],t=docs[o.uid];if(!t||wKey(t.wsm)!==wKey(w)){msg='هذا الوسم ما عاد عند '+o.name+'، تقدر تثبّته لك';return false}
  t.wreq=(t.wreq||[]).filter(r=>r.uid!==p.uid).concat([{uid:p.uid,name:p.name,w:wCopy(w)}]).slice(-10);p.wpend={uid:t.uid,name:t.name,w:wCopy(w)};
  log(t,p.name+' يبي يشاركك وسمك ('+wName(w)+')، رد عليه من تبويب الشيخ');log(p,'طلبت من '+t.name+' يوافق تشاركه وسمه')});return msg}
async function wasmAnswer(u,yes){const me=G.me;let msg='';
 await wtxn([me.uid,u],[],docs=>{const p=docs[me.uid],t=docs[u],r=(p.wreq||[]).find(x=>x.uid===u);p.wreq=(p.wreq||[]).filter(x=>x.uid!==u);if(!r)return;
  const live=t&&t.wpend&&t.wpend.uid===p.uid&&wKey(t.wpend.w)===wKey(r.w);if(!live){log(p,(r.name||'اللاعب')+' سحب طلبه على الوسم');return}
  t.wpend=null;if(yes){if(wKey(p.wsm)!==wKey(r.w)){msg='غيّرت وسمك، فما عاد فيه شي تشاركه';log(t,p.name+' غيّر وسمه، اختر وسم ثاني');return}t.wsm=wCopy(r.w);t.wsmBy=p.uid;log(p,'وافقت إن '+t.name+' يشاركك وسمك لهالموسم');log(t,p.name+' وافق، وصار وسمه وسمك لهالموسم: '+wName(r.w))}
  else{log(p,'ما وافقت إن '+t.name+' يشاركك وسمك');log(t,p.name+' ما وافق تشاركه وسمه، اختر وسم ثاني')}});return msg}
let wErr='';
function wasmCard(me){const w=ui.wsm||null,cur=wOk(me.wsm),ed=ui.wed||!cur,req=(me.wreq||[]).filter(r=>wOk(r.w));
 let h='<div class="card"><h3><span>'+IC('camel')+' وسمك</span><span class="mut">لهالموسم</span></h3>';
 h+=cur?'<div class="row" style="align-items:center">'+wDraw(me.wsm,26)+'<span>'+wName(me.wsm)+'</span></div>'+(me.wsmBy?'<div class="mut">تشاركه مع '+esc((G.byUid[me.wsmBy]||{}).name||'صاحبه')+' بموافقته.</div>':''):'<div class="mut">ما عندك وسم. ركّب وسمك من علامة إلى ثلاث، واختر مكانه على الناقة.</div>';
 req.forEach(r=>{h+='<div class="alert n" style="margin-top:6px"><b>'+esc(r.name)+'</b> يبي يشاركك وسمك '+wDraw(r.w,16)+'. توافق؟<div class="row"><button class="pri" data-act="wyes" data-v="'+esc(r.uid)+'">أوافق</button><button data-act="wno" data-v="'+esc(r.uid)+'">ما أوافق</button></div></div>'});
 if(me.wpend&&wOk(me.wpend.w))h+='<div class="mut" style="margin-top:6px">تنتظر موافقة '+esc(me.wpend.name)+' على وسمه '+wDraw(me.wpend.w,16)+'. وإذا ما رد، تقدر تختار وسم ثاني.</div><div class="row"><button data-act="wcan">ألغِ الطلب</button></div>';
 if(!ed)return h+'<div class="row"><button data-act="wed">غيّر الوسم</button></div></div>';
 const m=(w&&w.m)||[],pos=(w&&w.pos)||'',nw={m,r:(w&&w.r)||[],pos},rr=wR(nw),o=m.length&&pos?wOwner(nw,me.uid):null,same=wKey(nw)&&wKey(nw)===wKey(me.wsm);
 h+='<div class="mut" style="margin-top:8px">العلامات ('+N(m.length)+' من '+N(WMAX)+'):</div><div class="row">'+Object.keys(WM).map(k=>'<button data-act="wadd" data-v="'+k+'" '+(m.length>=WMAX?'disabled':'')+' aria-label="أضف '+WM[k]+'">'+wGlyph(k,18)+' '+WM[k]+'</button>').join('')+'</div>';
 h+='<div class="mut">مكانه على الناقة:</div><div class="row">'+Object.keys(WPOS).map(k=>'<button data-act="wpos" data-v="'+k+'" aria-pressed="'+(pos===k)+'">'+WPOS[k]+'</button>').join('')+'</div>';
 h+='<div class="row" style="align-items:center"><span class="mut">وسمك:</span>'+(m.length?'<span class="wsm">'+m.map((x,i)=>WROT[x]?'<button data-act="wrot" data-v="'+i+'" style="padding:2px 4px" aria-label="لف '+WM[x]+'، الحين '+wMk(x,rr[i])+'">'+wGlyph(x,26,rr[i])+'</button>':wGlyph(x,26)).join('')+'</span><span>'+m.map((x,i)=>wMk(x,rr[i])).join(' و')+(pos?' على '+WPOS[pos]:'')+'</span><button data-act="wdel">امسح آخر علامة</button>':'<span class="mut">اختر علامة</span>')+'</div>'+(m.some(x=>WROT[x])?'<div class="mut">اضغط على العلامة في وسمك تلفها: فوق، يمين، تحت، يسار.</div>':'');
 if(o)h+='<div class="mut">هذا وسم '+esc(o.name)+'. تقدر تطلب موافقته تشاركه، أو تغيّر علامة أو مكان.</div><div class="row"><button class="pri" data-act="wask" '+(me.wpend?'disabled':'')+'>اطلب موافقة '+esc(o.name)+'</button>'+(cur?'<button data-act="wedx">إلغاء</button>':'')+'</div>';
 else h+='<div class="row"><button class="pri" data-act="wset" '+(m.length&&pos&&!same?'':'disabled')+'>ثبّت الوسم</button>'+(cur?'<button data-act="wedx">إلغاء</button>':'')+'</div>'+(same?'<div class="mut">هذا وسمك الحين.</div>':'');
 if(wErr)h+='<div class="mut" style="color:var(--bad)">'+wErr+'</div>';
 return h+'<div class="mut">كل وسم لصاحبه، وما يتكرر إلا بموافقة صاحبه. وفي الموسم الجاي كل واحد يختار من جديد.</div></div>'}
document.addEventListener('click',async e=>{const b=e.target.closest('button[data-act]');if(!b||!G.me)return;const a=b.dataset.act,v=b.dataset.v;if(a[0]!=='w'||!['wadd','wdel','wpos','wset','wask','wcan','wyes','wno','wed','wedx','wrot'].includes(a))return;
 const w=ui.wsm=ui.wsm||{m:[],r:[],pos:''};w.r=wR(w);wErr='';
 try{if(a==='wadd'){if(w.m.length<WMAX&&WM[v]){w.m.push(v);w.r.push(0)}}else if(a==='wdel'){w.m.pop();w.r.pop()}else if(a==='wrot'){const i=+v;if(WROT[w.m[i]])w.r[i]=(w.r[i]+1)%wSt(w.m[i])}else if(a==='wpos'){if(WPOS[v])w.pos=v}
 else if(a==='wed'){ui.wed=1;ui.wsm=wOk(G.me.wsm)?wCopy(G.me.wsm):{m:[],r:[],pos:''}}else if(a==='wedx'){ui.wed=0;ui.wsm=null}
 else if(a==='wset'){const nw=wCopy(w);if(wOwner(nw,G.me.uid))wErr='هذا الوسم مأخوذ';else if(await act(p=>setWasm(p,nw))){ui.wed=0;ui.wsm=null}}
 else if(a==='wask'){wErr=await wasmRequest(wCopy(w));if(!wErr){ui.wed=0;ui.wsm=null}}
 else if(a==='wcan')await act(p=>{if(!p.wpend)return false;log(p,'ألغيت طلبك على وسم '+p.wpend.name);p.wpend=null});
 else if(a==='wyes'||a==='wno')wErr=await wasmAnswer(v,a==='wyes')}catch(er){wErr='ما ضبط، جرّب مرة ثانية'}
 refresh()});
/* رسم الوسم على الناقة نفسها في المخيم: على الرقبة أو الفخذ أو الخد. لون الوسم أغمق من لون الناقة، وعلى الإبل الغامقة أفتح */
const WCV={};function wShapes(m){if(WCV[m])return WCV[m];const out=[];String(WSVG[m]||'').replace(/<(path|circle)([^>]*)\/>/g,(z,t,a)=>{const at=k=>{const r=a.match(new RegExp(k+'="([^"]*)"'));return r?r[1]:''};out.push(t==='path'?{d:new Path2D(at('d'))}:{c:[+at('cx'),+at('cy'),+at('r')],f:at('fill')==='currentColor'})});return WCV[m]=out}
function wBrand(w,up,gz,hx,hy,ang,b){if(!wOk(w)||typeof Path2D==='undefined')return;const n=parseInt(String(b).slice(1),16),lum=((n>>16&255)*.3+(n>>8&255)*.59+(n&255)*.11)/255,col=lum<.35?mix(b,.6,'#f4e2bc'):mix(b,.62,'#1a0d06'),r=wR(w);
 const mark=(i,x,y,s)=>{g.save();g.translate(x,y);g.scale(s/24,s/24);if(r[i]){g.translate(12,12);g.rotate(r[i]*Math.PI/2);g.translate(-12,-12)}g.strokeStyle=g.fillStyle=col;g.lineWidth=3.4;g.lineCap=g.lineJoin='round';
  for(const p of wShapes(w.m[i])){if(p.d)g.stroke(p.d);else{g.beginPath();g.arc(p.c[0],p.c[1],p.c[2],0,Math.PI*2);p.f?g.fill():g.stroke()}}g.restore()};
 const k=w.m.length;g.save();
 if(w.pos==='fk'){const s=5.4,st=s*.95;for(let i=0;i<k;i++)mark(i,-11.5-s/2+(k-1-i-(k-1)/2)*st,up+1.5-s/2,s)}
 else if(w.pos==='rq'){const s=3.6,st=s*1.05,cx=gz?16.5:20.6,cy=gz?up+2.5:up-7;for(let i=0;i<k;i++)mark(i,cx-s/2,cy-s/2+(i-(k-1)/2)*st,s)}
 else{const s=2.3,st=s*.95;g.translate(hx,hy);g.rotate(ang);for(let i=0;i<k;i++)mark(i,.6-s/2+(k-1-i-(k-1)/2)*st,.4-s/2,s)}
 g.restore()}
