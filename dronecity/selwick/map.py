"""Draw the review atlas from the exported survey."""
from PIL import Image,ImageDraw,ImageFont,ImageColor
from pathlib import Path
import json
root=Path(__file__).parent
c=json.loads((root/'city-blueprint.json').read_text())
ink='#142e38'; paper='#fbf7ee';water='#cee4e5';red='#b02c37';blue='#155686'
im=Image.new('RGB',(2240,1740),paper);d=ImageDraw.Draw(im)
def label(x,y,t,size=23,color=ink,bold=False,anchor='lm',halo=0):
    font=ImageFont.truetype('arialbd.ttf' if bold else 'arial.ttf',size)
    d.text((x,y),t,font=font,fill=color,anchor=anchor,stroke_width=halo,stroke_fill=paper)
def pin(p,k,color=red,r=18):
    x,y=p
    d.ellipse((x-r,y-r,x+r,y+r),color,outline=paper,width=2)
    label(x,y,k,r+3,paper,True,'mm')
def pt(x,y,*_):return 88+1.6*x,1130-1.6*y
def box(b):return [pt(b[0],b[3]),pt(b[2],b[1])]
def line(seq,color,width):d.line([pt(*p) for p in seq],color,width,joint='curve')
def segment(e):return [c['nodes'][n] for n in e['ends']]
def route(k,color,w):line([c['nodes'][n] for n in c['routes'][k]['nodes']],color,w)
label(50,68,'SELWICK',68,ink,True)
label(455,74,'HALF A PHOTO    /    ISLAND PLAN     +     BUTTER STREET',28,ink,True)
label(2190,74,'01     /     DEVELOPMENT',22,red,True,'rm')
d.rectangle((38,118,1668,1180),water)
for b in c['blocks'].values():
    x,y,X,Y=b['bounds']
    d.rectangle(box([x-12,y-12,X+12,Y+12]),paper)
for k,b in c['blocks'].items():
    d.rectangle(box(b['bounds']),'#'+c['districts'][b['district']]['color'])
for k,b in c['massing'].items():
    d.rectangle(box(b['bounds']),ink if b['height']>15 else '#ffffff',outline='#838d86')
for b in c['public_spaces'].values():d.rectangle(box(b['bounds']),'#72a17a')
for e in c['roads'].values():line(segment(e),paper,int(e['width']*1.6))
for e in c['walks'].values():line(segment(e),'#667876',2)
for k,b in c['blocks'].items():
    x,y=b['bounds'][:2]
    label(*pt(x+87,y+72),k,17,ink,True,'mm',1)
for k,b in c['districts'].items():
    x,y=c['blocks'][b['anchor_block']]['bounds'][:2]
    label(*pt(x+33,y+28),k,21,paper,True,'mm')
route('coral','#ce6338',6);route('green','#17734e',6)
for i,n in enumerate(['Foam','Salt','Basin','Butter','Crown','College','Rim']):
    label(*pt([220,98,-5,-5,-5,98,98][i],100*i),n,19,ink,True,'rm',2)
for i,n in enumerate(['Keel','Capstan','Sort','Galley','Lime','Whey','Lyric','Spa','Edge']):
    label(*pt(i*120,528 if i in [0,8] else 628),n,18,ink,True,'mm',2)
route('post',red,6);route('home',blue,6)
for k,x,y in [('P',300,282),('M',540,282),('W',540,315),('B',540,345)]:pin(pt(x,y),k)
label(110,204,'N',26,ink,True,'mm');d.polygon([(110,144),(99,184),(121,184)],ink)
line([(20,30),(120,30)],ink,6);label(*pt(70,48),'100 m',20,ink,True,'mm')
label(1450,1060,'SOUTH SOUND',21,blue,True,'mm')
label(1706,142,'DISTRICTS    /    SKYLINE',27,ink,True)
for i,(k,b) in enumerate(c['districts'].items()):
    y=200+i*77
    d.rectangle((1706,y-20,1780,y+30),'#'+b['color'])
    label(1743,y+5,k,21,ink,True,'mm')
    label(1796,y-6,b['name'],24,ink,True)
    label(1796,y+20,b['landmark']+'   /   '+str(b['height'])+' m',20)
label(1706,1136,'Green courts   •   Fine lines are footpaths',21)
label(1706,1166,'White streets   •   Dark landmark footprints',21)
label(44,1232,'THE CALL',34,ink,True)
label(280,1232,'P   Leon Print       M   Butter market       W   Suri Wash       B   Coral stop',25,ink,True)
label(2180,1232,'NORTH UP     /     SITE LEVEL +6 m',21,ink,True,'rm')
def pt(x,y,*_):return 60+5.5*(x-240),1670-5.5*(y-280)
d.rectangle((42,1272,2060,1685),'#efe5cd')
for e in c['roads'].values():
    ps=segment(e)
    if all(240<=x<=600 and 300<=y<=350 for x,y,z in ps):line(ps,'#aeb8b5',int(e['width']*5.5))
for e in c['walks'].values():
    ps=segment(e)
    if all(240<=x<=600 and 280<=y<=355 for x,y,z in ps):
        line(ps,paper,16)
        if 'zebra' in e['kind']:line(ps,ink,3)
for k,b in {**c['massing'],**c['sites']}.items():
    x,y,X,Y=b['bounds']
    if 240<=x<X<=600 and y<=349 and Y>=280:
        d.rectangle(box([x,max(280,y),X,min(Y,349)]),'#ffffff' if k in c['sites'] else '#c9bda8',outline=ink,width=2)
route('post',red,7);route('home',blue,7);route('girls',red,7);route('escape','#cd5728',7)
for k,x,y in [('P',300,284),('M',540,284),('W',540,322),('B',540,343)]:pin(pt(x,y),k)
for x,y,t,col in [(400,293,'OUTBOUND    >',red),(400,307,'<    RETURN',blue),(410,300,'B U T T E R     S T R E E T',ink),(501,350,'CORAL    >','#ae4423'),(510,325,'Co-op',ink),(570,325,'Bakery',ink),(565,284,'Market',ink)]:
    label(*pt(x,y),t,19,col,True,'mm',2)
d.rounded_rectangle((64,1280,888,1432),12,paper)
label(86,1315,'PILOT    B43    /    Lime to Whey, including the facing market gate',23,ink,True)
label(86,1356,'Red crosses to the washhouse. Orange continues through the rear door.',21)
line([(265,328),(285,328)],ink,5);label(*pt(288,328),'20 m',18,ink,True)
label(44,1712,'SELWICK    /    960 × 600 m survey grid     •     Coral loop and green pier service shown above     •     Inset clipped at the shop fronts',20)
im.save(root/'city-map.png')


