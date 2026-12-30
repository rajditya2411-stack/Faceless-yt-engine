import assert from 'node:assert/strict';
import {composition,direct,shotPresets} from './camera.js';
const shot={eye:[0,0,4],target:[0,0,0],fov:45};
const path=direct([0,5,10],15,[
 {...shot,to:[0,0,2],endFov:30,roll:3,endRoll:0},
 {...shot,arc:90,focus:'hero'},
 {...shot,rack:{from:'a',to:'b',start:1,end:3}}
]);
const anchors={hero:[1,0,0],a:[0,1,2],b:[0,1,-1]};
const frames=Array.from({length:15},(_,i)=>path(i,anchors));
for(let i=14;i>=0;i--)assert.deepEqual(path(i,anchors),frames[i]);
assert.deepEqual(frames[4].eye,[0,0,2]);
assert.equal(frames[4].fov,30);
assert.equal(frames[5].local,0);
assert.equal(frames[9].focusDistance,3);
assert.deepEqual(frames.slice(10).map(p=>p.focusDistance),[2,2,3.5,5,5]);
const follow=direct([0],2,[{...shot,follow:'hero',target:'hero'}]);
assert.deepEqual(follow(1,anchors).eye,[1,0,4]);
assert.throws(()=>path(15));
assert.throws(()=>path(5));
assert.throws(()=>direct([1],2,[shot]));
assert.throws(()=>direct([0],1,[{...shot,target:[0,2,4]}])(0));
assert.throws(()=>direct([0],1,[{...shot,focus:[0,0,5]}])(0));
for(const preset of Object.values(shotPresets))direct([0],2,[{target:[0,0,0],...preset}])(1);
const spline=direct([0],5,[{...shot,path:[[0,0,4],[1,0,3],[0,0,2]]}]);
assert.deepEqual(spline(2).eye,[1,0,3]);
const wall={lo:[-1,-1,2],hi:[1,1,2.2]};
assert.ok(direct([0],2,[{...shot,avoidWalls:true}])(1,{},[wall]).eye[2]<1.925);
const problems=composition(shot,p=>p,[{id:'clue',point:[0,0,1]}],[wall]);
assert.ok(problems.includes('clue outside framing')&&problems.includes('clue obscured'));
console.log('Passed camera endpoints, cuts, tracking, focus, reverse seeks and invalid inputs');
