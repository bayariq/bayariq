/* ---- الوسم: يركّبه اللاعب من علامة إلى ثلاث، ويختار مكانه على الناقة. وسم لكل لاعب بالموسم، وإذا كان مأخوذ يطلب موافقة صاحبه (الموافقة لهالموسم بس) ---- */
const WM={mt:'المطرق',ar:'العارض',hq:'الحلقة',hl:'الهلال',mh:'المحجان',sh:'الشعبة',bb:'الباب'},WPOS={rq:'الرقبة',fk:'الفخذ',kd:'الخد'},WMAX=3;
const WSVG={mt:'<path d="M12 3v18"/>',ar:'<path d="M3 12h18"/>',hq:'<circle cx="12" cy="12" r="7"/>',hl:'<path d="M15 4a8 8 0 1 0 0 16"/>',mh:'<path d="M12 21V8a4 4 0 0 1 8 0"/>',sh:'<path d="M12 21v-9M12 12L6 4M12 12l6-8"/>',bb:'<path d="M6 5h12v14H6"/>'};
const wGlyph=(m,s,r)=>'<svg viewBox="0 0 24 24" width="'+(s||18)+'" height="'+(s||18)+'" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(r?'<g transform="rotate('+r*90+' 12 12)">'+(WSVG[m]||'')+'</g>':(WSVG[m]||''))+'</svg>';
const wOk=w=>!!(w&&Array.isArray(w.m)&&w.m.length>=1&&w.m.length<=WMAX&&w.m.every(m=>WM[m])&&WPOS[w.pos]);
const WROT={hl:['فاتح يمين','فاتح لتحت','فاتح يسار','فاتح لفوق'],mh:['راسه لفوق','راسه يمين','راسه لتحت','راسه يسار'],sh:['فروعها لفوق','فروعها يمين','فروعها لتحت','فروعها يسار'],bb:['مفتوح يسار','مفتوح لفوق','مفتوح يمين','مفتوح لتحت']};
/* اتجاه كل علامة: ٠ إلى ٣، كل خطوة ربع لفّة مع عقارب الساعة. الحلقة والمطرق والعارض ما تلف. الوسوم القديمة بدون اتجاه = ٠ */
const wR=w=>w.m.map((x,i)=>WROT[x]?((w.r&&+w.r[i])||0)&3:0);
const wCopy=w=>({m:w.m.slice(),r:wR(w),pos:w.pos});
const wKey=w=>wOk(w)?w.m.map((x,i)=>x+(wR(w)[i]?':'+wR(w)[i]:'')).join('-')+'@'+w.pos:'';
const wMk=(x,r)=>WM[x]+(WROT[x]?' '+WROT[x][r]:'');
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
 h+='<div class="row" style="align-items:center"><span class="mut">وسمك:</span>'+(m.length?'<span class="wsm">'+m.map((x,i)=>WROT[x]?'<button data-act="wrot" data-v="'+i+'" style="padding:2px 4px" aria-label="لف '+WM[x]+'، الحين '+WROT[x][rr[i]]+'">'+wGlyph(x,26,rr[i])+'</button>':wGlyph(x,26)).join('')+'</span><span>'+m.map((x,i)=>wMk(x,rr[i])).join(' و')+(pos?' على '+WPOS[pos]:'')+'</span><button data-act="wdel">امسح آخر علامة</button>':'<span class="mut">اختر علامة</span>')+'</div>'+(m.some(x=>WROT[x])?'<div class="mut">اضغط على العلامة في وسمك تلفها: فوق، يمين، تحت، يسار.</div>':'');
 if(o)h+='<div class="mut">هذا وسم '+esc(o.name)+'. تقدر تطلب موافقته تشاركه، أو تغيّر علامة أو مكان.</div><div class="row"><button class="pri" data-act="wask" '+(me.wpend?'disabled':'')+'>اطلب موافقة '+esc(o.name)+'</button>'+(cur?'<button data-act="wedx">إلغاء</button>':'')+'</div>';
 else h+='<div class="row"><button class="pri" data-act="wset" '+(m.length&&pos&&!same?'':'disabled')+'>ثبّت الوسم</button>'+(cur?'<button data-act="wedx">إلغاء</button>':'')+'</div>'+(same?'<div class="mut">هذا وسمك الحين.</div>':'');
 if(wErr)h+='<div class="mut" style="color:var(--bad)">'+wErr+'</div>';
 return h+'<div class="mut">كل وسم لصاحبه، وما يتكرر إلا بموافقة صاحبه. وفي الموسم الجاي كل واحد يختار من جديد.</div></div>'}
document.addEventListener('click',async e=>{const b=e.target.closest('button[data-act]');if(!b||!G.me)return;const a=b.dataset.act,v=b.dataset.v;if(a[0]!=='w'||!['wadd','wdel','wpos','wset','wask','wcan','wyes','wno','wed','wedx','wrot'].includes(a))return;
 const w=ui.wsm=ui.wsm||{m:[],r:[],pos:''};w.r=wR(w);wErr='';
 try{if(a==='wadd'){if(w.m.length<WMAX&&WM[v]){w.m.push(v);w.r.push(0)}}else if(a==='wdel'){w.m.pop();w.r.pop()}else if(a==='wrot'){const i=+v;if(WROT[w.m[i]])w.r[i]=(w.r[i]+1)&3}else if(a==='wpos'){if(WPOS[v])w.pos=v}
 else if(a==='wed'){ui.wed=1;ui.wsm=wOk(G.me.wsm)?wCopy(G.me.wsm):{m:[],r:[],pos:''}}else if(a==='wedx'){ui.wed=0;ui.wsm=null}
 else if(a==='wset'){const nw=wCopy(w);if(wOwner(nw,G.me.uid))wErr='هذا الوسم مأخوذ';else if(await act(p=>setWasm(p,nw))){ui.wed=0;ui.wsm=null}}
 else if(a==='wask'){wErr=await wasmRequest(wCopy(w));if(!wErr){ui.wed=0;ui.wsm=null}}
 else if(a==='wcan')await act(p=>{if(!p.wpend)return false;log(p,'ألغيت طلبك على وسم '+p.wpend.name);p.wpend=null});
 else if(a==='wyes'||a==='wno')wErr=await wasmAnswer(v,a==='wyes')}catch(er){wErr='ما ضبط، جرّب مرة ثانية'}
 refresh()});
