import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { hashPassword, verifyPassword, tokenHash } from '../src/password';
test('passwords use salted hashes and reject wrong credentials', async () => { const first = await hashPassword('correct horse battery staple'); const second = await hashPassword('correct horse battery staple'); assert.notEqual(first,second); assert.equal(await verifyPassword('correct horse battery staple',first),true); assert.equal(await verifyPassword('incorrect',first),false); assert.equal(await verifyPassword('incorrect','broken'),false); });
test('session tokens are stored as digests', () => { assert.equal(tokenHash('secret').length,64); assert.notEqual(tokenHash('secret'),'secret'); });
