import test from 'node:test';import assert from 'node:assert/strict';
import {buildWaxGeometry,waxColor} from '../src/web/seal3d.js';
test('wax seal has a real 3D volumetric beveled mesh, not just a flat disc',()=>{
 const mesh=buildWaxGeometry();assert.ok(mesh.positions.length>3000);assert.ok(mesh.indices.length>1000);
 const z=new Set(mesh.positions.filter((_,i)=>i%3===2).map(x=>x.toFixed(3)));assert.ok(z.size>10);
 assert.ok(mesh.normals.every(Number.isFinite));
});
test('wax shader palette includes dark and metallic variants',()=>{
 assert.deepEqual(waxColor('burgundy').length,3);assert.deepEqual(waxColor('gold').length,3);
});
