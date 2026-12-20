import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { applicationReference } from '../src/application-reference.js';

test('application references identify mode, date and daily sequence', () => {
  assert.equal(applicationReference('self', '261212', 1), 'A261212A1');
  assert.equal(applicationReference('admin', '261212', 1), 'B261212A1');
  assert.equal(applicationReference('self', '261212', 9), 'A261212A9');
  assert.equal(applicationReference('self', '261212', 10), 'A261212B1');
  assert.equal(applicationReference('self', '261212', 235), 'A261212AA1');
  assert.throws(() => applicationReference('self', '261212', 0));
});
