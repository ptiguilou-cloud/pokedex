import json,re
from PIL import Image
import numpy as np
U='/home/claude/univ/'
OUT='/home/claude/build/'
C=156
BGS=np.array([[44,42,54],[30,28,38],[60,46,20]])
def key(region):
    from scipy import ndimage
    a=np.asarray(region.convert('RGB')).astype(int)
    h,w,_=a.shape
    border=np.concatenate([a[0],a[-1],a[:,0],a[:,-1]])
    bgc=np.median(border,axis=0)
    PG=np.array([30,28,38])
    db=np.abs(a-bgc).max(axis=2);dp=np.abs(a-PG).max(axis=2)
    def comps(near,allow_big,dd):
        lab,n=ndimage.label(near)
        edge=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))
        sizes=ndimage.sum(near,lab,range(n+1))
        means=ndimage.mean(dd,lab,range(n+1))
        keep=np.zeros(n+1,bool)
        for i in range(1,n+1):
            if i in edge or (allow_big and (sizes[i]>1500 or (sizes[i]>=6 and means[i]<thr))): keep[i]=True
        return keep[lab]
    thr=4 if np.abs(bgc-PG).max()>=10 and np.abs(bgc-np.array([44,42,54])).max()>=10 else 1.5
    bg=comps(db<16,True,db)
    if np.abs(bgc-PG).max()>=10: bg|=comps(dp<16,False,dp)
    d=np.minimum(db,np.where(bg,dp,999))
    band=ndimage.binary_dilation(bg,iterations=2)&~bg
    al=np.ones((h,w));al[bg]=0
    soft=np.clip((db-4)/18,0,1)
    al[band]=np.maximum(soft[band],0.35)
    rgba=np.dstack([a,(al*255).astype(int)]).astype('uint8')
    return Image.fromarray(rgba,'RGBA')
def fit(img):
    bb=img.getchannel('A').point(lambda v:255 if v>25 else 0).getbbox()
    cell=Image.new('RGBA',(C,C),(0,0,0,0))
    if not bb: return cell,False
    s=img.crop(bb);w,h=s.size;sc=min(C/w,C/h,1.15)
    s=s.resize((max(1,round(w*sc)),max(1,round(h*sc))),Image.LANCZOS)
    cell.paste(s,((C-s.width)//2,C-s.height),s)
    return cell,True
def atlas(cells,cols=10):
    rows=(len(cells)+cols-1)//cols
    A=Image.new('RGBA',(cols*C,rows*C),(0,0,0,0))
    for i,c in enumerate(cells):A.paste(c,((i%cols)*C,(i//cols)*C))
    return A
FILL={(4,43)}
report={}
for g in (1,2,3,4,5):
    im=Image.open(U+f'planches/planche_gen{g}.png')
    n=99 if g==1 else 100
    cells=[]
    for i in range(n):
        k,c=divmod(i,10)
        if g<5:
            x0=14+190*c;y0=74+215*k;reg=im.crop((x0+2,y0+2,x0+181,y0+156))
        else:
            L=259+236*k;reg=im.crop((192*c+2,L-202,192*c+190,L-4))
        kr=key(reg)
        if (g,i) in FILL:
            from scipy import ndimage
            arr=np.asarray(kr).copy();op=arr[:,:,3]>128
            cl=ndimage.binary_closing(op,structure=np.ones((3,3)),iterations=4)&~op
            arr[cl]=[34,32,42,255];kr=Image.fromarray(arr,'RGBA')
        cell,ok=fit(kr);cells.append(cell)
        if not ok:report.setdefault('empty',[]).append((g,i))
    atlas(cells).save(OUT+f'gen{g}.webp',quality=82,method=6)
# festifs
md=open(U+'Nutons_nouveautes_decembre_2026.md').read()
sec=md.split('## 3.')[1].split('## 4.')[0]
fest=[];season=0
for line in sec.splitlines():
    m=re.match(r'### Saison (\d+)',line)
    if m:season=int(m.group(1));continue
    if line.startswith('- '):
        head=line[2:].split(':')[0]
        for num in re.findall(r'\((\d+)\)',head):fest.append((int(num),season))
print('festifs',len(fest),[sum(1 for f in fest if f[1]==s) for s in range(1,14)])
cells=[];pos=0
for p,rows in (('planche_festifs_1.png',8),('planche_festifs_2.png',7)):
    im=Image.open(U+'planches/'+p)
    for k in range(rows):
        for c in range(10):
            if pos>=len(fest):break
            L=259+236*k;reg=im.crop((192*c+2,L-202,192*c+190,L-4))
            cell,ok=fit(key(reg))
            if not ok: continue  # gap
            cells.append(cell);pos+=1
print('festif cells',len(cells))
atlas(cells).save(OUT+'festifs.webp',quality=82,method=6)
json.dump(fest,open(OUT+'fest.json','w'))
print(report)
