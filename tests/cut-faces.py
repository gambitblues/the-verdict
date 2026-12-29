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
 '97712a1e':'s-2 s-3 c-f0 c-f1 c-f2 c-m0 c-m1 c-m2 h-seoha-m','13079c9d':'h-duchan h-haerin h-junseo h-yuri h-taeung h-daeun h-gipyo h-saebom h-seoha-f'}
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
print(n)
