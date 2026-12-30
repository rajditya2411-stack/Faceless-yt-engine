import assert from 'node:assert/strict';
import {bakeStatic} from './bake.mjs';
const face=[0,1,2].flatMap(x=>[x,0,x%2,0,1,0,1,1,1,0]);
const baked=bakeStatic([face,face],{sun:[0,1,0],ambient:.25,key:.75,
  blockers:[{lo:[-.1,1,-.1],hi:[.1,2,.1]}]});
assert.equal(baked.length,60);
assert.equal(baked[6],.25);
assert.equal(baked[16],1);
assert.equal(baked[36],.25);
assert.equal(baked[9],1);
assert.equal(face[9],0);
assert.throws(()=>bakeStatic([[1]]));
