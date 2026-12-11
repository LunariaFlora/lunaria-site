"""Two original childhood vignettes and the offline Archive OS concept painting."""
from art import art, root, sky, moonlake, rover, ink, steel, shadow, blue, ice, paper
from PIL import Image, ImageDraw
from random import Random
from math import sin

def study(attic):
    w,h=256,124
    im=Image.new("RGB",(w,h),"#b4c5d3");d=ImageDraw.Draw(im);rng=Random(93)
    for row in range(10):
        for x in range(-18 if row%2 else 0,w,31):
            d.rectangle((x,row*11,x+29,row*11+9),fill=rng.choice(["#c2ced7","#bdcad4","#c8d4da"]))
    for x,y in ([(88,-9),(117,-9)] if attic else [(29,9),(106,9),(183,9)]):
        if attic:
            d.polygon([(x,y),(x+25,y),(x+12,y+38),(x-13,y+38)],fill=ink)
            d.polygon([(x+3,y),(x+23,y),(x+10,y+34),(x-10,y+34)],fill=ice)
        else:
            d.pieslice((x-4,y,x+44,y+45),180,360,fill=shadow)
            d.rectangle((x-4,y+23,x+44,72),fill=shadow)
            d.pieslice((x,y+4,x+40,y+44),180,360,fill="#dde9ee")
            d.rectangle((x,y+23,x+40,68),fill="#d6e3ec")
            d.rectangle((x+19,y+7,x+21,69),fill=steel)
            d.line((x,42,x+40,42),fill=steel,width=2)
    if attic:
        for start in [-48,54,156,253]:
            d.polygon([(start,0),(start+11,0),(start+59,51),(start+48,51)],fill=shadow)
        d.rectangle((0,48,255,53),fill=ink);d.rectangle((20,56,68,94),fill=steel,outline=shadow)
        for i in range(6):
            x=rng.randrange(23,54);y=rng.randrange(58,78);d.rectangle((x,y,x+12,y+12),fill=paper,outline=blue)
            d.line((x+2,y+4,x+9,y+4),fill=steel);d.point((x+5,y+2),fill=ink)
    else:
        for x in [0,228]:
            d.rectangle((x,23,x+26,94),fill=ink)
            for y in [43,64,84]:
                for j in range(5):d.rectangle((x+2+j*5,y-rng.randrange(9,17),x+4+j*5,y-2),fill=rng.choice([steel,blue,ice]))
                d.line((x,y,x+26,y),fill=paper)
    d.polygon([(0,92),(255,92),(255,124),(0,124)],fill="#9babbb")
    for x in range(-40,300,20):d.line((128+(x-128)*.65,92,x,124),fill="#889caf")
    d.polygon([(51,86),(185,81),(207,97),(61,105)],fill=paper,outline=ink)
    for x,y in [(61,105),(194,98),(57,89)]:d.rectangle((x,y,x+4,y+20),fill=shadow)
    d.polygon([(61,105),(207,97),(207,101),(61,109)],fill=steel,outline=shadow)
    d.polygon([(91,91),(147,87),(159,94),(101,99)],fill=ice,outline=steel)
    if attic:
        for x in range(102,141,7):d.line((x,91,x+5,96),fill=blue)
        d.ellipse((141,84,152,91),outline=ink,width=2);d.line((151,90,160,94),fill=ink,width=2)
    else:
        d.line((124,89,132,96),fill=steel)
        for x in [70,76,82,176,182]:
            d.rectangle((x,76,x+1,89),fill=paper);d.point((x,75),fill=ice)
    return im
study(False).save(art/"castle.png")
study(True).save(art/"attic.png")

