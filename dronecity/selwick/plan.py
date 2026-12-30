"""Selwick design source. Run with Python 3 and Pillow."""
import json,math,heapq
from pathlib import Path
from itertools import combinations
from collections import defaultdict
root=Path(__file__).parent
# name, colour, street treatment, massing, light, anchor block, anchor, height, public space
styles=[
('Slip End','b8d5dd','tar boards, rubber fenders, rope bollards','paired fish sheds','ice blue eaves','B11','Ferry comb',18,'Ticket apron'),
('Kilns','eeb59d','red pavers, black railings','sawtooth workshops','orange furnace slots','B30','Split stacks',43,'Potters yard'),
('Salt Pans','dfd9ae','shell concrete, reed fences','low drying barns','milk glass globes','B50','Brine wheel',17,'Salt garden'),
('East Mole','adc5ce','galvanised rails, blue cobble','barrel vault depots','white mast lights','B61','Cable drum',23,'Freight exchange'),
('Net Town','a1ccc3','teal shingles, brass studs','narrow gable pairs','green ferry lamps','B03','Sail hall',25,'Net mending green'),
('Type Hill','efbc86','butter brick, enamel fascia','flat parapet shop rows','honey fanlights','B33','Type case tower',38,'Reading steps'),
('Butter Ward','f1dca2','cream tile, plum stall canvas','deep halls and dormers','peach awnings, warm opal lamps','B53','Butter dome',24,'Auction court'),
('Theatre Reach','d8b7cb','wine terrazzo, brass canopy','fly towers and arcades','pink marquee spill','B72','Lyric',32,'Dance floor'),
('Orchard','c3d598','limewash, timber benches','staggered cottages','low amber posts','B14','Pear house',16,'Cider lawn'),
('High School','aebcde','blue brick, white stripes','cloister ranges','cool gym strips','B25','Observatory',29,'Ball court'),
('Cistern','a5cabc','green copper, basalt stairs','stepped flats on plinths','turquoise roof wash','B45','Halo tank',54,'Water stair'),
('Cliff Baths','d5bfdf','violet slate, glass windbreaks','bow windows and pools','diffuse pearl roofs','B64','Diving fan',27,'Bath terrace')]
D={f'D{i:02}':dict(zip('name color street forms light anchor_block landmark height square'.split(),s)) for i,s in enumerate(styles)}
z=[2,4,6,6,6,10,14]
def grade(y):
    j=min(5,int(y//100))
    return round(z[j]+(z[j+1]-z[j])*(y/100-j),3)
def xyz(x,y):return [x,y,grade(y)]
def rect(x,y,w,h):return [x,y,x+w,y+h]
blocks={}; masses={}; plazas={}; roads={}; paths={}; nodes={}; graph=defaultdict(dict)
north=['Keel','Capstan','Sort','Galley','Lime','Whey','Lyric','Spa','Edge']
east=['Foam','Salt','Basin','Butter','Crown','College','Rim']
def edge(a,b,mode,name,kind,width):
    def node(p):
        key=mode+'-{}-{}'.format(*p)
        nodes[key]=xyz(*p)
        return key
    u,v=sorted([node(a),node(b)])
    table=roads if mode=='R' else paths
    k=u+'_'+v
    table[k]=dict(ends=[u,v],name=name,kind=kind,width=width)
    graph[u][v]=graph[v][u]=math.dist(nodes[u],nodes[v])
def road(a,b,name,kind='street',width=8):edge(a,b,'R',name,kind,width)
def walk(a,b,kind='sidewalk',name=''):edge(a,b,'F',name,kind,3)
def chain(ps,fn):
    for a,b in zip(ps,ps[1:]):fn(a,b)
cells={(i,j) for j,(lo,hi) in enumerate([(2,6),(1,7),(0,8),(0,8),(0,8),(1,7)]) for i in range(lo,hi)}
for i,j in sorted(cells):
    x,y=i*120,j*100
    b=f'B{i}{j}'
    d=f'D{j//2*4+i//2:02}'
    style=D[d]
    blocks[b]=dict(district=d,bounds=rect(x,y,120,100),buildable=rect(x+10,y+10,100,80))
    for X in [x,x+120]:
        ys=[y,y+100]
        if X in (480,600) and y==300:ys.insert(1,350)
        chain([(X,Y) for Y in ys],lambda a,c:road(a,c,north[X//120]))
    for Y in [y,y+100]:
        road((x,Y),(x+120,Y),east[Y//100],width=10 if Y==300 else 8)
    for X in (x+7,x+113):
        ys=[7,43,57,93] if b=='B43' else [7,50,93]
        chain([(X,y+k) for k in ys],walk)
    for Y in (y+7,y+93):
        chain([(x+k,Y) for k in (7,60,113)],walk)
    if (i+1,j) in cells:
        for Y in (y+7,y+93):walk((x+113,Y),(x+127,Y),'zebra')
    if (i,j+1) in cells:
        for X in (x+7,x+113):walk((X,y+93),(X,y+107),'zebra')
    if b not in ('B43','B42','B22'):
        chain([(x+60,y+k) for k in (7,50,93)],lambda a,c:walk(a,c,'passage'))
        chain([(x+k,y+50) for k in (7,60,113)],lambda a,c:walk(a,c,'passage'))
    for k,(dx,dy) in enumerate([(12,12),(66,12),(12,56),(66,56)]):
        base=rect(x+dx,y+dy,42,32)
        if b=='B22' and k>=2:continue
        if b=='B42' and k>=2:continue
        if b=='B43' and k<2:continue
        if b=='B43':base[1]+=4
        if b==style['anchor_block'] and k==1:
            plazas[b]=dict(bounds=base,name=style['square'])
            continue
        landmark=b==style['anchor_block'] and k==0
        masses[b+'-'+str(k)]=dict(block=b,bounds=base,height=style['height'] if landmark else [8,11,14,10][(i+j+k)%4],use=style['landmark'] if landmark else style['forms'])
road((480,350),(600,350),'Coral loop','bus only',7)
for X in [487,593]:walk((X,343),(X,357),'bus zebra')
chain([(487,343),(540,343),(593,343)],walk)
walk((300,293),(300,307),'raised zebra','Press crossing')
walk((540,293),(540,307),'raised zebra','Sheet crossing')
# Doors are also routing nodes. Coordinates for props and lenses are absolute.
sites={}
def site(key,b,name,box,h,doors,parts,layout,props,cams):
    sites[key]=dict(block=b,name=name,bounds=box,height=h,doors={k:xyz(*v) for k,v in doors.items()},parts=parts,layout=layout,props=props,cameras=cams)
site('P','B22','Leon Print',[292,270,308,288],10,{'street':[300,288]},[1,2,5,6],
'North door 2 m, opens west against wall return. Public bay y282–288. Counter x295–303 at y282, staff gap east. Work bench west, press south, private stair east.',
{'frame':[299,282,7.18],'till':[298,282,7],'cutter':[296,280,7],'drawer':[296,279,6.7],'ledger':[300,281,7],'menus':[305,285,6.4],'stair':[306,274,6]},
{'opening':[[299,284,7.36],[299,282,7.18]],'reverse':[[299,280,7.36],[299,282,7.18]],'split':[[300,281,9],[300,281,7]]})
site('M','B42','Butter market',[530,258,588,288],7,{'west':[540,288],'east':[580,288]},[2,3,4],
'North arcade two open 4 m gates, 5 m clear aisle along y284. Fruit under west arch. Rear rows flank 6 m central aisle to south wall.',
{'board':[538,288,7.25],'phone':[539,286,7.1],'bike':[532,287,6],'cart':[551,291,6]},
{'spot':[[540,286,7.3],[540,311,7.2]],'rip':[[541,289,7.3],[538,288,7.25]],'flight':[[540,289,7.5],[540,311,7.5]]})
site('W','B43','Suri Wash',[531,312,549,332],11,{'front':[540,312],'rear':[540,332]},[2,3,4,5],
'Glazed 1.6 m inward door plus two fixed sidelights, clear x538.6–541.4 z6.2–8.2. Rear door 2 m open. Opaque sides. Keep x538–542 empty through building. Stair to flat along east wall behind solid partition.',
{'drums':[534,321,7],'stair':[547,326,6],'sign':[541,312,7.7],'sheet':[540,312.1,7.2],'bench':[536,315,6.5],'dormer':[540,312,14]},
{'threat':[[540,310,7.58],[540,350,7.7]],'inside':[[540,319,7.3],[540,310,7.55]],'step':[[544,308,7.22],[541,311,7.1]]})
site('B','B43','Coral stop',[535,341,545,346],0,{'pad':[540,343]},[4],
'Open south kerb, flush boarding to eastbound vehicle. No canopy across axis.',
{'flag':[544,345,8.4],'busDoor':[540,348,7.3]},
{'board':[[546,339,7.4],[540,346,7.2]]})
for a,c in [((300,288),(300,293)),((540,288),(540,293)),((540,307),(540,312)),((540,332),(540,343))]:walk(a,c,'approach')
walk((540,312),(540,332),'interior')
walk((580,288),(580,293),'approach')
del paths['F-540-293_F-593-293']
del graph['F-540-293']['F-593-293'],graph['F-593-293']['F-540-293']
chain([(540,293),(580,293),(593,293)],walk)
for name,b,box,h in [('Bindery','B22',[252,256,289,288],11),('Cafe','B22',[311,265,348,288],8),('Cheese','B42',[492,259,526,288],10),('Coop','B43',[492,312,527,337],9),('Baker','B43',[553,312,588,337],12)]:
    masses[name]=dict(block=b,bounds=box,height=h,use=name)

def route(mode,points):
    seq=[]
    for a,b in zip(points,points[1:]):
        start,goal=[mode+'-{}-{}'.format(*p) for p in (a,b)]
        q=[(0,start,[start])]
        seen=set()
        while q:
            cost,u,way=heapq.heappop(q)
            if u==goal:
                seq+=way[bool(seq):]
                break
            if u in seen:continue
            seen.add(u)
            for v,l in graph[u].items():
                if v not in seen:heapq.heappush(q,(cost+l,v,way+[v]))
        else:raise ValueError(goal)
    return dict(nodes=seq,length=round(sum(graph[u][v] for u,v in zip(seq,seq[1:])),2))
P,M,W,B=(300,288),(540,288),(540,312),(540,343)
routes={k:route('F',ps) for k,ps in dict(post=[P,M],iris=[W,M],girls=[M,W],escape=[W,B],home=[W,(300,307),P],ivo=[P,(367,307),W],bluff=[W,(127,307)]).items()}
routes['coral']=route('R',[(480,400),(480,350),(600,350),(600,500),(480,500),(480,400)])
routes['green']=route('R',[(600,300),(120,300),(120,100)])
def inside(small,big):
    return all(big[i]<=small[i]<=small[i+2]<=big[i+2] for i in [0,1])
def overlap(a,b):return all(max(a[i],b[i])<min(a[i+2],b[i+2]) for i in [0,1])
pilot=dict(id='B43',review_bounds=[480,280,600,360],sheet_size=[3.2,2.3],sheet_center=sites['W']['props']['sheet'],
           glass_xz=[538.6,6.2,541.4,8.2],hooks=[[538.5,312.1,8.35],[541.5,312.1,8.35]],
           rear_xz=[539,6,541,8.4],pier_sign=[488,306,8.4])
def validate():
    for mode in 'RF':
        subset={n for n in nodes if n.startswith(mode)}
        seen=set(); todo=[next(iter(subset))]
        while todo:
            u=todo.pop()
            if u in seen:continue
            seen.add(u);todo.extend(graph[u])
        assert seen==subset
    assert all(d['anchor_block'] in plazas for d in D.values())
    objects={**sites,**masses,**plazas}
    for key,obj in objects.items():
        assert inside(obj['bounds'],blocks[obj.get('block',key)]['buildable']),key
    for a,b in combinations(objects,2):
        assert not overlap(objects[a]['bounds'],objects[b]['bounds']),(a,b)
    for k,s in sites.items():
        for x,y,h in s['doors'].values():
            assert nodes[f'F-{x}-{y}']==[x,y,h] and inside([x,y,x,y],s['bounds'])
        for x,y,h in s['props'].values():
            assert inside([x,y,x,y],blocks[s['block']]['bounds']) and 6<=h<=6+max(s['height'],3)
    for table in [roads,paths]:
        for key,e in table.items():
            (x,y,h),(X,Y,H)=[nodes[n] for n in e['ends']]
            assert abs(h-H)<=.041*math.hypot(X-x,Y-y)
            if e['kind']=='interior':continue
            w=e['width']/2
            corridor=[min(x,X)-(w if x==X else 0),min(y,Y)-(w if y==Y else 0),max(x,X)+(w if x==X else 0),max(y,Y)+(w if y==Y else 0)]
            for k,o in objects.items():
                if k!='B':assert not overlap(corridor,o['bounds']),(key,k)
    for key,cam in [('M','spot'),('W','threat')]:
        a,b=sites[key]['cameras'][cam]
        assert a[0]==b[0]==540
        for obj in masses.values():
            assert not overlap([539.9,a[1],540.1,b[1]],obj['bounds'])
    x,y,h=pilot['sheet_center']
    w,t=pilot['sheet_size']
    sheet=[x-w/2,h-t/2,x+w/2,h+t/2]
    assert inside(pilot['glass_xz'],sheet)
    eye,target=sites['W']['cameras']['threat']
    for shift in [-.5,0,.5]:
        for plane,opening in [(312,pilot['glass_xz']),(332,pilot['rear_xz']),(y,sheet)]:
            f=(plane-eye[1])/(target[1]-eye[1])
            X=eye[0]+shift+(target[0]-eye[0]-shift)*f
            Z=eye[2]+(target[2]-eye[2])*f
            assert inside([X,Z,X,Z],opening)
    for k,r in routes.items():
        ns=r['nodes']
        assert all(v in graph[u] for u,v in zip(ns,ns[1:]))
        assert k=='coral' or len(set(ns))==len(ns)
validate()
city=dict(city='Selwick',units='m',axes='X east Y north Z up. glTF (X,Z,-Y). SW grid origin, sea Z0. Bounds xmin ymin xmax ymax. Heights relative to local ground. Cameras eye then target.',
terrain=dict(profile_yz=list(zip(range(0,601,100),z)),interpolation='linear northward, flat east-west. Land union of block bounds plus 12 m perimeter apron, sea beyond. Retaining walls at coast.'),
districts=D,blocks=blocks,massing=masses,public_spaces=plazas,nodes=nodes,roads=roads,walks=paths,sites=sites,routes=routes,
pilot=pilot)
(root/'city-blueprint.json').write_text(json.dumps(city,ensure_ascii=False,indent=2),encoding='utf8')
print(len(blocks),len(masses),len(roads),len(paths),{k:v['length'] for k,v in routes.items()})


