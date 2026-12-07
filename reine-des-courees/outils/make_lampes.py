import math, io
from PIL import Image
from playwright.sync_api import sync_playwright
V={
 'bronze':dict(m=['#4a2a12','#e0a060','#a8662e','#3a200c'],g='#ff9a40',glass='#ffd2a0',sp=3,rays=0,emb=0),
 'argent':dict(m=['#4a525c','#ffffff','#b8c0ca','#3a4048'],g='#bfe4ff',glass='#eaf6ff',sp=5,rays=0,emb=0),
 'or':dict(m=['#6a4a04','#fff4b0','#e0b020','#5a3e02'],g='#ffd84a',glass='#fff4c0',sp=8,rays=1,emb=0),
 'mythique':dict(m=['#3a060c','#ff9a9a','#c41e2e','#2a0408'],g='#ff2a3a',glass='#ffc0c4',sp=10,rays=1,emb=1),
}
N=30
def svg(v,t):
    m=v['m'];g=v['g'];P=2*math.pi
    pulse=1+.07*math.sin(P*t); fl=1+.09*math.sin(P*t*3)+.04*math.sin(P*t*5)
    s=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="-45 -32 190 200" width="380" height="400">
<defs>
<linearGradient id="mt" x1="0" x2="1"><stop offset="0" stop-color="{m[0]}"/><stop offset=".35" stop-color="{m[1]}"/><stop offset=".6" stop-color="{m[2]}"/><stop offset="1" stop-color="{m[3]}"/></linearGradient>
<linearGradient id="mtv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{m[1]}"/><stop offset=".5" stop-color="{m[2]}"/><stop offset="1" stop-color="{m[3]}"/></linearGradient>
<radialGradient id="halo"><stop offset="0" stop-color="{g}" stop-opacity=".75"/><stop offset=".45" stop-color="{g}" stop-opacity=".28"/><stop offset="1" stop-color="{g}" stop-opacity="0"/></radialGradient>
<radialGradient id="gl" cx=".5" cy=".5" r=".6"><stop offset="0" stop-color="#ffffff"/><stop offset=".35" stop-color="{v['glass']}"/><stop offset="1" stop-color="{g}"/></radialGradient>
<radialGradient id="fl"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#ffffff" stop-opacity=".95"/><stop offset="1" stop-color="{g}" stop-opacity="0"/></radialGradient>
</defs>'''
    if v['rays']:
        rot=30*t
        s+=f'<g transform="translate(50 70) rotate({rot:.2f})" opacity="{.28+.08*math.sin(P*t):.3f}">'+''.join(f'<path d="M0 0 L-5 -95 L5 -95Z" fill="{g}" transform="rotate({i*30})"/>' for i in range(12))+'</g>'
    s+=f'<circle cx="50" cy="70" r="{78*pulse:.2f}" fill="url(#halo)"/>'
    # handle
    s+='<path d="M36 26 Q36 2 50 2 Q64 2 64 26" fill="none" stroke="url(#mt)" stroke-width="5"/><rect x="40" y="10" width="20" height="8" rx="3" fill="url(#mt)"/>'
    s+='<rect x="22" y="24" width="56" height="12" rx="5" fill="url(#mt)"/><rect x="22" y="24" width="56" height="3" rx="1.5" fill="#fff" opacity=".35"/>'
    # glass + flame
    s+=f'<path d="M26 36 h48 l-4 66 h-40z" fill="url(#gl)" opacity="{.88+.08*math.sin(P*t):.3f}"/>'
    s+=f'<g transform="translate(50 72) scale({1/fl**.3:.3f} {fl:.3f})"><ellipse cx="0" cy="0" rx="17" ry="27" fill="url(#fl)"/><path d="M0 -20 C7 -8 9 0 9 6 A9 9 0 0 1 -9 6 C-9 0 -6 -8 0 -20Z" fill="#fff" opacity=".9"/></g>'
    s+='<path d="M26 36 h48 l-4 66 h-40z" fill="none" stroke="url(#mt)" stroke-width="6" stroke-linejoin="round"/><path d="M50 36 v66 M34 36 l4 66 M66 36 l-4 66" stroke="url(#mtv)" stroke-width="3"/>'
    s+='<path d="M28 38 h8 l-1 62 h-4z" fill="#fff" opacity=".3"/>'
    # base
    s+='<rect x="18" y="102" width="64" height="16" rx="6" fill="url(#mt)"/><rect x="18" y="102" width="64" height="4" rx="2" fill="#fff" opacity=".3"/><rect x="24" y="118" width="52" height="12" rx="4" fill="url(#mtv)"/><rect x="24" y="126" width="52" height="4" rx="2" fill="#000" opacity=".3"/>'
    # sparkles
    pts=[(8,30),(92,26),(2,92),(100,86),(20,2),(84,124),(12,128),(96,6),(-14,60),(114,56)]
    for i in range(v['sp']):
        x,y=pts[i];k=max(0,math.sin(P*(t+i*0.37)))**2;r=2+5*k
        if k>0.02: s+=f'<path d="M{x} {y-r} L{x+r*.28} {y-r*.28} L{x+r} {y} L{x+r*.28} {y+r*.28} L{x} {y+r} L{x-r*.28} {y+r*.28} L{x-r} {y} L{x-r*.28} {y-r*.28}Z" fill="#fff" opacity="{k:.2f}"/><circle cx="{x}" cy="{y}" r="{r*.35:.2f}" fill="{g}" opacity="{k:.2f}"/>'
    if v['emb']:
        for i in range(9):
            ph=(t+i/9)%1;x=50+(i%3-1)*18+6*math.sin(P*(ph*1.5+i));y=110-ph*130
            s+=f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{2.6*(1-ph)+.6:.2f}" fill="{"#ffd0a0" if i%2 else g}" opacity="{(1-ph)*.9:.2f}"/>'
    return s+'</svg>'
def bayer(n=4):
    M=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];return [[(M[y][x]+.5)/16 for x in range(4)] for y in range(4)]
B=bayer()
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':380,'height':400})
    for name,v in V.items():
        frames=[]
        for f in range(N):
            pg.set_content(f'<html><body style="margin:0;background:transparent">{svg(v,f/N)}</body></html>')
            png=pg.screenshot(omit_background=True,clip={'x':0,'y':0,'width':380,'height':400})
            frames.append(Image.open(io.BytesIO(png)).convert('RGBA'))
        # webp with full alpha
        frames[0].save(f'lampe_{name}.webp',save_all=True,append_images=frames[1:],duration=50,loop=0,lossless=False,quality=90,method=6)
        # gif: ordered-dither alpha
        import numpy as np
        T=np.tile(np.array(B),(100,96))[:400,:380]*0.92+0.04
        gf=[]
        for im in frames:
            a_=np.asarray(im).copy()
            vis=(a_[:,:,3]/255)>T
            rgb=Image.fromarray(a_[:,:,:3])
            pal=rgb.quantize(colors=255,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE)
            arr=np.asarray(pal).copy();arr[~vis]=255
            pi=Image.fromarray(arr.astype('uint8'),'P');pi.putpalette(pal.getpalette())
            gf.append(pi)
        gf[0].save(f'lampe_{name}.gif',save_all=True,append_images=gf[1:],duration=50,loop=0,transparency=255,disposal=2)
        print(name,'ok')
    b.close()
