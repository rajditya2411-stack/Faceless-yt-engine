"""Render reproducible cast/world proofs and check both engines and existing stories.
Run with the project's Python environment. --video adds silent 8-second motion studies.
"""
import argparse
import asyncio
import base64
import importlib.util
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location('engine_render', ROOT/'minimalism-engine/scripts/render.py')
render = importlib.util.module_from_spec(spec)
spec.loader.exec_module(render)

async def main(video=False):
    from playwright.async_api import async_playwright
    output=ROOT/'YT-videos/assets/engine-review'
    output.mkdir(parents=True,exist_ok=True)
    server,port=render.start_server(ROOT)
    report={'engines':{},'stories':{}}
    try:
        async with async_playwright() as pw:
            browser=await pw.chromium.launch(**render.browser_options(pw),args=['--force-color-profile=srgb'])
            page=await browser.new_page(viewport={'width':1600,'height':1300})
            errors=[]
            page.on('pageerror',lambda e: errors.append(str(e)))
            page.on('console',lambda m: errors.append(f'{m.text} ({m.location})') if m.type=='error' else None)
            page.on('response',lambda r: errors.append(f'HTTP {r.status}: {r.url}') if r.status>=400 else None)
            await page.goto(f'http://127.0.0.1:{port}/gateway/review/index.html')
            await page.wait_for_function('window.REVIEW')
            for style in ['minimalism','neubrutalism']:
                await page.evaluate('(s)=>REVIEW.load(s)',style)
                result=await page.evaluate('''() => {
                  const {character:ch,world,camera}=REVIEW,ctx=document.querySelector('canvas').getContext('2d');
                  let count=0;
                  for(const who of ['kai','mira']) for(const view of ch.VIEWS) for(const pose of ch.POSES) for(const dir of [-1,1]) for(const t of [0,.17,.42,.83]) {
                    let anchor;
                    const before=ctx.getTransform();
                    const rig=ch.drawCharacter(ctx,{who,x:500,y:900,h:400,view,pose,dir,t,hold:(x,y)=>anchor=[x,y]});
                    if(!anchor?.every(Number.isFinite))throw Error('Invalid held prop anchor');
                    for(const key of ['armL','armR','legL','legR'])if(!rig[key].flat().every(Number.isFinite))throw Error('Invalid joint');
                    for(const key of ['legL','legR']) {
                      const p=rig[key],len=Math.hypot(p[2][0]-p[1][0],p[2][1]-p[1][1]);
                      if(Math.abs(len-101)>1e-6)throw Error('Changing shin length');
                    }
                    if(pose!=='jump'&&Math.abs(Math.max(rig.legL[2][1],rig.legR[2][1])+rig.lift+18)>1e-6)throw Error('Floating contact');
                    if(!['a','b','c','d','e','f'].every(k=>before[k]===ctx.getTransform()[k]))throw Error('Leaked transform');
                    count++;
                  }
                  for(const who of Object.keys(ch.CHAR_PRESETS))ch.drawCharacter(ctx,{who,x:500,y:900});
                  REVIEW.draw('motion',1.25);const a=document.querySelector('canvas').toDataURL();
                  REVIEW.draw('motion',5);REVIEW.draw('motion',1.25);if(a!==document.querySelector('canvas').toDataURL())throw Error('Non-deterministic redraw');
                  let calls=[];
                  world.drawCityWorld(ctx,camera.evalCamera({},0,1),0,{trees:false,lamps:false,crosswalk:false,buildings:[],onSky:()=>calls.push('sky'),onFar:()=>calls.push('far'),onMid:()=>calls.push('mid'),onStreet:()=>calls.push('street'),onForeground:()=>calls.push('foreground')});
                  if(calls.join()!=='sky,far,mid,street,foreground')throw Error('Broken world layer order');
                  return {poseCases:count,determinism:true,groundContact:true,layerOrder:calls};
                }''')
                report['engines'][style]=result
                for mode,view in [('cast','front'),('serious','front'),('turnaround','front'),('expressions','front'),('city','front')]+[('poses',v) for v in ['front','threeQuarter','side','back']]:
                    await page.evaluate('([m,v])=>REVIEW.draw(m,.42,v)',[mode,view])
                    await page.locator('canvas').screenshot(path=str(output/f'{style}-{mode}-{view}.png'))
                if video:
                    render.ensure_ffmpeg_path()
                    target=output/f'{style}-motion.mp4'
                    proc=subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-framerate','30','-i','-','-vf','scale=720:1280:in_range=pc:out_range=tv,format=yuv420p','-c:v','libx264','-crf','18','-pix_fmt','yuv420p','-color_range','tv','-movflags','+faststart',str(target)],stdin=subprocess.PIPE)
                    try:
                        for frame in range(240):
                            encoded=await page.evaluate('(t)=>{REVIEW.draw("motion",t);return document.querySelector("canvas").toDataURL("image/jpeg",.94).split(",")[1]}',frame/30)
                            proc.stdin.write(base64.b64decode(encoded))
                        proc.stdin.close()
                        assert proc.wait()==0,'Motion encoding failed'
                        info=render.ffprobe_info(target)
                        stream=next(s for s in info['streams'] if s['codec_type']=='video')
                        assert (stream['width'],stream['height'],stream['pix_fmt'],stream['r_frame_rate'])==(720,1280,'yuv420p','30/1'),stream
                        assert abs(float(info['format']['duration'])-8)<.04
                        report['engines'][style]['motion']={'width':720,'height':1280,'fps':30,'seconds':8,'audio':'silent study','pixelFormat':stream['pix_fmt']}
                    finally:
                        if proc.poll() is None:proc.kill();proc.wait()
            for engine in ('minimalism', 'neubrutalism'):
                for project in sorted(p.parent.name for p in (ROOT / f'{engine}-engine').glob('*/story.js')):
                    await page.goto(f'http://127.0.0.1:{port}/{engine}-engine/{project}/index.html?capture=1')
                    await page.wait_for_function('window.OP && (OP.ready || OP.bootError)')
                    assert not await page.evaluate('OP.bootError || null')
                    shots=await page.evaluate('OP.shots()')
                    for shot in shots:
                        for t in [shot['at']+.01,(shot['at']+shot['end'])/2,max(shot['at'],shot['end']-.01)]:
                            await page.evaluate('t=>OP.draw(t)',t)
                    report['stories'][f'{engine}/{project}']={'shots':len(shots),'duration':await page.evaluate('OP.duration()')}
                    await page.evaluate('()=>OP.draw(OP.shots()[0].at+.7)')
                    await page.locator('canvas').screenshot(path=str(output/f'{engine}-{project}-updated.png'))
            assert not errors,errors
            await browser.close()
        (output/'verification.json').write_text(json.dumps(report,indent=2),encoding='utf-8')
        print(json.dumps(report,indent=2))
    finally:
        server.shutdown()

if __name__=='__main__':
    ap=argparse.ArgumentParser();ap.add_argument('--video',action='store_true')
    asyncio.run(main(ap.parse_args().video))
