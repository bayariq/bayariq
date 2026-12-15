
/* ===== صفحات تُسحب يمين ويسار ===== */
const PG={cur:0,pages:[],pb:{},nav:null,pager:null};
(function(){
 const wrap=document.querySelector('.wrap');
 const st=document.createElement('style');
 st.textContent='#tabs{display:none!important}'
 +'.pgnav{display:flex;gap:6px}.pgnav button{flex:1;min-width:0;padding:7px 2px;font-size:.9rem}'
 +'.pager{display:flex;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;scrollbar-width:none;overscroll-behavior-x:contain}'
 +'.pager::-webkit-scrollbar{display:none}'
 +'.pg{flex:0 0 100%;min-width:0;scroll-snap-align:start;scroll-snap-stop:always;overflow-y:auto;display:flex;flex-direction:column;gap:10px;padding-bottom:24px}'
 +'.pg>*,.pb>*{flex-shrink:0}'
 +'.pg>.sec,.pb>.sec{display:flex;flex-direction:column;gap:10px}'
 +'.gd{border:2px solid var(--line);background:var(--card)}.gd details{border-bottom:1px solid var(--line)}.gd details:last-child{border:0}'
 +'.gd summary{cursor:pointer;padding:10px 12px;font-weight:700;list-style:none;display:flex;justify-content:space-between}'
 +'.gd summary::after{content:"+";color:var(--acc)}.gd details[open] summary::after{content:"−"}'
 +'.gd p{margin:0;padding:0 12px 12px;line-height:1.8;color:var(--mut)}';
 document.head.appendChild(st);
 const el=(c,id)=>{const d=document.createElement('div');if(c)d.className=c;if(id)d.id=id;return d};
 const names=['اللوحة','المخيم','الإبل','الخريطة','الشيخ'];
 const nav=el('pgnav','pgnav');nav.innerHTML=names.map((n,i)=>'<button data-pg="'+i+'">'+n+'</button>').join('');
 const pager=el('pager','pager');
 const pages=names.map(()=>{const p=el('pg');pager.appendChild(p);return p});
 // اللوحة
 pages[0].append($('alerts'));
 const dx=el('card','dashx');dx.innerHTML='';pages[0].appendChild(dx);
 const g=el('gd');g.innerHTML='<h3 style="margin:0;padding:10px 12px 0">كيف تلعب؟</h3>'
  +'<details open><summary>وش الهدف؟</summary><p>موسم يدوم ٣٠ يوماً. تبني مخيمك وتكبّر إبلك وجيشك، وتتحالف وتهاجم، وفي النهاية الأعلى في الترتيب يفوز.</p></details>'
  +'<details><summary>الذهب</summary><p>الذهب من المنجم، وكل ما طورته زاد. والخيمة تعطيك ١٠٠ ثابتة باليوم وتفتح مستويات باقي المباني. وتقدر ترقّي أكثر من مبنى بنفس الوقت ما دام عندك ذهب.</p></details>'
  +'<details><summary>الإبل والإضراب</summary><p>الإبل تتكاثر لحالها: الناقة الجاهزة تضرب أي بعير جاهز، والحمل ٤٨ ساعة. الإبل الفردية (★) غالية، وتقدر تضربها يدوياً باختيار الفحل. المولود الأنثى بكرة، والذكر حوار.</p></details>'
  +'<details><summary>الغنم والجيش</summary><p>الجنود يتعشون كل يوم الساعة ٨ الليل، كل ١٠ على خروف. إذا قلّت الغنم أكلوا من الإبل الكبيرة، وإذا خلصت ضعف الجيش.</p></details>'
  +'<details><summary>الرتب</summary><p>جندي، عريف، فارس، قايد، عقيد، ثم زعيم. كل رتبة تزيد قوة الجيش حتى ٣٠٪.</p></details>'
  +'<details><summary>الشيخ والزيارات</summary><p>الشيخ يزور لاعب: تحالف، هدنة، إضراب فحل منتج، أخبار، أو هدية. وهو مسافر ما تقدر ترسله ولا تشد مخيمك.</p></details>'
  +'<details><summary>الخريطة والشدّ</summary><p>الخريطة تبيّن مخيمات اللاعبين وبعدها بالساعات. «شُدّ جنبه» ينقل مخيمك جنب حليفك بـ٢٥ ذهب لكل ساعة سفر، مرة كل ٢٤ ساعة، فيصير الإمداد بينكم أسرع.</p></details>'
  +'<details><summary>الهجوم والحماية</summary><p>أول ٧٢ ساعة تحت حماية اللاعب الجديد، وتنتهي لو هاجمت أنت. الهجوم يأخذ وقت سفر بحسب البعد، وإذا جاك هجوم يطلع لك تحذير أحمر.</p></details>';
 pages[0].appendChild(g);
 const go=document.createElement('button');go.className='pri';go.id='gocamp';go.textContent='ادخل المخيم';go.style.padding='12px';go.style.fontSize='1.1rem';pages[0].appendChild(go);
 // المخيم
 pages[1].append($('views'),$('scene'),$('bcard'));
 // الإبل / الخريطة / الشيخ
 const old=$('panel');old.remove();
 [2,3,4].forEach(i=>{const b=el('pb');pages[i].appendChild(b);PG.pb[i]=b});
 PG.pb[2].id='panel';
 wrap.append($('res'),nav,pager); // شريط المعلومات ثابت فوق كل الصفحات
 PG.pages=pages;PG.nav=nav;PG.pager=pager;
})();
const PGT={2:['c','k','m'],3:['g','t'],4:['s','r','l']};
function pgTabs(i){const l=(PGT[i]||[]).slice();if(i===4&&G.me&&G.me.name===ADMIN)l.push('ad');return l}
function pgOfTab(t){for(const i of [2,3,4])if(pgTabs(i).includes(t))return i;return 2}
function pgFit(){const p=PG.pager;if(!p)return;const r=p.getBoundingClientRect();p.style.height=Math.max(320,innerHeight-r.top-8)+'px'}
function pgMark(i){PG.cur=i;PG.nav.querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',j===i));if(i>=2&&!pgTabs(i).includes(tab))tab=pgTabs(i)[0];panel()}
function pgGo(i,instant){PG.pages[i].scrollIntoView({behavior:instant?'instant':'smooth',inline:'start',block:'nearest'});pgMark(i)}
function pgRender(i){const c=PG.pb[i];if(!c)return;const a=document.activeElement;if(a&&(a.tagName==='SELECT'||a.tagName==='INPUT')&&c.contains(a))return;const F={c:pC,s:pS,m:pM,g:pG,k:pK,t:pT,r:pR,l:pL,ad:pAd};c.innerHTML=pgTabs(i).map(t=>F[t]?'<div class="sec">'+F[t]()+'</div>':'').join('')}
panel=function(){if(!G.me)return;const want=pgOfTab(tab);[2,3,4].forEach(i=>{PG.pb[i].id=(i===want?'panel':'')});new Set([PG.cur,want]).forEach(i=>{if(i>=2)pgRender(i)})};
(function(){
 const io=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting&&e.intersectionRatio>.6){const i=PG.pages.indexOf(e.target);if(i>=0&&i!==PG.cur)pgMark(i)}})},{root:PG.pager,threshold:[.6]});
 PG.pages.forEach(p=>io.observe(p));
 PG.nav.addEventListener('click',e=>{const b=e.target.closest('button[data-pg]');if(b)pgGo(+b.dataset.pg)});
 $('gocamp').addEventListener('click',()=>pgGo(1));
 addEventListener('resize',pgFit);
 PG.nav.querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',j===0));
 const _sl=spotLoop;spotLoop=function(){if(typeof spotSel!=='undefined'&&spotSel){const e=document.querySelector(spotSel);if(e){const i=PG.pages.indexOf(e.closest('.pg'));if(i>=0&&i!==PG.cur)pgGo(i,true)}}_sl()};
})();
const _hdr1=hdr;hdr=function(){_hdr1();try{pgFit();const me=G.me,rk=G.players.slice().sort((a,b)=>score(b)-score(a)).findIndex(p=>p===me)+1;const dx=document.getElementById('dashx');if(dx)dx.innerHTML='<h3><span>وضعك</span><span class="mut">ترتيبك '+N(rk)+' من '+N(G.players.length)+'</span></h3><div class="mut">الغنم '+N(me.sheep)+' · الإبل '+N(me.camels.length)+'</div>'}catch(e){console.warn(e)}};
