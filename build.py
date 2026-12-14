import re,sys
TAGS='''<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#2f2a5a">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="البيارق">
<link rel="apple-touch-icon" href="icon-180.png">
<link rel="icon" href="icon-180.png">
<link rel="manifest" href="manifest.webmanifest">
'''
SRC='/tmp/claude-0/-home-claude/a685eb53-235b-5933-bbd1-43b8316a4461/scratchpad/bay2/index.html'
L=open(SRC).read().split('\n')
def ln(a,b=None):  # 1-based inclusive
    return '\n'.join(L[a-1:(b or a)])
def fn_last(name):
    s='\n'.join(L); i=s.rindex('function '+name+'(')
    # take until next line starting with 'function ' or 'const ' or '/*' or 'document.'
    m=re.search(r'\n(?=function |const |let |/\*|document\.|newGame)',s[i+5:])
    return s[i:i+5+m.start()] if m else s[i:]
head='\n'.join(L[0:57])
head=head.replace('<title>البيارق المرحلة الأولى</title>','<title>البيارق</title>\n'+TAGS)
head=re.sub(r'<meta name="claude:[^>]*>\n','',head)
head=head.replace('<h1>البيارق · المرحلة الأولى</h1>','<h1>البيارق</h1>')
head=head.replace('<div class="row" id="speed"></div>','<div class="row" id="speed" style="justify-content:space-between"></div>')
css_extra='''
[hidden]{display:none!important}
#login{position:fixed;inset:0;z-index:50;background:var(--bg);display:flex;align-items:center;justify-content:center;padding:20px}
#login .box{width:100%;max-width:380px;display:flex;flex-direction:column;gap:10px;border:2px solid var(--line);background:var(--card);padding:18px}
#cpick{position:fixed;inset:0;z-index:60;background:var(--bg);display:flex;align-items:center;justify-content:center;padding:20px}#cpick .box{width:100%;max-width:380px;display:flex;flex-direction:column;gap:10px;border:2px solid var(--line);background:var(--card);padding:18px}#lcol button,#ccol button{min-width:78px;border-color:rgba(0,0,0,.4)}
#sheikh{position:fixed;left:0;right:0;bottom:0;z-index:55;padding:12px max(16px,env(safe-area-inset-left,0px)) calc(12px + env(safe-area-inset-bottom,0px));display:flex;justify-content:center}#sheikh .box{width:100%;max-width:560px;background:#2a1c10;color:#f5e3bd;border:2px solid #f5e3bd;box-shadow:3px 3px 0 rgba(0,0,0,.45);padding:12px;display:flex;flex-direction:column;gap:8px}#shm{white-space:pre-line;line-height:1.7}#sheikh button{background:#f5e3bd;color:#2a1c10;border-color:#f5e3bd}
#spotblock{position:fixed;inset:0;z-index:52}#spot{position:fixed;z-index:53;border:3px solid #ffd36a;box-shadow:0 0 0 100vmax rgba(0,0,0,.6);pointer-events:none;animation:pls 1s ease-in-out infinite}@keyframes pls{50%{border-color:#fff}}#sheikh .srow{display:flex;gap:10px;align-items:flex-start;flex:none;min-height:114px}#sheikh .box>*{flex:none}#shimg{position:static!important;inset:auto!important;width:72px!important;height:114px!important;image-rendering:pixelated;flex:none}#sheikh .scol{display:flex;flex-direction:column;gap:6px;min-width:0}#shopts{display:flex;flex-wrap:wrap;gap:6px}
#login h2{margin:0;font-size:1.5rem}
input[type=text],input[type=password]{font:inherit;padding:9px;border:2px solid var(--line);background:var(--bg);color:var(--fg);width:100%}
.err{color:var(--bad);font-weight:700}.ok{color:var(--ok)!important}
</style>'''
head=head.replace('</style>',css_extra,1)
login='''<div id="login"><div class="box"><h2>البيارق</h2>
<div id="lform" style="display:flex;flex-direction:column;gap:10px"><div class="mut">لعبة استراتيجية للشباب، موسمها ٣٠ يوماً. اكتب اسمك في اللعبة وكلمة سر (٦ خانات فأكثر). للتسجيل الجديد اختر «سجّل».</div>
<div class="mut">لون إبلك (لازم تختاره عند التسجيل). الألوان للشكل فقط وما تغيّر القوة.</div><div class="row" id="lcol"></div>
<input type="text" id="lname" placeholder="اسمك في اللعبة" autocomplete="username" maxlength="20">
<input type="password" id="lpw" placeholder="كلمة السر" autocomplete="current-password">
<input type="password" id="lpw2" placeholder="أعد كلمة السر (للتسجيل الجديد فقط)" autocomplete="new-password">
<div id="lerr" class="err" hidden></div>
<div class="row"><button class="pri" id="bin">ادخل</button><button id="bup">سجّل</button></div></div>
<div id="lblock" hidden class="err">حسابك موقوف. تواصل مع الأداري.</div></div></div>
<div id="spotblock" hidden></div><div id="spot" hidden></div>
<div id="sheikh" hidden><div class="box"><div class="srow"><canvas id="shimg" width="24" height="38"></canvas><div class="scol"><b id="shn"></b><div id="shm"></div></div></div><div id="shopts"></div><div class="row"><button class="pri" id="shnext">التالي</button><button id="shskip">تخطّى</button></div></div></div>
<div id="cpick" hidden><div class="box"><h2>اختر لون إبلك</h2><div class="mut">تبدأ كل إبلك بهذا اللون، وباقي الألوان تجيك بالنهب أو الشراء من السوق. الألوان للشكل فقط وما تغيّر القوة. تختار مرة وحدة.</div><div class="row" id="ccol"></div></div></div>
<script src="https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js"></script>
<script src="https://www.gstatic.com/firebasejs/10.14.1/firebase-auth-compat.js"></script>
<script src="https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore-compat.js"></script>
<script>'''
# head ends with "<script>\n'use strict';" at lines 56-57? find
head=head.replace("<script>\n'use strict';",login+"\n'use strict';")
if "'use strict'" not in head: head+="\n"+login+"\n'use strict';"
consts='\n'.join([ln(59,66),ln(68,71)])
consts=consts.replace('const BN=','const BN=')  # keep
rules='\n'.join([ln(73,78),ln(87),ln(89),ln(94,96),ln(99)])
scene=ln(131,187)
scene=scene.replace("function frame(ms){const t=ms/1000,","function frame(ms){if(!G||!G.me){requestAnimationFrame(frame);return}const t=ms/1000,")
scene=scene.replace("const t=ms/1000,ph=Math.floor(t*4),me=G.me,fc=FLAGC[me.color]","const t=ms/1000,ph=Math.floor(t*4),me=G.me,fc=FLAGC[me.color]")
ui0="let view='camp',selT=null,selB=null,tab='c',selPct=1;\nfunction bar(a,b){return'<div class=\"bar\"><i style=\"width:'+Math.min(100,Math.max(0,a/b*100))+'%\"></i></div>'}"
pieces=[]
pieces.append(ln(216,217))  # pregStage, pregTxt
for n in ['advice','bCard','tCard','chipsUI']:
    pieces.append(fn_last(n))
