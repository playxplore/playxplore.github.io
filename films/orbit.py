"""Render a Transformer film with its existing narration.
From the repository root run .venv/bin/python films/orbit.py problem (or basics, tokens, embeddings)
"""
from pathlib import Path
import sys,json
level=sys.argv[1]
embedding=json.loads(Path('data/embeddings.json').read_text())['first']['numbers']
tokens=json.loads(Path("data/tokens.json").read_text())["sentence"]
import math, random, subprocess
from pathlib import Path
from functools import lru_cache
from PIL import Image, ImageDraw, ImageFont
import numpy as np

random.seed(28)
stars=[(random.randrange(1280), random.randrange(720),random.random()*6) for _ in range(185)]
y,x=np.mgrid[:720,:1280]
light=np.exp(-((x-820)**2+(y-540)**2)/260000)
bg=Image.fromarray(np.stack([14+57*light,19+26*light,57+100*light],2).astype('uint8'))
cyan, gold, white, navy='#73f8ff','#ffcf53','#f8f6ff','#111638'
words='The animal didn’t cross the street because it was too'.split()
@lru_cache(None)
def font(size):
    return ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Rounded Bold.ttf',size)

def frame(t):
    img=bg.copy()
    d=ImageDraw.Draw(img)
    def text(x,y,s,size,c=white):
        d.text((x,y),s,font=font(size),fill=c,anchor='mm')
    def circle(x,y,r,c):
        d.ellipse((x-r,y-r,x+r,y+r),fill=c)
    def chip(x,y,s,c,sz=31):
        r=font(sz).getlength(s)/2+21
        d.rounded_rectangle((x-r,y-29,x+r,y+33),23,'#121433')
        d.rounded_rectangle((x-r,y-31,x+r,y+27),23,c)
        text(x,y-3,s,sz,navy if c in (cyan,gold,white) else white)
    def ease(v):
        v=min(1,max(0,v))
        return v*v*(3-2*v)
    for a,b,p in stars:
        circle((a+t*(2+p))%1280,b,1+.8*math.sin(p+t),'#9badee')
    # A planet on the horizon, with two layers of atmospheric glow.
    for r,c in [(1560,'#6962da'),(1556,'#959fff'),(1551,'#37307a'),(1535,'#211e57')]:
        circle(640,2145+7*math.sin(t),r,c)
    def orbit(a,b,u):
        x,y=a
        X,Y=b
        return x+(X-x)*u,y+(Y-y)*u-160*u*(1-u)
    if level=="embeddings":
        if t<20.52:
            text(640,102,'A label' if t<7.9 else 'An embedding',56)
            chip(640,224,'scared',gold,44)
            if t<7.9:
                if t>2: chip(640,400,'12008',cyan,50)
            else:
                for i,v in enumerate(embedding):
                    x=150+i*140
                    u=ease((t-8-i*.32)*1.6)
                    if not u: continue
                    h=280*v*u
                    d.rounded_rectangle((x-31,min(365,365-h),x+31,max(365,365-h)),4,cyan if v>0 else gold)
                    text(x,501,f'{v:.3f}',27)
                d.line((75,365,1205,365),white,2)
                if t>12.6: text(640,559,'First 8 of 768 learned values',31)
        else:
            text(640,95,'Which words go together?' if t<33.63 else 'What about word order?',51)
            groups=[['scared','frightened','terrified','afraid'],['cat','dog'],['red','blue'],['one','two','three']]
            zoom=ease((t-26.6)*1.3)
            for i,group in enumerate(groups):
                if i and t<27.22+(i-1)*1.15: continue
                cx,cy=[(640,360-99*zoom),(228,415),(1030,415),(640,491)][i]
                for j,s in enumerate(group):
                    k=ease((t-(21 if not i else 27.22+(i-1)*1.15)-.27*j)*1.25)
                    if not k: continue
                    a=j*math.pi*2/len(group)+.13*math.sin(t)
                    r=(1-k)*300+(126-58*zoom if not i else 73)
                    x=cx+math.sin(a)*r*(2 if i==0 else 1.5)
                    y=cy+math.cos(a)*r
                    d.line((cx,cy,x,y),'#8b94ed',3)
                    chip(x,y,s,[gold,cyan,white,'#8057db'][i],28)
                circle(cx,cy,6,white)
        return img
    if level=='basics':
        def arrow(angle,length,color):
            a=math.radians(angle)
            def pt(l,w):
                return 640+l*math.cos(a)+w*math.sin(a),370-l*math.sin(a)+w*math.cos(a)
            d.line([pt(0,0),pt(length-20,0)],color,12)
            d.polygon([pt(length,0),pt(length-34,19),pt(length-34,-19)],color)
        if t<7.56:
            text(640,140,'From words to numbers',56)
            chip(640,260,'animal',gold,45)
            for j,v in enumerate(['1','2','0']):
                u=ease((t-3.2-j*.46)*1.5)
                if u: chip(640+(j-1)*152*u,348+100*u,v,cyan,42)
            text(640,553,'Example vector',30)
        elif t<23.11:
            text(640,99,'The dot product' if t>=10.77 else 'A vector',56)
            if t<17.36:
                d.line((400,370,880,370),'#7377bd',3)
                d.line((640,165,640,510),'#7377bd',3)
                arrow(63.435,166*ease((t-7.56)*2)+35,cyan)
                chip(897,229,'[1, 2, 0]',cyan)
                if t>10.77:
                    arrow(26.565,166*ease((t-10.77)*2)+35,gold)
                    chip(987,347,'[2, 1, 0]',gold)
                    text(640,552,'1 × 2   +   2 × 1   +   0 × 0'+('   =   4' if t>14.7 else ''),43)
            else:
                deg=90*(ease((t-19.34)*2)+ease((t-21.09)*2))
                d.ellipse((460,190,820,550),outline='#7975cb',width=3)
                arrow(0,180,cyan)
                arrow(deg,180,gold)
                circle(640,370,10,white)
                text(1000,345,'Unit vectors',28)
                text(1000,410,f'{math.cos(math.radians(deg)):+.2f}',58,gold)
        else:
            real=t>=28.78
            text(640,102,'GPT-2’s next word' if real else 'Softmax',56)
            rows=[('scared',14.85),('close',7.08),('dangerous',6.84)] if real else [('A',66.52),('B',24.47),('C',9.01)]
            for j,(w,v) in enumerate(rows):
                y=245+j*100
                text(238,y,w,34)
                if t<24.89: chip(640,y,str(1-j),cyan)
                else:
                    u=ease((t-(28.78 if real else 24.89)-.13*j)*1.4)
                    d.rounded_rectangle((370,y-17,370+v*u*(37 if real else 9),y+17),10,gold if j==0 else cyan)
                    text(1080,y,f'{v:.2f}%',32)
            text(640,558,'Top three of 50,257 tokens' if real else 'Three possible choices',29)
        return img
    if level=='tokens':
        if t<15:
            text(640,120,'What does GPT-2 read?',55)
            if t<4.07: text(640,320,'The animal didn’t cross the street',48)
            else:
                for j,item in enumerate(tokens[:7]):
                    u=ease((t-5.6-.25*j)*1.8)
                    chip(640+(j-3)*(143+22*u),315+12*math.sin(t+j)*u,item['text'].strip(),gold if j in [2,3] else cyan,27)
                text(640,498,'50,257 possible tokens' if t>9.64 else 'Tokens',45)
        elif t<21.4:
            text(640,114,'How many pieces?',55)
            for j,parts in enumerate([['street'],['hipp','opot','amus']]):
                if j and t<17.1: continue
                y=255+180*j
                u=ease((t-18)*1.2)
                if j and not u: chip(640,y,'hippopotamus',white,41)
                else:
                    for k,w in enumerate(parts): chip(640+(k-j)*(150+70*u),y,w,[cyan,gold,white][k],40)
        else:
            text(640,122,'Eleven tokens' if t<25.14 else 'Every token has an ID',55)
            for j,item in enumerate(tokens):
                x=640+((j%6)-(2.5 if j<6 else 2))*181
                u=ease((t-25.14-j*.22)*2)
                y=281+155*(j//6)-20*math.sin(u*math.pi)
                chip(x,y,str(item['id']) if u>.5 else item['text'].strip(),gold if j in (2,3) else cyan,30)
        return img
    if t<9.7:
        text(640,120,'What comes next?',60)
        for i,w in enumerate(words):
            j=i%5
            a=[267,438,628,806,977,249,462,633,775,937][i]
            b=260+110*(i//5)
            f=ease((t-1.42-i*.26)*4)
            chip(a,b+10*(1-f),w,cyan if f and t<1.96+i*.26 else '#554baa' if f else '#282b62')
        chip(1085,370+5*math.sin(4*t),'?',gold,40)
        if t>4.45:
            for j,s in enumerate(['busy','scared','dangerous']):
                u=ease((t-4.45-.23*j)*2)
                if u: chip(435+195*j,535+(1-u)*235,s,gold if j==1 and t>8.3 else white)
    elif t<20.6:
        text(640,115,'One small memory',56)
        pos=min(9,max(0,(t-12.35)*2.02))
        for i,w in enumerate(words):
            a=640+(i-pos)*204
            if -120<a<1400:
                chip(a,245,w,gold if abs(i-pos)<.5 else '#494292')
        d.polygon([(627,300),(653,300),(640,316)],fill=gold)
        d.rounded_rectangle((170,342,1110,547),48,'#181947','#8682ff',3)
        for i,w in enumerate(words):
            if i>pos+.5: break
            a,b=287+176*(i%5),399+87*(i//5)
            u=ease((pos-i+.5)*1.4)
            v=max(.04,.78**(pos-i+max(0,t-17)*1.3))
            color=tuple(int(a+(b-a)*v) for a,b in zip((24,25,71),(119,247,255)))
            text(a,b-32*(1-u),w,33,color)
    else:
        text(640,95,'The Transformer' if t<27.15 else 'Which words matter?',55)
        for i,w in enumerate(words[:-1]):
            angle=(i-4)*.33
            a=640+538*math.sin(angle)
            b=480-285*math.cos(angle)+6*math.sin(t+i)
            u=ease((t-23.2-i*.27)*1.7)
            c=gold if i in [1,5] and t>27.6 else cyan
            if u:
                line=[orbit((640,511),(a,b),u*j/32) for j in range(33)]
                d.line(line,c if c==gold else '#8295e5',5 if c==gold else 3)
                circle(*orbit((640,511),(a,b),u*((t*.75+i*.22)%1)),7,c)
            chip(a,b,w,c if u else '#5047a4',26)
        chip(640,511,'too',gold,43)
    return img

out=Path(f'film/{level}.mp4')
tmp=out.with_suffix('.new.mp4')
cmd=['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','1280x720','-r','30','-i','-','-i',str(out),'-map','0:v','-map','1:a','-c:a','copy','-pix_fmt','yuv420p','-c:v','libx264','-crf','19','-movflags','+faststart',str(tmp)]
with subprocess.Popen(cmd,stdin=subprocess.PIPE) as proc:
    for n in range(dict(problem=984,basics=1122,tokens=981,embeddings=1131)[level]):
        proc.stdin.write(frame(n/30).tobytes())
if proc.returncode: raise RuntimeError('Encoding failed')
tmp.replace(out)
frame(dict(problem=28.7,basics=20.6,tokens=20,embeddings=25)[level]).save(out.with_suffix('.jpg'),quality=94)
