"""Author in stage metres. Sculta takes Z up and exports glTF with Y up."""
import hashlib,json,subprocess,struct
from pathlib import Path
HERE=Path(__file__).resolve().parent
CLI=HERE.parents[3]/'sculta-main/bin/sculta.mjs'

class Room:
    def __init__(self,name):
        self.name=name
        self.lines=['units("m")']
        self.ids={}
        self.blockers=[]
    def part(self,material,color,at,size,tag=None,bevel=.009,solid=False):
        x,y,z=at
        w,h,d=size
        ident=tag or f'part_{len(self.ids)}'
        assert ident not in self.ids
        self.ids[ident]=material
        if solid:self.blockers.append(ident)
        rgb=tuple(round(int(color[i:i+2],16)/255,5) for i in (0,2,4))
        edge=min(bevel,min(size)*.2)
        self.lines.append(f'{ident} = box({w},{d},{h}) | bevel(all,{edge:.5f},segs=1) | move({x},{-z},{y}) | mat("s{color}",color={rgb})')
    def shell(self):
        b=self.part
        for i in range(19):
            b('wood',['946448','A16C48','A57251'][i%3],(0,-.045,3.6-i*.4),(8,.09,.398))
        b('concrete','E3CDAC',(0,3,-3.8),(8,6,.12),'rear',solid=True)
        for sign in [-1,1]:
            b('concrete','CAA98B',(sign*4,3,0),(.15,6,7.6),solid=True)
        for y in [.12,1.03,3.44]:
            b('wood','67402D',(0,y,-3.69),(8,.105,.09))
        for j in range(23):
            b('wood','396367',(j*.35-3.85,.55,-3.706),(.346,.86,.075))
        b('wood','422C2B',(2.53,1.66,-3.62),(2.12,2.48,.12),'window')
        b('glass','FFD996',(2.53,1.66,-3.55),(1.98,2.33,.045),'pane')
        for x in [2.19,2.87]:
            b('wood','654839',(x,1.66,-3.49),(.047,2.34,.08))
        for y in [1.28,2.05]:
            b('wood','654839',(2.53,y,-3.49),(2,.05,.08))
        b('wood','75452F',(2.53,.48,-3.44),(2.3,.095,.43),'sill')
        for i in range(8):
            b('fabric','B55336' if i%2 else 'CF7952',(1.32+i*.074,1.79,-3.32+.053*(i%2)),(.092,2.75,.12),f'drape_{i}')
        b('metal','CB924C',(2.38,3.16,-3.29),(2.52,.046,.052))
    def books(self,x,y,z,count):
        for i in range(count):
            h=.22+.041*((7*i)%4)
            self.part('fabric',['CC7544','4E7877','DFB763','8E4143','ECE0C9'][i%5],(x+.086*i,y+h/2,z),(.082,h,.22))
            self.part('plastic','F7DC99',(x+.086*i,y+.07,z+.112),(.068,.016,.009))
    def home(self):
        b=self.part
        b('fabric','B04B39',(-.5,.013,-.34),(4.4,.026,2.86),'rug')
        for j in [-1,1]:
            for k in [0,.09]:
                b('fabric','E4A96A',(-.5,.029,-.34+j*(1.28-k)),(4.1,.009,.035))
        b('fabric','266365',(-.54,.69,-2.46),(3.22,1.08,.27),'sofa_back',.06,True)
        for i in [-1,0,1]:
            b('fabric','397D79',(-.54+i*.94,.34,-1.92),(.93,.52,.96),bevel=.09,solid=True)
            b('fabric','458987',(-.54+i*.94,.908,-2.21),(.92,.71,.3),bevel=.075)
        for j in [-1,1]:
            b('fabric','2B6F6B',(-.54+j*1.55,.5,-1.96),(.29,.84,1.21),bevel=.055)
            b('fabric','E5AC4D' if j<0 else 'CB6246',(-.54+j*1.07,.851,-1.88),(.47,.52,.23),bevel=.068)
        b('wood','8F5536',(-.35,.48,.35),(2,.105,.87),'table',.04,True)
        for x in [-1.17,.47]:
            for z in [.05,.65]:b('wood','60372B',(x,.22,z),(.09,.44,.09),solid=True)
        for i in range(3): b('fabric',['7F423C','32625E','DAAF70'][i],(-.79,.57+i*.07,.4),(.48,.066,.31))
        b('plastic','FAD69C',(.12,.65,.24),(.18,.23,.18),'mug',.035)
        for y in [.61,.71]:b('plastic','FAD69C',(.24,y,.24),(.082,.025,.036))
        b('plastic','FAD69C',(.275,.66,.24),(.023,.115,.036))
        b('wood','663827',(.12,.768,.24),(.144,.006,.144))
        b('wood','58382B',(-2.87,1.3,-3.32),(1.36,2.6,.15),'shelf',solid=True)
        for i in range(5):
            b('wood','B37D51',(-2.87,.43+i*.49,-3.17),(1.35,.06,.44))
            self.books(-3.42,.46+i*.49,-3.06,9+i%3)
        b('metal','AD7637',(1.55,.04,-2.11),(.42,.08,.42))
        for i in range(10):
            b('fabric','E39D48',(1.31+.053*i,1.91,-1.826),(.017,.45,.012))
        b('metal','C38741',(1.55,.95,-2.11),(.047,1.9,.047))
        b('glass','FFBD60',(1.55,1.91,-2.11),(.56,.46,.56),'lamp',.05)
        b('wood','714030',(-.55,2.31,-3.53),(1.87,1.23,.1))
        b('fabric','EEC98E',(-.55,2.31,-3.46),(1.76,1.12,.045))
        for i,h in enumerate([.29,.44,.54,.39,.29,.22,.34,.48]):
            b('fabric','3F6A65',(-1.28+.21*i,1.78+h/2,-3.42),(.208,h,.03))
        b('fabric','D76936',(-.19,2.53,-3.42),(.36,.36,.05),bevel=.02)
    def school(self):
        b=self.part
        b('wood','9E633F',(-.93,2,-3.5),(3.91,1.76,.1),'board')
        b('plastic','194E45',(-.93,2,-3.43),(3.75,1.62,.06))
        b('wood','C79158',(-.93,1.16,-3.34),(4,.09,.23))
        for i,h in enumerate([.18,.31,.49,.42,.67,.78]):
            b('plastic','F6D489',(-2.46+.21*i,1.55+h/2,-3.389),(.115,h,.012))
        for i in range(4):
            for j in range(3):
                b('plastic','DFEAD0',(-.8+j*.48,2.54-i*.24,-3.39),(.36-.05*((i+j)%3),.024,.017))
        for x in [-2.11,-.22,2.26]:
            for z in [-.67,1.26]:
                b('wood','D18D4D',(x,.81,z),(1.35,.092,.73),solid=True)
                for k in [-.57,.57]:
                    for dz in [-.26,.26]:b('metal','313E48',(x+k,.394,z+dz),(.055,.78,.055))
                b('fabric','437786',(x-.21,.88,z),(.37,.041,.42))
                b('wood','EABA5A',(x+.23,.88,z),(.025,.023,.31))
                b('wood','BC703D',(x,.46,z+.65),(.57,.075,.54),solid=True)
                b('wood','AD6134',(x,.846,z+.89),(.57,.36,.06))
                for k in [-.23,.23]:
                    b('metal','343C43',(x+k,.51,z+.89),(.048,1,.047))
                    b('metal','343C43',(x+k,.23,z+.46),(.048,.45,.047))
        b('wood','9E6144',(-1,.5,-2.32),(2.04,1,.72),'desk',.018,True)
        self.books(-1.9,1,-2.28,7)
        b('wood','DA9D51',(-.6,.65,-1.94),(.86,.42,.07),'drawer')
        b('metal','D9B373',(-.6,.65,-1.87),(.24,.04,.08),'drawer_grip')
    def save(self):
        src=HERE/(self.name+'.sculta')
        src.write_text('\n'.join(self.lines)+'\n')
        glb=src.with_suffix('.glb')
        subprocess.run(['node',str(CLI),'eval','--strict','--scene','--out',str(glb),str(src)],check=True,stdout=subprocess.DEVNULL)
        data=glb.read_bytes()
        g=json.loads(data[20:20+struct.unpack_from('<I',data,12)[0]])
        assert {n['name'] for n in g['nodes']}==set(self.ids)
        spec=dict(units='m',up='Z',sha256=hashlib.sha256(data).hexdigest(),materials=self.ids,
            collision=self.blockers,sockets=dict(threshold=[0,0,0],lead=[.45,1.08,0] if self.name=='home' else [.91,1.67,0]),
            props=dict(lamp=[1.55,2.11,1.91],mug=[.12,-.24,.65]) if self.name=='home' else dict(desk=[-1,2.32,.5],drawer=[-.6,1.94,.65]),
            moving={},camera_route=[[0,-3.2,1.6],[.24,-2.9,1.5]])
        for i in range(8):
            spec['moving'][f'drape_{i}']=dict(translation=[.035,-.052,0])
        if self.name=='school':
            spec['collision'].append('drawer')
            spec['moving']['drawer']=dict(translation=[0,-.32,0])
            spec['sockets']['grip']=[-.6,1.87,.65]
        src.with_suffix('.json').write_text(json.dumps(spec,indent=2))
        print(self.name,len(self.ids),len(data))

if __name__=='__main__':
    for name in ('home','school'):
        room=Room(name)
        room.shell()
        getattr(room,name)()
        room.save()
