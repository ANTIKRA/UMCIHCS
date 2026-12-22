import { test } from 'node:test';import assert from 'node:assert/strict';import { parseDrawnSignature } from '../src/drawn-signature.js';
test('signature rejects empty, stationary, malformed and out of bounds marks',()=>{for(const x of ['','[]','[[[0,0],[0,0]]]','[[[0,0],[2,1]]]','[[[0,0]]]','no'])assert.equal(parseDrawnSignature(x),null)});
test('valid drawn strokes retain normalized coordinates',()=>{const strokes=[[[0.2,0.4],[0.4,0.7]],[[0.5,0.2],[0.6,0.4]]];assert.deepEqual(parseDrawnSignature(JSON.stringify(strokes)),strokes)});
