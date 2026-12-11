"""Build Archive OS's original pixel illustrations entirely offline with Pillow."""
from pathlib import Path
from math import sin, cos, pi
from random import Random
from PIL import Image, ImageDraw, ImageFont

root = Path(__file__).parent
art = root / "art"
art.mkdir(exist_ok=True)
ink, shadow, steel, blue, ice, paper = "#364a68", "#536a8b", "#859eba", "#a9c4da", "#dae7ef", "#f8f8f2"

def sky(size, night=False, clouds=True):
    w,h = size
    im = Image.new("RGB", size)
    d = ImageDraw.Draw(im)
    rng = Random(32)
    top, bottom = ((78,103,149),(210,218,236)) if night else ((195,216,235),(228,236,244))
    for y in range(h):
        d.line((0,y,w,y), fill=tuple(round(a+(b-a)*y/h) for a,b in zip(top,bottom)))
    for _ in range(w//3):
        x,y = rng.randrange(w),rng.randrange(h)
        d.point((x,y),fill="#eef5fa")
    for _ in range(w//75+2):
        x,y = rng.randrange(w),rng.randrange(h)
        d.line((x-2,y,x+2,y),fill=paper)
        d.line((x,y-3,x,y+3),fill=paper)
    if clouds:
        for row,(base,col) in enumerate([(.80,"#c6d8e7"),(.86,"#d4e3ef"),(.92,"#e2ecf3"),(.99,"#eff4f7")]):
            pts = []
            for x in range(-5,w+6,2):
                f = x/w
                bump = .07*cos(f*2*pi)+.032*sin(f*16+row*2)+.016*sin(f*79+row)+.009*sin(f*170)
                pts.append((x,round((base-bump)*h)))
            d.polygon(pts+[(w,h),(0,h)],fill=col)
            d.line(pts,fill="#f1f6fa")
    if clouds:
        # Shallow banks of cumulus. The sloping bank is built in pixel space so
        # the cloud silhouettes stay round on a wide desktop wallpaper.
        for level,col,lit in [(0,"#d2e1ed","#e4eef5"),(1,"#deebf3","#edf4f8"),(2,"#eaf2f7","#f7f9f9")]:
            mask=Image.new("1",size);pen=ImageDraw.Draw(mask)
            for x in range(-40,w+50,6):
                f=x/w
                y=h*(.82+.079*level+.06*sin(f*4.4-1)+.02*cos(f*22+level))
                radius=(10+12*(1+sin(f*30+level*5))/2)*w/760
                pen.ellipse((x-radius,y-radius,x+radius,y+radius),fill=1)
                if y<h:pen.rectangle((x-radius*.65,y,x+radius*.65,h),fill=1)
            im.paste(lit,(0,0,w,h),mask)
            im.paste(col,(0,1,w,h+1),mask)
        for i in range(95):
            x=rng.randrange(w);y=rng.randrange(int(.90*h),h)
            if im.getpixel((x,y))[0]>218:
                d.line((x,y,x+rng.randrange(2,9),y),fill="#eff5f8")
    return im

def robot(eyes=True):
    im=Image.new("RGBA",(176,119))
    d=ImageDraw.Draw(im)
    def pt(x,y,z):
        return round(87+x*.87-y*.69), round(96+x*.28+y*.38-z)

    def poly(coords,col,outline=ink):
        d.polygon([pt(*p) for p in coords],fill=col,outline=outline)
    def box(x,y,z,a,b,c,colors):
        X,Y,Z=x+a,y+b,z+c
        poly([(x,Y,z),(X,Y,z),(X,Y,Z),(x,Y,Z)],colors[1])
        poly([(X,y,z),(X,Y,z),(X,Y,Z),(X,y,Z)],colors[2])
        poly([(x,y,Z),(X,y,Z),(X,Y,Z),(x,Y,Z)],colors[0])
    def track(y):
        def profile(r):
            return [(x+r*cos(i*pi/18),12+r*sin(i*pi/18)) for x,start in [(34,-9),(-34,9)] for i in range(start,start+19)]
        coords=profile(10)
        poly([(x,y,z) for x,z in coords],shadow)
        for i,p in enumerate(coords):
            q=coords[(i+1)%len(coords)]
            poly([(p[0],y,p[1]),(q[0],y,q[1]),(q[0],y+9,q[1]),(p[0],y+9,p[1])],steel if i%3==0 else shadow)
        poly([(x,y+9,z) for x,z in coords],ink)
        for x in [-33,-17,0,17,33]:
            for r,col in [(7.5,blue),(5.5,shadow),(3.7,ice),(1.5,steel)]:
                poly([(x+r*cos(i*pi/8),y+9,12+r*sin(i*pi/8)) for i in range(16)],col,None)
        for x in range(-33,34,6):
            d.line([pt(x,y,22),pt(x+1,y+9,22)],fill=ice)
    track(-29)
    box(-37,-23,14,75,46,12,(ice,steel,blue))
    box(-35,-22,26,68,41,7,(paper,blue,steel))
    track(19)
    box(-24,-14,33,33,28,10,(paper,blue,steel))
    for i in range(5):
        d.line([pt(16+i*2,-11,34),pt(16+i*2,10,34)],fill=shadow)
    box(-16,-8,43,13,14,9,(blue,steel,shadow))
    box(-28,-17,52,39,33,26,(paper,"#bacde1","#93acc9"))
    # Front-facing navy glass, shallow inset glass rim, twin luminous lenses
    poly([(-25,16,57),(7,16,57),(7,16,74),(-25,16,74)],ink)
    for x in ([-17,-2] if eyes else []):
        poly([(x-2,17,62),(x+2,17,62),(x+2,17,69),(x-2,17,69)],"#e1f5fb",None)
        d.point(pt(x+2,17,69),fill=paper)
    for x in [-22,-18,-14]:
        d.line([pt(x,-8,79),pt(x,3,79)],fill=steel)
    for i in range(3):
        d.line([pt(11,-12+i*4,60),pt(11,-12+i*4,68)],fill=shadow)
    a,b=pt(3,-10,79),pt(3,-10,90)
    d.line((a,b),fill=ink,width=2)
    d.rectangle((b[0]-2,b[1]-2,b[0]+2,b[1]+1),fill=steel,outline=ink)
    for x in [-31,28]:
        for y in [-18,15]:
            d.point(pt(x,y,34),fill=shadow)
    return im

def work_art(model):
    im=Image.new("RGB",(300,140),"#d9e6f0")
    d=ImageDraw.Draw(im)
    for x in range(0,300,9):
        for y in range(0,140,9):
            d.point((x,y),fill="#9ab2c6")
    # Axonometric drafting guides and registration marks
    for x in range(-160,400,20):
        d.line((x,68,x+215,140),fill="#c4d7e5")
        d.line((x,140,x+190,69),fill="#c4d7e5")
    d.polygon([(76,94),(128,73),(222,100),(169,125)],fill="#b8ccde")
    im.paste(model,(62,5),model)
    for x,y,k in [(13,10,1),(287,10,-1),(13,127,1),(287,127,-1)]:
        d.line((x,y,x+6*k,y),fill=steel)
        d.line((x,y,x,y+(5 if y<100 else -5)),fill=steel)
    d.line([(176,48),(205,31),(233,31)],fill=steel)
    d.rectangle((233,30,235,32),fill=shadow)
    d.line([(114,78),(83,66),(62,66)],fill=steel)
    d.rectangle((59,65,61,67),fill=shadow)
    return im

def notebook():
    im=Image.new("RGB",(190,94),"#e2eaf2")
    d=ImageDraw.Draw(im)
    for y in range(7,94,6):
        d.line((0,y,190,y),fill="#d7e2ed")
    d.ellipse((36,61,159,82),fill="#c5d5e4")
    left=[(28,33),(83,23),(99,66),(47,78)]
    right=[(83,23),(137,20),(156,60),(99,66)]
    for dx in range(3,-1,-1):
        for p in [left,right]:
            d.polygon([(x,y+dx) for x,y in p],fill=paper if dx==0 else steel,outline=ink if dx==3 else blue)
    for i in range(6):
        y=36+i*5
        d.line((40+i*2,y,76+i*2,y-7),fill="#9eafc2")
        d.line((93+i*2,y-9,127+i*2,y-11),fill="#b4c1cf")
    d.polygon([(85,24),(89,24),(107,69),(104,68),(102,71)],fill=shadow)
    d.polygon([(122,46),(149,9),(152,9),(155,12),(128,48),(120,53)],fill=shadow,outline=ink)
    d.line((127,43,150,12),fill=ice)
    d.polygon([(122,46),(127,48),(120,53)],fill=paper,outline=ink)
    return im

def moonlake():
    im=sky((230,120),True,False)
    d=ImageDraw.Draw(im)
    d.ellipse((139,10,168,39),fill="#f3f4ea")
    for x,y in [(147,17),(153,25),(160,20),(145,30)]:
        d.rectangle((x,y,x+2,y),fill="#dce2e4")
    rng=Random(64)
    for base,col,seed in [(61,"#a8bad7",4),(65,"#8b9ebb",1),(78,"#748aa9",8)]:
        pts=[(x,base+round(7*sin(x/22+seed)+5*sin(x/13+seed)+2*sin(x/4))) for x in range(-1,234,2)]
        d.polygon(pts+[(230,91),(0,91)],fill=col)
        d.line(pts,fill="#cdd8e7")
    d.rectangle((0,86,230,120),fill="#a4b9cf")
    for i in range(170):
        x=rng.randrange(230);y=rng.randrange(86,120)
        d.line((x,y,x+rng.randrange(2,16),y),fill=rng.choice(["#c2d3df","#e4e8e7","#91a8c1"]))
    for off,base in [(0,98),(194,101)]:
        for i in range(15):
            x=rng.randrange(39)+off;y=base+rng.randrange(-3,8);h=rng.randrange(9,28)
            d.line((x,y,x,y-h),fill=ink)
            for j in [0,1,2]:
                a=y-h+j*h//5
                d.polygon([(x,a),(x-2-j,a+h//3),(x+2+j,a+h//3)],fill="#536b88")
    return im

rover=robot()
rover.save(art/"rover.png")
work_art(rover).save(art/"work.png")
work_art(robot(False)).save(art/"desktop-rover.png")
notebook().save(art/"writing.png")
moonlake().save(art/"memory.png")
sky((760,420)).save(art/"sky.png")

