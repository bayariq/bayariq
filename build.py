# يجمع اللعبة في ملف واحد: python3 build.py
# نسخة التجربة (لاعبين وهميين بدون فايربيس): python3 build.py demo مسار_الملف
import os,re,sys
os.chdir(os.path.dirname(os.path.abspath(__file__)))
out=open('src/page.html').read()
for n in ('icons','net','game','fx','camp','map','harem','market','battle','notes','fog','cap','majlis','fair','away','maz','daily','news','wasm','shd','sky','sbl'):
    tag='/*@%s*/\n'%n
    assert out.count(tag)==1,n
    out=out.replace(tag,open('src/%s.js'%n).read())
for a,c in [('ناقة فردية مميزة', 'ناقة فردية'), ('فرديات مميزة', 'فرديات'), ('الفرديات المميزة', 'الفرديات'), ('المميزة', 'الفردية'), ('مميزة', 'فردية'), ('مميزاً', 'فردياً'), ('حظ المميز', 'حظ الفردية'), ('للمميز', 'للفردية'), ('المميز', 'الفردية')]:out=out.replace(a,c)
if len(sys.argv)>2 and sys.argv[1] in ('demo','trial'): # trial تبدأ من شاشة الدخول
    out=re.sub(r'<script src="https://www.gstatic.com[^>]*></script>\n','',out)
    out=re.sub(r"const DB=location.*","const DB=makeMock();",out)
    out=re.sub(r"const ADMIN_UID='[^']*'","const ADMIN_UID=''",out) # في التجربة الأداري بالاسم
    i=out.rindex('</script>'); out=out[:i]+('window.TRIAL=1;' if sys.argv[1]=='trial' else '')+open('src/demo.js').read()+out[i:]
    out=out.replace('<title>البيارق</title>','<title>البيارق تجربة الخريطة</title>\n<meta name="claude:search" content="لعبة البيارق، نسخة تجربة لخريطة المخيم بالتقريب والتبعيد بإصبعين. فيها مخيم وإبل وجنود وسوق ولاعبين وهميين وشيوخ يمشون بين المخيمات. لعبة استراتيجية بدوية تشبه ترافيان.">')
    out=re.sub(r'<link rel="(apple-touch-icon|icon|manifest)"[^>]*>\n','',out)
    open(sys.argv[2],'w').write('<!DOCTYPE html>\n<html lang="ar" dir="rtl">\n<meta charset="utf-8">\n'+out)
else:
    import hashlib,json
    v=hashlib.sha1(out.encode()).hexdigest()[:10];out=out.replace('@BUILD@',v) # يعرف اللاعب إذا نزلت نسخة أجدد
    open('version.json','w').write(json.dumps({'v':v})+'\n')
    open('index.html','w').write(out)
print(len(out))
