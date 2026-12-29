"""One sheet of nine painted faces into the game: python3 tests/cut-faces.py <folder of sheets> (names of the sheets are below).
A sheet is 3 x 3; the player's sheet is 5 x 2 on nothing (a woman and a man, twenty to sixty-two)."""
import os,sys
from PIL import Image
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/art/'
SHEET={
 '4f97a0e4':'f1-1 m1-3 f2-2 m2-2 f3-14 m3-4 j-f0 l-m1 m1-15','5db603cf':'f1-0 f1-2 f1-3 f1-4 f1-5 f1-6 f1-7 f1-8 f2-0','7702e95f':'f2-1 f2-3 f2-4 f2-5 f2-6 f2-7 f2-8 f3-12 f3-3',
 'b884f2c5':'m1-0 m1-1 m1-2 m1-4 m1-5 m1-6 l-m4 m1-8 m1-9','02173c8f':'m2-11 m2-12 m2-13 m2-14 m2-15 m2-17 m3-6 m3-10 m3-17','356bec92':'m1-7 l-m2 l-m3 l-f1 l-f2 l-f3 l-f4 s-0 s-1',
 '0c4b595c':'f3-0 f3-1 f3-2 f3-4 f3-5 f3-6 f3-7 f3-8 f3-9','377a14c8':'f3-10 f3-11 f3-13 f3-16 f3-15 f3-17 j-f1 j-f2 l-f0','f174d829':'m1-10 m1-11 m1-12 m1-13 m1-14 m1-16 m1-17 m2-3 m2-16',
 '918bb773':'m2-0 m2-1 m2-4 m2-5 m2-6 m2-7 m2-8 m2-9 m2-10','0c0fcdbf':'m3-0 m3-1 m3-2 m3-3 m3-5 m3-7 m3-8 m3-9 m3-11','fecbc477':'m3-12 m3-13 m3-14 m3-15 m3-16 j-m0 j-m1 j-m2 l-m0',
 '97712a1e':'s-2 s-3 c-f0 c-f1 c-f2 c-m0 c-m1 c-m2 h-seoha-m','13079c9d':'h-duchan h-haerin h-junseo h-yuri h-taeung h-daeun h-gipyo h-saebom h-seoha-f',
 'b88abd26':'h-duchan-a h-haerin-a h-junseo-a h-yuri-a h-taeung-a h-daeun-a h-gipyo-a h-saebom-a h-seoha-f-a','9b41bd2b':'l-m5 l-m6 l-m7 l-m8 l-m9 l-m10 l-f5 l-f6 l-f7',
 '771add85':'f1-9 f1-10 f1-11 f1-12 f1-13 f1-14 f1-15 f1-16 f1-17','1e15fd5c':'f2-9 f2-10 f2-11 f2-12 f2-13 f2-14 f2-15 f2-16 f2-17','0a3b6d5c':'f2-18 f2-19 f2-20 f2-21 f2-22 f2-23 f2-24 f2-25 f2-26',
 'aeef0e4b':'m2-18 m2-19 m2-20 m2-21 m2-22 m2-23 m2-24 m2-25 m2-26','47cca566':'s-4 s-5 s-6 s-7 s-8 s-9 s-10 s-11 h-seoha-m-a'}
# things (whole cells), rooms (2 x 2) and single pictures: the same hand
THINGS={'f6d4b6a1':'ic-archive ic-career ic-court ic-desk ic-lecture ic-msg ic-news ic-people ic-tablet','f6a7fcf1':'tile-civil tile-family tile-financial tile-homicide tile-professional tile-property tile-public tile-reputation tile-sexual',
 '1009e1d3':'street/bank street/bar street/car street/days street/estate street/firm street/flea street/gear street/give','7321aec6':'street/lotto street/love street/shop tile-violence evidence-box evidence-cctv evidence-contract evidence-docs evidence-phone'}
