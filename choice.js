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

export function run(args, readInput = () => readFileSync(0, 'utf8')) {
  if (args[0] === '--help') {
    return 'Usage: node choice.js [--shuffle] [--stdin | -- OPTION ...]\n'
      + 'Pass options as arguments, or use --stdin for one option per line.\n'
      + 'Use -- before options beginning with a dash.';
  }
  const mix = args[0] === '--shuffle';
  if (mix) args = args.slice(1);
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
  return mix ? shuffle(options).join('\n') : choose(options);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    console.log(run(process.argv.slice(2)));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
