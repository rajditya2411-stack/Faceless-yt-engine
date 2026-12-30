// Run with node narration/remotion-check.cjs TAKE_DIRECTORY [...]
const fs = require('node:fs');
const path = require('node:path');
const {createRequire} = require('node:module');
const project = path.resolve(__dirname, '../REMOTION');
const fromRemotion = createRequire(path.join(project, 'package.json'));
const {bundle} = fromRemotion('@remotion/bundler');
const {selectComposition, renderMedia} = fromRemotion('@remotion/renderer');

async function main() {
  const takes = process.argv.slice(2).map(p => path.resolve(p));
  if (!takes.length) throw new Error('Supply a narration take');
  const temp = fs.mkdtempSync(path.join(project, 'narration-check-'));
  const assets = path.join(temp, 'assets');
  fs.mkdirSync(assets);
  const entry = path.join(temp, 'index.jsx');
  fs.writeFileSync(entry, `
    import React from 'react';
    import {Composition, Audio, AbsoluteFill, useCurrentFrame, registerRoot, staticFile} from 'remotion';
    function Take({lines,words,file}) {
      const t = useCurrentFrame()/30;
      const line = lines.find(l => l.start <= t && t < l.end);
      const word = words.find(w => w.s <= t && t < w.e);
      return <AbsoluteFill style={{backgroundColor:'#101c21',color:'white',justifyContent:'center',textAlign:'center'}}>
        <Audio src={staticFile(file)} />
        <div>{line?.text}</div><strong style={{color:'#ff8855'}}>{word?.w}</strong>
      </AbsoluteFill>;
    }
    registerRoot(() => <Composition id="Narration" component={Take} width={480} height={160}
      fps={30} durationInFrames={30} calculateMetadata={({props})=>({durationInFrames:Math.ceil(30*props.duration)})}/>);
  `);
  for (const [i, take] of takes.entries()) {
    fs.copyFileSync(path.join(take,'data/narration.wav'),path.join(assets,i+'.wav'));
  }
  const serveUrl = await bundle({entryPoint:entry,publicDir:assets,rootDir:project});
  for (const [i,take] of takes.entries()) {
    const read = name => JSON.parse(fs.readFileSync(path.join(take,'data',name),'utf8'));
    const inputProps = {...read('lines.json'),words:read('words.json'),file:i+'.wav'};
    const options = {serveUrl,inputProps, browserExecutable:process.env.CHROME_PATH || null};
    const composition = await selectComposition({...options,id:'Narration'});
    const outputLocation = path.join(take,'remotion-check.mp4');
    await renderMedia({...options,composition,codec:'h264',outputLocation,concurrency:2});
    console.log(outputLocation,composition.durationInFrames);
  }
  fs.rmSync(temp, {recursive:true});
}
main().catch(error=>{console.error(error);process.exitCode=1});
