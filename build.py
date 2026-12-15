# يجمع اللعبة في ملف واحد: python3 build.py
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
out=open('src/page.html').read()
for n in ('net','game','fx','pager','camp'):
    tag='/*@%s*/\n'%n
    assert out.count(tag)==1,n
    out=out.replace(tag,open('src/%s.js'%n).read())
for a,c in [('ناقة فردية مميزة', 'ناقة فردية'), ('فرديات مميزة', 'فرديات'), ('الفرديات المميزة', 'الفرديات'), ('المميزة', 'الفردية'), ('مميزة', 'فردية'), ('مميزاً', 'فردياً'), ('حظ المميز', 'حظ الفردية'), ('للمميز', 'للفردية'), ('المميز', 'الفردية')]:out=out.replace(a,c)
open('index.html','w').write(out)
print(len(out))
