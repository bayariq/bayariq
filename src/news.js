
/* ===== أخبار البر: سجل عام درامي لأقوى أحداث الموسم، يقراه كل اللاعبين =====
   التخزين: مجموعة news، مستند لكل حدث بمعرّف ثابت من الحدث نفسه (هجوم/أسر/مزاين/راس)
   فما يتكرر الخبر لو أعيدت العملية. الكتابة مرة وحدة عند وقوع الحدث:
   داخل معاملة الحدث نفسه (newsTx)، أو من طابور nq على وثيقة صاحب الحدث للأحداث
   اللي تصير بالمحاكاة (النفوق والهروب) وتُفرَّغ عند حفظ صاحبه (flushNews). */
const NEWS_MAX=50;
const newsItem=(id,k,ic,txt)=>({id,season:G.season.num,t:G.now,ts:Date.now(),k,ic,txt});
function newsTx(tx,id,k,ic,txt){tx.set('news/'+id,newsItem(id,k,ic,txt))}
function newsQ(p,id,k,ic,txt){if(!p)return;const q=p.nq=p.nq||[];if(q.some(x=>x.id===id))return;q.push(newsItem(id,k,ic,txt));if(q.length>20)p.nq=q.slice(-20)}
const NEWS_FLUSHED={};
async function flushNews(){const me=G.me;if(!me||!me.nq||!me.nq.length)return;const items=me.nq.slice();me.nq=[];needSave=true;for(const it of items){if(NEWS_FLUSHED[it.id])continue;NEWS_FLUSHED[it.id]=1;try{await DB.set('news/'+it.id,it)}catch(e){delete NEWS_FLUSHED[it.id]}}}
/* أكبر جيش أُرسل بالموسم (لوثيقة صدّ الهجوم الكبير): newsmeta/s<الموسم>، تُحدَّث داخل معاملة المعركة */
const newsMetaPath=()=>'newsmeta/s'+G.season.num;
/* نفوق فردية أو فحل منتج: البطلة اللي خذت المركز الأول ولبست الوشاح لها صياغة خاصة */
function deathNews(p,c,cause){if(!c||!vip(c))return;const champ=!!(c.sash&&c.sash.r===1),own=p.name;
 if(c.sp){const head='نفقت الفردية «'+c.name+'» ل'+own;
  newsQ(p,'d'+c.id,'death','skull',cause==='age'?(champ?head+' من الكبر، ماتت ميتة الشيوخ… فاديتن روس أهلها':head+' من الكبر، الله يخلف على أهلها')
   :(champ?head+' من الجوع… ماتت جوعانة وهي بطلة، فاديتن روس أهلها':head+' من الجوع، الله يخلف على أهلها'))}
 else newsQ(p,'d'+c.id,'death','skull','نفق الفحل المنتج «'+c.name+'» ل'+own+(cause==='age'?' من الكبر، مات ميتة الشيوخ':' من الجوع')+'، الله يخلف على أهله')}
/* ---- العرض: أعلى تبويب السجل، بدون تبويب أو زر جديد ---- */
let newsSub=false;
function newsListen(){if(newsSub||!G.uid)return;newsSub=true;DB.listen('news',['season','==',G.season.num],l=>{G.news=l.slice().sort((a,b)=>(b.ts||0)-(a.ts||0)).slice(0,NEWS_MAX);if(typeof sheet!=='undefined'&&sheet==='tab'&&tab==='l')refresh()})}
function pNews(){newsListen();const l=G.news||[];return'<div class="card"><h3><span>'+IC('mega')+' أخبار البر</span><span class="mut">'+N(l.length)+'</span></h3><div class="mut">أقوى ما صار بالموسم: المعارك والأسر ونفوق الأبطال وأبطال المزاين، يعرفه كل الشيوخ.</div>'+(l.length?'<div class="log" style="max-height:none;margin-top:6px">'+l.map(n=>'<div>'+IC(n.ic||'mega')+' '+esc(n.txt)+' <span class="mut">· اليوم '+N(Math.floor((n.t||0)/24)+1)+'</span></div>').join('')+'</div>':'<div class="mut" style="margin-top:6px">ما صارت ملاحم للحين. أول كسر مخيم أو أسر أو نفوق بطل ينكتب هنا.</div>')+'</div>'}
GUIDE.push(['أخبار البر','في أعلى تبويب السجل: سجل عام يراه كل اللاعبين، ينكتب فيه تلقائياً أقوى أحداث الموسم لحظة وقوعها: كسر مخيم بغنيمة، أسر شيخ وفديته وفكه وهروبه، نفوق فردية أو فحل منتج، وأبطال أشواط المزاين، وصد الهجمات الكبيرة.']);
