"""Painted pictures into the game: python3 tests/add-art.py <folder with name_123.jpg or name.jpg>
place: art/place/<name>.webp · trip-x: art/trip/x.webp · home0..3: art/home/h0..3.webp · hs-x: art/people/h-x.webp · map-x: art/map/x.webp · st-x: art/street/x.webp · ic-x: art/ic-x.jpg. Then rewrites art/painted.js, the list the game and the worker read."""
import glob,os,re,sys
from PIL import Image
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/art/';best={}
for f in (glob.glob(sys.argv[1]+'/**/*.jpg',recursive=True)+glob.glob(sys.argv[1]+'/**/*.png',recursive=True)) if len(sys.argv)>1 else []:
    if 'temp' in f or 'ref-' in f:continue
    m=re.match(r'(.+?)(?:_(\d{10,}))?\.\w+$',os.path.basename(f));k=m[1].replace('_','-');best[k]=max(best.get(k,(0,'')),(int(m[2] or 0),f))
for k,(_,f) in sorted(best.items()):
    i=Image.open(f).convert('RGB')
    if k.startswith('trip-'):d,n,w='trip',k[5:],760
    elif re.match(r'home\d',k):d,n,w='home','h'+k[4:],760
    elif k.startswith('map-'):d,n,w='map',k[4:],720
    elif k.startswith('st-'):d,n,w='street',k[3:],200
    elif k.startswith('hs-'):d,n,w='people','h-'+k[3:],240
    elif k.startswith('pa-'):d,n,w='family',k[3:],760
    elif k.startswith('ic-'):i.resize((240,240)).save(root+k+'.jpg',quality=86);continue
    elif re.match(r'^[a-z]+$',k):d,n,w='place',k,900
    else:continue
    os.makedirs(root+d,exist_ok=True);i.resize((w,round(w*i.height/i.width)),Image.LANCZOS).save(root+d+'/'+n+'.webp',quality=80,method=6)
L=sorted(os.path.relpath(f,root)[:-5] for d in('place','trip','home','map','street','family','scene','residence','building','office','item','catalog') for f in glob.glob(root+d+'/*.webp'));L+=sorted('people/'+os.path.basename(f)[:-5] for f in glob.glob(root+'people/h-*.webp'));ic=sorted(os.path.basename(f)[:-4] for f in glob.glob(root+'ic-*.jpg'))
open(root+'painted.js','w').write('/* written by tests/add-art.py: the painted pictures there are. A picture that is not here yet falls back to the old drawing */\nself.VERDICT_ART='+__import__('json').dumps(L+ic)+';\n');print(len(L),L)
