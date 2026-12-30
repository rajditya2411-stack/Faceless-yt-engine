"""Run browser probes for the articulated cast and facial controls, independent of video encoding."""
from io import BytesIO
from PIL import Image, ImageDraw, ImageChops
from pipeline import roblox as r
from pipeline.roblox_visuals import frame

PROJECT=r.ROOT/"character-engine/roblox/acting-study"


def proof():
    out=PROJECT/"stills"
    out.mkdir(exist_ok=True)
    with r.browser_scene(PROJECT) as page:
        spec=r.config(PROJECT)
        assert not r.audit_frames(page,spec)
        trace=page.evaluate("""n=>Array.from({length:n},(_,i)=>window.qualityFrame(i))""",spec["frames"])
        contacts=[a["evidence"]["contacts"] for a in trace]
        assert sum(len(c)==2 for c in contacts)==11
        assert max(max(c.values()) for c in contacts)<.001
        assert all(a["evidence"]["centerInView"] for a in trace)
        sizes={}
        for f in [46,121]:
            base=frame(page,f/30).resize((270,480))
            for name in ['head_eye_0','head_eye_1','mouth']:
                probe=frame(page,f/30,'ivo.'+name).resize(base.size)
                changed=sum(v>22 for v in ImageChops.difference(base,probe).convert('L').get_flattened_data())
                sizes[f"{f}:{name}"]=changed
                assert changed>5,(f,name,changed)
        ids,names=page.evaluate("""async()=>{
          const {act,character}=await import('../three/acting/rig.js');
          const {play,aim,light}=await import('../runtime.js');
          const {expressions}=await import('../three/acting/face.js');
          const {actions,action,gait,phoneSocket}=await import('../three/acting/motion.js');
          const cast=await (await fetch('../three/acting/cast.json')).json();
          const ids=Object.keys(cast),names=Object.keys(expressions);
          const rigs=await Promise.all(ids.map(id=>character(id)));
          const moves=Object.values(actions).flat();
          play({frames:16+names.length+moves.length*31,cuts:[0]},f=>{
            const close=f>=16&&f<16+names.length,rig=rigs[f<16?f:0],s=rig.profile.scale;
            const y=close?1.9:1.15;
            const eye=[0,y*s,(close?1.55:5.55)*s];
            light({sky:[.12,.21,.27],night:.12});
            aim(eye,[0,y*s,0],close?52:40);
            const i=f-16-names.length;
            const move=moves[Math.floor(i/31)],u=(i%31)/30;
            const opts=i<0?{}:actions.move.includes(move)&&move!=='turn'?
              gait([0,0,-.6],[0,0,.6],u,move,s):
              move==='phone'?{hands:{right:{phone:true}}}:
              action(move,u,{target:move==='sit'?[0,.52*s,-.21*s]:[-.45,1.06,.33],
                startYaw:Math.PI,scale:s});
            const actor=act(rig,f,{yaw:Math.PI,target:eye,expression:close?names[f-16]:rig.profile.expression,blink:0,...opts});
            const phone=move==='phone'?phoneSocket(actor.head,actor.faceNormal,'right',s):null;
            return {quality:{phoneGap:phone?Math.hypot(...phone.map((x,k)=>x-actor.arms.right.tip[k])):null}};
          });
          window.demoMoves=moves;
          return [ids,names];
        }""")
        for label,items,first in [('cast',ids,0),('expressions',names,len(ids))]:
            board=Image.new('RGB',(4*190,((len(items)+3)//4)*304),'#101924')
            pen=ImageDraw.Draw(board)
            hashes=set()
            for i,item in enumerate(items):
                raw=r.capture(page,first+i)
                hashes.add(raw)
                img=Image.open(BytesIO(raw)).resize((190,338)).crop((0,25,190,306))
                x,y=i%4*190,i//4*304
                board.paste(img,(x,y))
                pen.text((x+9,y+283),item,fill='white')
            assert len(hashes)==len(items)
            board.save(out/(label+".jpg"),quality=94)
        moves=page.evaluate("""first=>{
          const issues={};
          for(const [i,move] of demoMoves.entries()){
            let previous;
            for(let j=0;j<=30;j++){
              const sample=qualityFrame(first+i*31+j),a=sample.actors[0];
              if(!a||!Number.isFinite(a.gaze)) throw Error(move);
              if(move==='phone'&&sample.evidence.phoneGap>.012) issues[move]='phone grip';
              for(const [side,foot] of Object.entries(a.feet)){
                const prior=previous?.feet[side];
                if(prior?.planted&&foot.planted&&Math.hypot(...foot.sole.map((x,k)=>x-prior.sole[k]))>.012)
                  issues[move]='foot slip';
                if(foot.planted&&Math.abs(foot.sole[1]-foot.floor)>.006) issues[move]=foot.error;
              }
              previous=a;
            }
          }
          return {issues,count:demoMoves.length}
        }""",len(ids)+len(names))
        print(moves,sizes)
        r.write_json(out/"acting-checks.json",dict(cast=ids,expressions=names,actions=moves,featurePixels=sizes,
            simultaneousGripFrames=11,maxGap=max(max(c.values()) for c in contacts)))
        assert not moves["issues"]


if __name__=="__main__":
    proof()
