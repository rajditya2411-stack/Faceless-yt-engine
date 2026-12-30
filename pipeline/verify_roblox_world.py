"""Real-frame checks for Sculta scenes, surface responses and lighting presets."""
from io import BytesIO
from statistics import median
from time import perf_counter
from PIL import Image,ImageDraw,ImageStat,ImageChops
from pipeline import roblox as r


def verify_effect_tiers(page):
    names = page.evaluate("""async()=>{
      const {effect,effectNames}=await import('../three/effects.js');
      const {aim,play,box,pack,draw}=await import('../runtime.js');
      const {streetLighting}=await import('../street-lighting.js');
      const {look}=await import('../three/world/looks.js');
      const {activity}=await import('../three/world/index.js');
      const render=streetLighting();
      box(0,-.055,-1,14,.1,16,'3C4659');
      box(-1,1,-3,1.5,2,.35,'745964');
      const stage=pack();
      box(0,0,0,.42,.65,.24,'D7805D');
      const actor=pack();
      window.tier='off';window.effectName='rain';
      play({frames:180,cuts:[0]},f=>{
        const cue=effect(effectName==='crowd'?'fog':effectName,f,
          {start:0,end:80,quality:effectName==='crowd'?'off':tier,at:[.1,1,-1.5]});
        const eye=[.8,1.55,2.8].map((x,i)=>x+cue.offset[i]);
        aim(eye,[0,1,-1.5],49);
        const lighting=look('overcast',{shadows:0,grain:0,vignette:0,fog:0,wet:0,...cue.light});
        return render({draws:[]},f,lighting,()=>{
          draw(stage);draw(actor,undefined,[(cue.progress??f/79)-.5,1,-1.6]);
          if(effectName==='crowd')activity('selwick',f,0,tier!=='off');
          cue.paint();
        });
      });
      return effectNames;
    }""")
    measurements = {}
    for name in [*names,"crowd"]:
        frame = 142 if name=="crowd" else 3 if name in ("impact","lightning") else 26
        images = {}
        measurements[name] = {}
        for tier in ("off","low","full"):
            page.evaluate("([n,t])=>{window.effectName=n;window.tier=t}",[name,tier])
            first = r.capture(page,frame)
            times = []
            for sample in (frame+1,frame+2,frame):
                start = perf_counter()
                raw = r.capture(page,sample)
                times.append((perf_counter()-start)*1000)
            assert first == raw, (name,tier,"unstable seek")
            images[tier] = Image.open(BytesIO(first)).convert("RGB")
            delta = ImageChops.difference(images["off"],images[tier])
            measurements[name][tier] = {
                "medianCaptureMs": round(median(times),2),
                "meanRGBDelta": sum(ImageStat.Stat(delta).mean)/3,
            }
        assert measurements[name]["full"]["meanRGBDelta"]>0, name
    return measurements


def capture(page,f):
    return Image.open(BytesIO(r.capture(page,f))).convert('RGB')


def verify_occlusion(page):
    page.evaluate("""async()=>{
      const {DataTexture}=await import('../three/node_modules/three/build/three.module.min.js');
      const {aim,play,box,pack,I}=await import('../runtime.js');
      const {streetLighting}=await import('../street-lighting.js');
      const {look}=await import('../three/world/looks.js');
      box(0,1,0,1.2,1.2,.25,'A48866');
      const geometry=pack(),render=streetLighting();
      const map=new DataTexture(new Uint8Array([30,30,30,255]),1,1);
      map.needsUpdate=true;
      play({frames:2,cuts:[0]},f=>{
        aim([0,1,2.8],[0,1,0],42);
        const draw={geometry,basis:I,offset:[0,0,0],maps:[,,,map],aoStrength:f};
        return render({draws:[draw]},f,look('overcast',{shadows:0,grain:0,power:0}),()=>0);
      });
    }""")
    clear, shaded = (capture(page, f) for f in range(2))
    drop = sum(ImageStat.Stat(clear).mean)-sum(ImageStat.Stat(shaded).mean)
    assert drop>1, "Baked occlusion failed to darken the test surface"
    return drop


