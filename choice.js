#!/usr/bin/env node
import { randomInt } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export function choose(options, nextInt = randomInt) {
  if (options.length === 0) throw new Error('Provide at least one option.');
  return options[nextInt(options.length)];
}

export function shuffle(options, nextInt = randomInt) {
  const result = [...options];
  for (let i = result.length - 1; i > 0; i--) {
    const j = nextInt(i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function seededRandom(seed) {
  if (typeof seed !== 'string' || seed.length === 0) throw new Error('Seed must be a non-empty string.');
  let state = 2166136261;
  for (const char of seed) {
    state ^= char.codePointAt(0);
    state = Math.imul(state, 16777619);
  }
  if (state === 0) state = 0x9e3779b9;
  return max => {
    // xorshift32 is deterministic, not suitable for security-sensitive uses.
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) % max;
  };
}

export function run(args, readInput = () => readFileSync(0, 'utf8')) {
  if (args[0] === '--help') {
    return 'Usage: node choice.js [--shuffle] [--seed VALUE] [--stdin | -- OPTION ...]\n'
      + 'Pass options as arguments, or use --stdin for one option per line.\n'
      + 'Use --seed VALUE for a repeatable, non-cryptographic result.\n'
      + 'Use -- before options beginning with a dash.';
  }
  let mix = false;
  let seed;
  while (args[0] === '--shuffle' || args[0] === '--seed') {
    if (args[0] === '--shuffle') {
      if (mix) throw new Error('--shuffle may only be used once.');
      mix = true;
      args = args.slice(1);
    } else {
      if (seed !== undefined || args.length < 2 || args[1] === '') throw new Error('--seed requires one non-empty value and may only be used once.');
      seed = args[1];
      args = args.slice(2);
    }
  }
  const nextInt = seed === undefined ? undefined : seededRandom(seed);
  let options;
  if (args[0] === '--stdin') {
    if (args.length !== 1) throw new Error('--stdin does not accept extra arguments.');
    options = readInput().split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  } else if (args[0] === '--') {
    options = args.slice(1);
  } else {
    if (args.some(arg => arg.startsWith('-'))) throw new Error('Unknown flag; see --help.');
    options = args;
  }
  if (options.length === 0) throw new Error('Provide at least one option. See --help.');
  return mix ? shuffle(options, nextInt).join('\n') : choose(options, nextInt);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    console.log(run(process.argv.slice(2)));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
