import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { choose, shuffle, run } from './choice.js';

test('picks the first and last options without changing the input', () => {
  const options = ['tea', 'coffee', 'water'];
  assert.equal(choose(options, () => 0), 'tea');
  assert.equal(choose(options, max => max - 1), 'water');
  assert.deepEqual(options, ['tea', 'coffee', 'water']);
  assert.throws(() => choose([]), /at least one/);
});

test('shuffle retains duplicate entries and does not mutate the list', () => {
  const options = ['a', 'a', 'b'];
  assert.deepEqual(shuffle(options, () => 0), ['a', 'b', 'a']);
  assert.deepEqual(options, ['a', 'a', 'b']);
  assert.deepEqual(shuffle([]), []);
});

test('reads CRLF input and ignores blank lines', () => {
  assert.equal(run(['--stdin'], () => '\r\n tea \r\n\r\n'), 'tea');
  assert.throws(() => run(['--stdin'], () => ' \n'), /at least one/);
  assert.throws(() => run(['--stdin', 'extra']), /extra arguments/);
});

test('accepts dash-prefixed values after the separator', () => {
  assert.equal(run(['--', '--tea']), '--tea');
  assert.throws(() => run(['--typo']), /Unknown flag/);
  assert.throws(() => run(['--shuffle']), /at least one/);
  assert.match(run(['--help']), /Usage:/);
});

test('CLI reports failures with a nonzero exit status', () => {
  const script = fileURLToPath(new URL('./choice.js', import.meta.url));
  const result = spawnSync(process.execPath, [script], { encoding: 'utf8' });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /at least one/);
});