def run():
    project=r.ROOT/'character-engine/roblox/world-study'
    out=project/'stills'
    out.mkdir(exist_ok=True)
    spec=r.config(project)
    files=r.inputs(project,spec)
    with r.browser_scene(project,cache_inputs=files) as page:
        data=page.evaluate("""async ()=>{
          const {presets,materials}=await import('../three/world/looks.js');
          const {home,street,school}=study;
          const summaries=[home,street,school].map(world=>{
            const p=world.pose(0);
            if(!p.blockers.every(b=>[...b.lo,...b.hi].every(Number.isFinite))) throw Error('Invalid bounds');
            if(!world.cameraRoute.length||!world.sockets.threshold||!p.blockers.length)throw Error('Missing scene data');
            return {nodes:world.nodes.size,blockers:p.blockers.length,route:world.cameraRoute};
          });
          const a=school.pose(0),b=school.pose(15,{drawer:1});
          const changes=['drawer','drawer_grip','drape_3'].map(key=>b.center(key)[2]-a.center(key)[2]);
          if(Math.abs(changes[0]-.32)>.001||Math.abs(changes[1]-.32)>.001||!changes[2])throw Error('Moving parts');
          const door=street.pose(0).center('P_door_handle'), open=street.pose(0,{P_door:1}).center('P_door_handle');
          if(Math.hypot(...door.map((x,i)=>x-open[i]))<.1)throw Error('Fixed door');
          const missing=[];
          for(let i=0;i<144;i++)if(!qualityFrame(i).evidence.centerInView)missing.push(i);
          return {summaries,missing,changes,presets,materials};
        }""")
        assert not data['missing'],data['missing']
        assert len(data['presets'])==10 and len(data['materials'])==14
        def show(name,options,f=12):
            page.evaluate("o=>study.override(o)",dict(name=name,options=options))
            return capture(page,f)
        board=Image.new('RGB',(950,726),'#131927')
        pen=ImageDraw.Draw(board)
        hashes=set()
        for i,name in enumerate(data['presets']):
            img=show(name,dict(effects={}))
            hashes.add(img.tobytes())
            x,y=i%5*190,i//5*363
            board.paste(img.resize((190,338)),(x,y))
            pen.text((x+8,y+341),name,fill='white')
        assert len(hashes)==10
        board.save(out/'looks.jpg',quality=95)
        pair=Image.new('RGB',(3*240,904),'#14212A')
        label=ImageDraw.Draw(pair)
        for col,(preset,f) in enumerate([('rainy-night',12),('warm-interior',72),('school-day',116)]):
            for row,enabled in enumerate([False,True]):
                options={} if enabled else dict(cinema=False,shadows=.82,fog=.016,wet=0,rain=0,night=0,sky=[.65,.78,.88],exposure=1,power=1.2,sun=[-.65,.76,-.62],effects={})
                img=show(preset,options,f)
                pair.paste(img.resize((240,426)),(col*240,row*452+26))
                label.text((col*240+8,row*452+6),preset if enabled else 'Base lighting',fill='white')
        pair.save(out/'comparison.jpg',quality=95)
        data['effects']={}
        def timed(options):
            times=[]
            show('warm-interior',options,65)
            for i in range(6):
                t=perf_counter()
                result=capture(page,67+i)
                times.append(1000*(perf_counter()-t))
            return result,round(median(times),2)
        base=dict(grain=0,vignette=0,contrast=1,shadows=0,fog=0,bloom=0,blurRadius=0)
        ref,data['baseMs']=timed(dict(contacts=[],effects=base))
        for name,change in dict(grade=dict(grade=[1,.78,.69]),bloom=dict(bloom=.6),vignette=dict(vignette=.42),
                grain=dict(grain=.046),fog=dict(fog=.14),depth=dict(blurRadius=3,focusRange=1,focusDistance=4),
                exposure=dict(exposure=.7),shadows=dict(shadows=.88),contact=dict(contact0=[.12,.534,.24])).items():
            img,ms=timed(dict(contacts=[],effects={**base,**change}))
            error=sum(ImageStat.Stat(ImageChops.difference(ref,img)).mean)/3
            data['effects'][name]=dict(meanDelta=error,medianCaptureMs=ms)
            assert error>0,name
        page.evaluate("""async()=>{
          const {play,aim,box,pack,draw,I}=await import('../runtime.js');
          const {streetLighting}=await import('../street-lighting.js');
          const {look,materials}=await import('../three/world/looks.js');
          const render=streetLighting(),names=Object.keys(materials);
          box(0,1,0,1.2,1.2,.25,'A48866');
          const sample=pack();
          play({frames:names.length,cuts:[0]},f=>{
            aim([.67,1.4,2.1],[0,1,0],54);
            return render({draws:[]},f,look('overcast',{shadows:0,grain:0}),()=>{
              draw(sample,I,[0,0,0],0,undefined,0,names[f]);
            });
          });
        }""")
        samples=[r.capture(page,i) for i in range(14)]
        assert len(set(samples))==14
        data["effectTiers"]=verify_effect_tiers(page)
        data["occlusionRGBDrop"]=verify_occlusion(page)
        r.write_json(out/'world-checks.json',data)
        print('Verified 3 locations, 10 looks, 14 surfaces, 9 effects, 144 head positions')
        print(data['effects'])


if __name__=='__main__':
    run()

