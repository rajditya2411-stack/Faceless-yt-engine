"""Targeted characterless widget/stage regression checks and visual proofs."""
import asyncio
import importlib.util
import json
from pathlib import Path

ROOT=Path(__file__).resolve().parents[2]
spec=importlib.util.spec_from_file_location('renderer',ROOT/'minimalism-engine/scripts/render.py')
render=importlib.util.module_from_spec(spec);spec.loader.exec_module(render)

async def main():
    from playwright.async_api import async_playwright
    output=ROOT/'YT-videos/assets/widget-review';output.mkdir(parents=True,exist_ok=True)
    srv,port=render.start_server(ROOT);report={}
    try:
        async with async_playwright() as p:
            browser=await p.chromium.launch(**render.browser_options(p))
            page=await browser.new_page(viewport={'width':1080,'height':1920})
            errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
            page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
            for engine in ('minimalism', 'neubrutalism'):
                for project in sorted(p.parent.name for p in (ROOT / f'{engine}-engine').glob('*/story.js')):
                    await page.goto(f'http://127.0.0.1:{port}/{engine}-engine/{project}/index.html?capture=1')
                    await page.wait_for_function('window.OP && (OP.ready || OP.bootError)')
                    assert not await page.evaluate('OP.bootError || null')
                    result=await page.evaluate('''() => {
                      let frames=0;for(let t=0;t<OP.duration();t+=.25){OP.draw(t);frames++;}
                      return {frames,shots:OP.shots().length};
                    }''')
                    report[f'{engine}/{project}']=result
                await page.evaluate('''async engine=>{
                  const mg=await import(`/${engine}-engine/core/motion_graphics.js`);
                  const cin=await import(`/${engine}-engine/core/cinematography.js`);
                  const ctx=document.querySelector('canvas').getContext('2d');
                  const draw=t=>{
                    ctx.setTransform(1,0,0,1,0,0);
                    if(engine==='minimalism'){
                      mg.swissCanvas(ctx,t);mg.swissHudHeader(ctx,'// 01 // AIRPORT ARCHIVE','14:20 GMT',1);
                      mg.swissSplitCompare(ctx,64,440,880,320,1,{left:{label:'COST OF ADMISSION',value:'$250,000'},right:{label:'LIFETIME VALUE',value:'$21M'},mid:'VS'});
                      mg.statCard(ctx,64,840,880,250,1,{label:'TOTAL COMPLIMENTARY MEALS',to:300,suffix:' BUFFETS',note:'VERIFIED / FULL REFUND'});
                      mg.radarScan(ctx,520,1230,80,t);mg.swissTickerStrip(ctx,64,1540,952,60,t,['ARCHIVE OPEN','ALL RECORDS VERIFIED']);
                    }else{
                      mg.brutalCanvas(ctx,t);mg.hudHeader(ctx,'AIRPORT ARCHIVE','14:20 GMT',1);
                      mg.splitCompare(ctx,64,440,880,320,1,{left:{tag:'COST',big:'$250,000'},right:{tag:'VALUE',big:'$21M'},mid:'VS'});
                      mg.statBadge(ctx,64,840,880,250,1,{label:'COMPLIMENTARY MEALS',to:300,suffix:' BUFFETS',sub:'FULL REFUND',pill:'VERIFIED',rot:0});
                      mg.radarPing(ctx,520,1230,80,t);mg.tickerStrip(ctx,64,1540,952,60,t,['ARCHIVE OPEN','VERIFIED']);
                    }
                  };
                  draw(.75);const a=ctx.canvas.toDataURL();draw(9);draw(.75);if(a!==ctx.canvas.toDataURL())throw Error('Widget determinism failed');
                  window.widgetDraw=draw;
                  window.mapDraw=t=>cin.drawIllustratedMap(ctx,{mode:'cityGrid',river:false,roads:[{pts:[[50,700],[550,700],[850,1150]],w:50}],parks:[{x:90,y:300,w:360,h:220}],route:{from:[120,900],to:[800,1100]}},t);
                  mapDraw(.5);const b=ctx.canvas.toDataURL();mapDraw(9);mapDraw(.5);if(b!==ctx.canvas.toDataURL())throw Error('Map determinism failed');
                  window.stageDraw=()=>cin.drawObjectInsertStage(ctx,{},c=>mg[engine==='minimalism'?'statCard':'statBadge'](c,100,650,800,300,1,{label:'TOTAL VALUE',to:21,prefix:'$',suffix:'M'}),0);
                  widgetDraw(.75);
                }''',engine)
                await page.locator('canvas').screenshot(path=str(output/f'{engine}-widgets.png'))
                for mode in ['map','stage']:
                    await page.evaluate(f'{mode}Draw(.5)')
                    await page.locator('canvas').screenshot(path=str(output/f'{engine}-{mode}.png'))

                # Benchmark Reel 1/2/3 upgrades proof + determinism check
                await page.evaluate('''async engine=>{
                  const mg=await import(`/${engine}-engine/core/motion_graphics.js`);
                  const cap=await import(`/${engine}-engine/core/captions.js`);
                  const drw=await import(`/${engine}-engine/core/draw.js`);
                  const ctx=document.querySelector('canvas').getContext('2d');
                  const drawBench=(t, darkMode=false)=>{
                    ctx.setTransform(1,0,0,1,0,0);
                    if(engine==='minimalism'){
                      drw.setPalette(darkMode ? 'obsidianEmerald' : 'coolAlabaster');
                      mg.swissCanvas(ctx,t,{tag: darkMode ? 'DARK EXECUTIVE' : 'SWISS EDITORIAL ANALYTICS', code: darkMode ? 'OBSIDIAN' : 'ALABASTER'});
                      mg.kineticHeadline(ctx,['EXECUTIVE TELEMETRY','POWERED BY STITCH'],64,432,1,{size:46,highlightLine:1});
                      mg.arcGaugeCard(ctx,64,565,430,360,1,{title:'CHANNEL PERFORMANCE',value:16432,sub:'Product Sales',pct:0.64,rows:[{label:'Website',delta:'+1.8%',value:'5,762'},{label:'Store',delta:'-2.8%',value:'2,123'}]});
                      mg.lineChartCard(ctx,518,565,434,360,1,{title:'AVERAGE METRIC',kpi:1389,delta:'+1.8%',tooltipTitle:'Apr 2025',tooltipSub:'Revenue: $20,000'});
                      mg.hatchedBarCard(ctx,64,948,430,310,1,{title:'TOP 3 ITEMS',sub:'318 total units',items:[{label:'Tier A',value:180},{label:'Tier B',value:87},{label:'Tier C',value:56}]});
                      mg.heatmapCard(ctx,518,948,434,310,1,{title:'TOTAL VISITOR',kpi:3247,delta:'+1.8%',pins:[{col:2,row:0,text:'82'},{col:3,row:2,text:'10'}]});
                      drw.resetPalette();
                    }else{
                      mg.brutalCanvas(ctx,t,{theme:darkMode?'dark':'light',hudBar:true,tag:'BENCHMARK UI',code:'STEP 2',gridLines:true,brackets:true});
                      mg.dimBackgroundLayer(ctx,{scale:0.97,dim:0.18,dark:darkMode},c=>{
                        mg.bentoStat(c,72,560,360,180,1,{label:'LEGACY_DB',valueText:'v4.2',sub:'last update: never',rot:-2.5});
                        mg.bentoStat(c,620,550,360,180,1,{label:'ORDERS_API',valueText:'11 TAB',sub:'nobody opens',rot:2.2,headerBg:drw.PAL.coral});
                        mg.bezierConnector(c,[432,650],[620,640],1,{stateProgress:darkMode?1:0.2,pulseT:t*0.7});
                      });
                      mg.kineticSlam(ctx,['NEUBRUTALISM CORE','UPGRADED MOTION'],510,430,1,{mode:'highlight',highlightLine:1,size:52});
                      mg.miniTelemetry(ctx,64,740,600,320,1,{title:'ACME · LIVE OPS',kpi:97.1,badge:'SHIPPED',donutPct:0.82});
                      mg.checklistGrid(ctx,692,740,324,320,1,{cols:4,rows:4,filled:0.75,title:'CHECKS',cornerBadge:{text:'4',shape:'circle'}});
                      mg.nodeGraph(ctx,495,1215,126,['1','2','3','4','5','6'],1,{centerLabel:'YOU',hubR:46,nodeR:26,links:[[0,1],[3,4]]});
                    }
                    cap.drawCaption(ctx, 1.2);
                  };
                  drawBench(.75,false);const b1=ctx.canvas.toDataURL();drawBench(5,false);drawBench(.75,false);
                  if(b1!==ctx.canvas.toDataURL())throw Error('Benchmark widget determinism failed');
                  window.benchDraw=drawBench;
                }''',engine)
                await page.evaluate('benchDraw(.75, false)')
                await page.locator('canvas').screenshot(path=str(output/f'{engine}-benchmark-widgets.png'))
                await page.evaluate('benchDraw(.75, true)')
                await page.locator('canvas').screenshot(path=str(output/f'{engine}-benchmark-dark.png'))

                if engine=='minimalism':
                    await page.evaluate('''async ()=>{
                      const drw=await import('/minimalism-engine/core/draw.js');
                      const mg=await import('/minimalism-engine/core/motion_graphics.js');
                      const ctx=document.querySelector('canvas').getContext('2d');
                      const names=['coolAlabaster','warmIvoryForest','porcelainGold','mistNavyTeal','sandstoneTerracotta','pearlSage','obsidianEmerald','midnightIceBlue'];
                      ctx.setTransform(1,0,0,1,0,0);
                      ctx.fillStyle='#111';ctx.fillRect(0,0,1080,1920);
                      const cw=510,ch=445,gap=20;
                      names.forEach((name,idx)=>{
                        const col=idx%2,row=Math.floor(idx/2);
                        const x=20+col*(cw+gap),y=40+row*(ch+gap);
                        drw.setPalette(name);
                        ctx.save();
                        ctx.beginPath();ctx.rect(x,y,cw,ch);ctx.clip();
                        ctx.fillStyle=drw.PAL.bg;ctx.fillRect(x,y,cw,ch);
                        mg.kineticHeadline(ctx,[drw.PAL.displayName||name,'Rich Minimalist UI'],x+24,y+52,1,{size:23,lineH:32,highlightLine:1,maxW:cw-48,highlightPadX:12});
                        mg.hatchedBarCard(ctx,x+20,y+120,224,295,1,{title:'TOP 3',actionIcon:false,items:[{label:'A',value:180},{label:'B',value:95},{label:'C',value:54}]});
                        mg.arcGaugeCard(ctx,x+258,y+120,232,295,1,{title:'METRICS',actionIcon:false,value:16432,sub:'Total',pct:0.65,valSize:30});
                        ctx.strokeStyle=drw.PAL.border;ctx.lineWidth=1;ctx.strokeRect(x+1,y+1,cw-2,ch-2);
                        ctx.restore();
                      });
                      drw.resetPalette();
                    }''')
                    await page.locator('canvas').screenshot(path=str(output/'minimalism-palettes-sheet.png'))
            assert not errors,errors
            await browser.close()
        paths=[ROOT/f'{e}-engine/core/{f}.js' for e in ['minimalism','neubrutalism'] for f in ['draw','captions','motion_graphics','cinematography']]+[ROOT/'shared/city.js',ROOT/'shared/stage-details.js']
        for path in paths:assert not path.read_bytes().startswith(b'\xef\xbb\xbf'),path
        (output/'checks.json').write_text(json.dumps(report,indent=2),encoding='utf-8')
        print(json.dumps(report,indent=2));print('PASS: widget/map determinism, UTF-8 BOM checks, zero browser errors')
    finally:srv.shutdown()

if __name__=='__main__':asyncio.run(main())
