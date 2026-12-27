# Verdict Sans: the characters this game uses, cut from Pretendard (OFL). Run: python3 tests/build-font.py <folder with py/ (fonttools, brotli) and x/ (npm pack pretendard, unpacked)>
import sys;sys.path.insert(0,sys.argv[1]+'/py')
import glob
from fontTools import subset
from fontTools.ttLib import TTFont
ch=set(chr(c) for c in range(32,127))|set('“”‘’…·—–−×÷→←▲▼▶◀●○■□★☆✓✗✋⚖›‹「」『』℃％₩±≥≤①②③④⑤⑥⑦⑧⑨')
for a in range(0xB0,0xC9):
    for b in range(0xA1,0xFF):
        ch.add(bytes([a,b]).decode('euc-kr'))
import os;root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
for f in glob.glob(root+'*.js')+glob.glob(root+'case-data/*.json')+[root+'index.html']:
    ch|={c for c in open(f,encoding='utf8').read() if ord(c)<0x10000 and ord(c)>31}
o=subset.Options();o.flavor='woff2';o.layout_features=['kern','liga','calt','tnum','ss05','ccmp','locl','mark','mkmk'];o.name_IDs=['*'];o.notdef_outline=True
f=subset.load_font(sys.argv[1]+'/x/package/dist/web/variable/woff2/PretendardVariable.woff2',o)
s=subset.Subsetter(o);s.populate(text=''.join(ch));s.subset(f)
for n in f['name'].names:
    t=n.toUnicode()
    if n.nameID in(1,3,4,6,16,25) and 'Pretendard' in t:n.string=t.replace('Pretendard Variable','Verdict Sans').replace('PretendardVariable','VerdictSans').replace('Pretendard','VerdictSans')
subset.save_font(f,root+'fonts/verdict-sans.woff2',o);print(len(ch),[a.axisTag+str((a.minValue,a.maxValue)) for a in f['fvar'].axes])