ROOMS={'0e2c0c5b':'place/prosecutor place/lawfirm place/smalloffice place/publicoffice','84e00847':'place/corporate place/professor place/assembly place/constitution','b8a16d55':'place/campus place/goshiwon place/highschool courtroom','16d0b608':'home/h0 home/h1 home/h2 home/h3'}
TRIP={'83b41f0c':(4,'gangneung gyeongju busan yeosu jeju ulleung kyoto bangkok istanbul london hague paris rome newyork sydney bali'),'a9c3ddf6':(3,'maldives santorini swiss iceland kenya eurail med canada scene/port'),'9f5d0d8a':(2,'scene/startup scene/pitch scene/ipo scene/closed')}
ONE={'9ca68c7a':['map/town',720,960],'58273c20':['map/campus',720,960],'c52b9868':['map/city',720,960],'1279134f':['hero-studio',1440,810]}
PLAYER='afc5c31c';n=0
for k,names in SHEET.items():
    f=f'{sys.argv[1]}/{k}.png'
    if not os.path.exists(f):continue
    i=Image.open(f).convert('RGB');c=i.width/3
    for j,name in enumerate(names.split()):
        x,y=j%3*c,j//3*c;s=c*.86;x0=x+(c-s)/2;y0=y+c*.035
        i.crop((round(x0),round(y0),round(x0+s),round(y0+s))).resize((320,320),Image.LANCZOS).save(R+'people/'+name+'.webp',quality=82,method=6);n+=1
f=f'{sys.argv[1]}/{PLAYER}.png'
if os.path.exists(f):
    i=Image.open(f).convert('RGBA');i.putalpha(i.getchannel('A').point(lambda v:0 if v<48 else min(255,round((v-48)*255/190))));w,h=i.width/5,i.height/2
    for r,g in enumerate('fm'):
        for j,a in enumerate(['-u','-w','0','1','2']):
            c=i.crop((round(j*w),round(r*h),round((j+1)*w),round((r+1)*h)));b=c.getchannel('A').point(lambda v:255 if v>40 else 0).getbbox();s=b[3]-b[1];m=(b[0]+b[2])/2;s=max(s,b[2]-b[0])
            o=Image.new('RGBA',(s,s));p=c.crop((b[0],b[1],b[2],b[3]));o.paste(p,(round(s/2-(m-b[0])),s-p.height));o.resize((400,400),Image.LANCZOS).save(R+f'judge/{g}{a}.webp',quality=84,method=6);n+=1
def put(i,name,w,h):
    r=w/h;W,H=i.size
    if W/H>r:i=i.crop((round((W-H*r)/2),0,round((W+H*r)/2),H))
    else:i=i.crop((0,round((H-W/r)*.4),W,round((H-W/r)*.4+W/r)))
    i=i.resize((w,h),Image.LANCZOS);f=R+name;os.makedirs(os.path.dirname(f),exist_ok=True);i.save(f+('.webp' if '/' in name else '.jpg'),quality=84 if '/' in name else 88,**({'method':6} if '/' in name else {'optimize':True}))
for d,g in((THINGS,3),(ROOMS,2)):
    for k,names in d.items():
        f=f'{sys.argv[1]}/{k}.png'
        if not os.path.exists(f):continue
        i=Image.open(f).convert('RGB');cw,ch=i.width/g,i.height/g
        for j,name in enumerate(names.split()):
            x,y=j%g*cw,j//g*ch;c=i.crop((round(x)+3,round(y)+3,round(x+cw)-3,round(y+ch)-3))
            w,h=(240,240) if name[:3]=='ic-' else (512,512) if name[:4]=='tile' else (240,240) if name[:3]=='str' else (800,600) if name[:3]=='evi' else (900,675) if name[:3]=='pla' else (1280,720) if name=='courtroom' else (900,506)
            put(c,name,w,h);n+=1
for k,(g,names) in TRIP.items():
    f=f'{sys.argv[1]}/{k}.png'
    if not os.path.exists(f):continue
    i=Image.open(f).convert('RGB');cw,ch=i.width/g,i.height/g
    for j,name in enumerate(names.split()):
        x,y=j%g*cw,j//g*ch;put(i.crop((round(x)+3,round(y)+3,round(x+cw)-3,round(y+ch)-3)),name if '/' in name else 'trip/'+name,760,428);n+=1
for k,(name,w,h) in ONE.items():
    f=f'{sys.argv[1]}/{k}.png'
    if os.path.exists(f):
        i=Image.open(f).convert('RGB');put(i,name,w,h);n+=1
        if name=='hero-studio':
            e=i.crop((round(i.width*.46),0,i.width,i.height)).resize((900,round(900*i.height/(i.width*.54))));paper=Image.new('RGB',(1000,e.height+60),i.getpixel((60,60)));W,H=e.size   # the robe leaves the picture softly
            m=Image.new('L',e.size);m.putdata([round(255*min(1,(W-1-x)/150)*min(1,(H-1-y)/70)) for y in range(H) for x in range(W)]);paper.paste(e,(20,10),m);put(paper,'entry-art',900,719)
            put(i.crop((0,round(i.height*.1),i.width,round(i.height*.1+i.width*.375))),'banner-gavel',1200,450)
print(n)