pieces.append(ln(397)); pieces.append(ln(398)) # sheepSp, _af
pieces.append(fn_last('armyFrame'))
pieces.append(fn_last('selopt'))
for n in ['pC','pS','pM','pK','pT','pL']:
    pieces.append(fn_last(n))
ui='\n'.join(pieces)
ui=ui.replace("يا فالح","يا '+me.name+'").replace("'يا '+me.name+'، جاك","'يا '+me.name+'، جاك")
ui=ui.replace("'فالح · الجيش'","me.name+' · الجيش'")
ui=ui.replace("(me.al?'<div>'+me.al.mem.map(x=>x.name).join('، ')+'</div><div class=\"mut\">'+me.al.terms.map(t=>TERM[t]).join('، ')","(alOf(me)?'<div>'+alOf(me).mem.map(x=>x.name).join('، ')+'</div><div class=\"mut\">'+alOf(me).terms.map(t=>TERM[t]).join('، ')")
ui=ui.replace('function pK(){','function pK0(){')
ui=ui.replace('function pC(){','function pC0(){')
ui=ui.replace("'<tr><td>'+(k.sp?'★ ':'')+k.name+'</td>","'<tr><td>'+(k.sp?'★ ':'')+k.name+' <button data-act=\"ren\" data-v=\"'+k.id+'\">✎</button></td>",1)
ui=ui.replace("G.mk.map(","me.mk.map(")
ui=ui.replace("back=G.att.filter(a=>a.from===me&&a.kind==='back')","back=me.ret")
ui=ui.replace("back.map(a=>'<div class=\"mut\">جيشك راجع بعد '+D1(a.at-G.now)+'س</div>')","back.map(a=>'<div class=\"mut\">جيشك راجع بعد '+D1(a.at-G.now)+'س</div>')")
out=head+'\n'+open('src/net.js').read()+'\n'+consts+'\n'+rules+'\n'+scene+'\n'+ui0+'\n'+ui+'\n'+open('src/game.js').read()+'\n'+open('src/fx.js').read()+'\n'+open('src/pager.js').read()+'\n</script>\n'
for a,c in [('ناقة فردية مميزة','ناقة فردية'),('فرديات مميزة','فرديات'),('الفرديات المميزة','الفرديات'),('المميزة','الفردية'),('مميزة','فردية'),('مميزاً','فردياً'),('حظ المميز','حظ الفردية'),('للمميز','للفردية'),('المميز','الفردية')]:out=out.replace(a,c)
open('index.html','w').write(out)
print(len(out))
