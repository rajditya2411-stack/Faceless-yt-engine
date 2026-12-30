"""Repeatable offline benchmark. Run from repo root with python -m pipeline.roblox_benchmark."""
import json
import base64
import os
from pipeline.roblox_cache import capture_shots
from pipeline.roblox_overlap import overlap_audio
import statistics
import subprocess
import threading
from time import perf_counter as clock

import psutil
from PIL import Image, ImageChops, ImageStat

from pipeline import roblox as r

BASE = r.ROOT/'character-engine/roblox'
SOFTWARE = os.getenv('ROBLOX_SOFTWARE')=='1'
OUT = BASE/'three/runs'/('software' if SOFTWARE else 'local')
if os.getenv('ROBLOX_AUDIT')=='1':
    OUT = OUT.with_name('audit-'+OUT.name)
if os.getenv('ROBLOX_PHASE123')=='1':
    OUT = OUT.with_name('phase123-'+OUT.name)
SCENES = ('selwick-street','platform-transfer')
if os.getenv('ROBLOX_DENSE_STUDY')=='1':
    OUT = OUT.with_name('dense-'+OUT.name)
    SCENES = ('selwick-street',)
MODES = ('webgl','threejs')


def monitor(stop, samples):
    root = psutil.Process()
    cpu = {}
    while not stop.is_set():
        rss = 0
        for proc in [root,*root.children(recursive=True)]:
            try:
                with proc.oneshot():
                    times = proc.cpu_times()
                    cpu[proc.pid] = times.user+times.system
                    rss += proc.memory_info().rss
            except psutil.Error:
                continue
        swap = psutil.swap_memory()
        samples.append((clock(),rss,sum(cpu.values()),swap.sin,swap.sout,psutil.virtual_memory().available))
        stop.wait(.5)


def run(name, mode, index):
    project = BASE/name
    spec = r.config(project)
    folder = OUT/name/mode
    folder.mkdir(parents=True,exist_ok=True)
    frames = folder/'frames'
    frames.mkdir(exist_ok=True)
    target = folder/'benchmark.mp4'
    samples, stop = [], threading.Event()
    thread = threading.Thread(target=monitor,args=(stop,samples),daemon=True)
    thread.start()
    start = clock()
    try:
        files=r.inputs(project,dict(spec,renderer=mode))
        with (overlap_audio(mode=='threejs',r.mix,project,spec,folder) as audio,
              r.browser_scene(project,renderer=mode,software=SOFTWARE,cache_inputs=files) as page):
            loaded = clock()
            page.on('console',lambda msg: print(msg.text[:400]) if msg.type=='error' else None)
            env = page.evaluate("""()=>{
              const g=window.renderContext, ext=g.getExtension('WEBGL_debug_renderer_info');
              return {backend:ext?g.getParameter(ext.UNMASKED_RENDERER_WEBGL):'unknown',
                size:[g.canvas.width,g.canvas.height], load:performance.now(), browser:navigator.userAgent}
            }""")
            assert env['size']==[720,1280]
            r.inspect(page,spec,folder)
            master = audio()
            times = []
            begin=clock()
            streamed = mode=='threejs' and os.getenv('ROBLOX_STREAM','1')=='1' and spec['frames']>=90
            if streamed:
                captured=r.stream_shots(page,spec,master,frames,target,True)
                times.extend(ms/1000 for ms in page.frame_ms)
            elif mode=='threejs':
                def timed(page,i):
                    t=clock()
                    data=r.capture(page,i)
                    times.append(clock()-t)
                    return data
                capture_shots(page,spec,frames,page.shot_cache,timed,True)
                times.extend(ms/1000 for ms in page.frame_ms)
                del page.shot_cache
            else:
                for i in range(spec['frames']):
                    ms,raw=page.evaluate("""i=>{
                       const t=performance.now(),data=window.capture(i/30);
                       return [performance.now()-t,data]
                    }""",i)
                    (frames/f'{i:06}.jpg').write_bytes(base64.b64decode(raw))
                    times.append(ms/1000)
            elapsed=(captured if streamed else clock())-begin
            assert page.evaluate('window.renderContext.getError()')==0
            stats = page.evaluate("window.renderStats || null")
            before = begin if streamed else clock()
            if not streamed:
                r.encode(page,spec,master,frames,target,encoder='libx264')
            encoded = clock()
        total = clock()-start
    finally:
        stop.set()
        thread.join()
    probe = json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-of','json',target]))
    video,audio=probe['streams']
    assert (video['width'],video['height'],video['r_frame_rate'],int(video['nb_frames']))==(1080,1920,'30/1',spec['frames'])
    assert abs(float(audio['duration'])-spec['frames']/30)<.04
    data = dict(scene=name,renderer=mode,iteration=index,environment=env,
                startup=loaded-start-env['load']/1000,load=env['load']/1000,frames=spec['frames'],captured=len(times),inputs=files,
                meanMs=statistics.mean(times)*1000,p95Ms=sorted(times)[int(.95*len(times))]*1000,
                render=elapsed,encode=encoded-before,overlap=elapsed if streamed else 0,total=total,stats=stats,
                peakRSS=max(s[1] for s in samples),minAvailable=min(s[5] for s in samples),
                swapInOut=[samples[-1][i]-samples[0][i] for i in (3,4)],
                cpuPercent=100*(samples[-1][2]-samples[0][2])/total/psutil.cpu_count(),
                rssSamples=[s[1] for s in samples],
                master=r.digest(master),movie=r.digest(target))
    r.write_json(folder/f'pass{index}.json',data)
    print(name,mode,index,round(total,2),round(elapsed,2),env['backend'],flush=True)
    return data


def compare(name):
    spec=r.config(BASE/name)
    errors=[]
    for i in range(spec['frames']):
        paths=[OUT/name/m/'frames'/f'{i:06}.jpg' for m in MODES]
        with Image.open(paths[0]) as a, Image.open(paths[1]) as b:
            errors.append(statistics.mean(ImageStat.Stat(ImageChops.difference(a,b)).mean))
    rows=[[r.read(OUT/name/m/f'pass{i}.json') for i in range(3)] for m in MODES]
    assert all(len({json.dumps(x["inputs"],sort_keys=True) for x in group})==1 for group in rows)
    assert len({x['master'] for group in rows for x in group})==1
    timings={k:[statistics.median(row[k] for row in group) for group in rows] for k in ('render','total')}
    return dict(medians=timings,fidelityPass=max(errors)<2,meanError=statistics.mean(errors),maxError=max(errors),
                worstFrame=errors.index(max(errors)),speedPass=all(b<=a for a,b in timings.values()),passes=rows)


if __name__=='__main__':
    for scene in SCENES:
        draws={}
        for mode in MODES:
            with r.browser_scene(BASE/scene,renderer=mode,software=SOFTWARE,cache_inputs=r.inputs(BASE/scene,dict(r.config(BASE/scene),renderer=mode))) as page:
                for i in (0,10,20): r.capture(page,i)
                draws[mode]=page.evaluate("""()=>{
                    const gl=window.renderContext,old=gl.drawArrays;
                    let calls=0,triangles=0;
                    gl.drawArrays=function(kind,start,n){
                        calls++;
                        if(kind===gl.TRIANGLES) triangles+=n/3;
                        return old.call(this,kind,start,n);
                    };
                    window.capture(20/30);
                    return window.renderStats || {calls,triangles};
                }""")
        for index in range(3):
            for mode in MODES:
                run(scene,mode,index)
        report=compare(scene)
        report["frame20"]=draws
        r.write_json(OUT/scene/'report.json',report)
        print(report['medians'],report['meanError'],flush=True)
