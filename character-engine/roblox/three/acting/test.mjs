import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {action,actions,solve,clamp,gait,hinge,drawer,drop,transfer,attachProp,pendulum,audit,layers,v} from './motion.js';
import {expressionAt,expressions} from './face.js';
const cast=JSON.parse(readFileSync(new URL('./cast.json',import.meta.url)));
assert.equal(Object.keys(cast).length,16);
assert.equal(new Set(Object.values(cast).map(p=>p.voice)).size,16);
assert.ok(expressionAt(cast.mara,0,{expression:'disappointed'}).shoulderDrop>.07);
assert.ok(expressionAt(cast.mara,0,{expression:'determined'}).posture>0);
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' vs '+b);
for(const profile of Object.values(cast)){
  const s=profile.scale;
  for(const mode of ['walk','run','sprint','stop','sneak']){
    let old;
    for(let i=0;i<=90;i++){
      const state=gait([0,0,0],[0,0,-1.23],i/90,mode,s);
      for(const side of ['left','right']){
        const foot=state.feet[side];
        if(foot.planted&&old?.feet[side].planted) near(v(foot.position).distanceTo(v(old.feet[side].position)),0);
        if(i===0||i===90) near(foot.position[2],state.position[2]);
      }
      old=state;
    }
  }
  for(const expression of Object.keys(expressions)){
    const pose=expressionAt(profile,32,{expression});
    assert.ok(pose.lid>0);
    assert.deepEqual(expressionAt(profile,32,{expression,intensity:0}).brows,[0,0]);
  }
}
for(const name of Object.values(actions).flat()){
  if(actions.move.includes(name)&&name!=='turn') continue;
  for(const t of [0,.4,1]) assert.ok(Object.keys(action(name,t,{target:[0,0,0]})).length>0);
}
const mouth=shape=>expressionAt(cast.mara,7,{visemes:[{start:0,end:8,shape}]});
assert.equal(mouth('closed').gap,0);
assert.ok(mouth('A').gap>mouth('F').gap&&mouth('O').width<mouth('E').width);
for(const target of [[.2,.1,.3],[0,0,0],[0,1,0],[1,0,0]]){
  const arm=solve([0,0,0],target,[0,1,0],.35,.35);
  near(v(arm.mid).length(),.35);
  near(v(arm.mid).distanceTo(v(arm.tip)),.35);
  near(v(arm.tip).distanceTo(v(target)),arm.error);
}
near(hinge([0,0,0],[1,0,0],Math.PI/2)[2],-1);
assert.deepEqual(drawer([0,0,0],[2,1,0],.5),[1,.5,0]);
near(v(pendulum([0,0,0],.9,.3,5)).length(),.9);
near(drop([0,1,0],[0,0,0],1)[1],0);
near(drop([0,1,0],[6,0,0],.2,0,[{lo:[.3,0,-1],hi:[.4,1,1]}])[0],.3);
near(drop([0,1,0],[6,0,8],.2,0,[{lo:[.3,.95,.35],hi:[.4,1.05,.45]}])[0],.3);
assert.deepEqual(attachProp([1,1,0],[0,.1,0]),[1,1.1,0]);
assert.equal(transfer([0,0,0],[1,1,1],12,10,15).owner,'both');
const layer=layers([{channel:'eye',value:1,start:0,end:8},{channel:'eye',value:0,priority:1,start:2,end:8,fade:4}],4);
near(layer.eye,.5);
const foot={angle:3.1,planted:true,floor:0,sole:[0,.15,0]};
const bad={id:'test',gaze:.5,torso:[0,1,0],scale:1,feet:{left:foot,right:foot},
 arms:{left:{tip:[0,0,0],contactError:.2},right:{tip:[0,1,0]}}};
const faults=audit([0,1].map(i=>({frame:i,actors:[{...bad,feet:{...bad.feet,left:{...foot,sole:[i,0,0]}}},{...bad,id:'other'}],
 props:[{id:'k',position:[i,0,0],grips:{[i?'test':'other']:{side:'left',offset:[0,0,0]}}}]})));
for(const k of ['floating foot','sliding foot','detached hand','teleport','joint limit','intersection','gaze','broken handoff'])
  assert.ok(faults.some(f=>f.kind===k),k);
console.log('PASS: 16 profiles, 5 travel modes, 11 expressions, actions, IK, layers, physics and 8 audit faults');