def concept():
    # A CRT terminal at the window, looking out over the morning cloud bank.
    im=sky((544,306));d=ImageDraw.Draw(im);rng=Random(188)
    d.ellipse((381,33,416,68),fill="#f4f4e9")
    for i in range(6):
        x=rng.randrange(20,520);y=rng.randrange(32,162)
        d.line((x-1,y,x+1,y),fill=paper);d.line((x,y-2,x,y+2),fill=paper)
    for x in [32,356,508]:
        d.rectangle((x-3,0,x+5,230),fill="#8ba2b5");d.line((x+5,0,x+5,230),fill=paper,width=2)
    d.rectangle((0,195,543,201),fill="#819aaf");d.line((0,195,543,195),fill=paper,width=2)
    d.polygon([(0,228),(544,205),(544,306),(0,306)],fill="#b8cbd7")
    for i in range(240):
        x=rng.randrange(544);y=rng.randrange(231,306);d.line((x,y,x+rng.randrange(2,22),y-1),fill="#b1c4d1")
    d.ellipse((83,230,348,254),fill="#98aebe")
    d.polygon([(117,77),(227,52),(307,64),(192,94)],fill="#e5e9e6",outline=shadow)
    d.polygon([(117,77),(192,94),(193,211),(122,190)],fill="#a5bbc9",outline=shadow)
    d.polygon([(192,94),(307,64),(304,182),(193,211)],fill="#e0e6e6",outline=shadow)
    d.polygon([(202,101),(296,77),(293,164),(202,190)],fill=shadow,outline=ink)
    d.polygon([(208,105),(290,84),(288,158),(208,180)],fill="#a8c2d7",outline=ink)
    for j in range(7):
        d.line((214,138+j*4,241+j%3*8,131+j*4),fill="#daebf2")
    for j in range(8):
        d.line((126+j*5,97+j,127+j*5,131+j),fill=shadow)
    d.polygon([(176,205),(274,182),(290,196),(190,224)],fill="#d3dfe3",outline=shadow)
    d.polygon([(179,223),(291,194),(292,202),(179,233)],fill=steel,outline=shadow)
    d.polygon([(204,236),(319,207),(362,224),(238,258)],fill=ice,outline=shadow)
    for j in range(4):
        for i in range(12):
            x=216+i*8+j*6;y=236-i*2+j*3
            d.line((x,y,x+5,y-1),fill=steel,width=2)
    r=rover.resize((93,63),Image.Resampling.NEAREST);im.paste(r,(348,164),r)
    d.line([(302,194),(341,193),(358,198),(369,207),(365,214)],fill=shadow,width=2)
    target=root/"concept";target.mkdir(exist_ok=True)
    im.resize((1632,918),Image.Resampling.NEAREST).save(target/"morning-terminal.png")
concept()

def instrument(component):
    im=Image.new("RGB",(300,140),"#d8e4ed");d=ImageDraw.Draw(im)
    for x in range(0,300,9):
        for y in range(0,140,9):d.point((x,y),fill="#98adc0")
    if component=="chip":
        for row in range(9):
            x=111+row*8
            d.line([(x,44),(x-20,36),(x-30,22),(x-47,22)],fill=steel)
            d.line([(x,91),(x+18,102),(x+33,105),(x+45,120)],fill=steel)
            d.rectangle((x-49,21,x-46,23),fill=shadow)
        d.polygon([(61,62),(151,30),(230,63),(145,104)],fill=blue,outline=shadow)
        d.polygon([(61,62),(145,100),(145,107),(61,70)],fill=steel,outline=shadow)
        d.polygon([(145,100),(230,63),(230,70),(145,107)],fill=shadow,outline=ink)
        for j in range(9):
            for direction in [-1,1]:
                x=145+direction*(6+j*8)
                y=94-j*3.5
                d.line((x,y,x,y+8),fill=paper,width=3)
                d.line((x,y+8,x+direction*4,y+10),fill=shadow,width=2)
        d.polygon([(88,62),(151,40),(205,64),(145,91)],fill=shadow,outline=ink)
        d.polygon([(102,60),(151,44),(193,63),(146,82)],fill=ice,outline=steel)
        d.line([(132,61),(129,64),(135,66)],fill=ink,width=2)
        d.line([(159,55),(164,58),(159,62)],fill=ink,width=2)
    else:
        for j,(x,y,r) in enumerate([(112,84,34),(153,61,30),(187,41,24)]):
            pts=[]
            for i in range(48):
                a=i*2*3.14159/48;rr=r*(.83 if i%4 in (0,3) else 1.)
                pts.append((x+rr*cos(a),y+rr*sin(a)*.58))
            d.polygon([(a,b+6) for a,b in pts],fill=shadow,outline=ink)
            d.polygon(pts,fill=[blue,ice,paper][j],outline=ink)
            d.ellipse((x-r*.43,y-r*.25,x+r*.43,y+r*.25),fill=steel,outline=shadow)
            d.ellipse((x-r*.25,y-r*.12,x+r*.25,y+r*.15),fill=ink)
        for x,y in [(66,100),(223,41)]:d.line((x-6,y,x+6,y),fill=steel);d.line((x,y-4,x,y+4),fill=steel)
    im.save(art/(component+".png"))

from math import cos
instrument("chip")
instrument("gears")

