# Random Choice CLI

A tiny terminal tool for choosing lunch, picking a game, or shuffling a list. No dependencies, installation, account, or network access needed. Requires Node.js 22 or newer.

```sh
node choice.js pizza sushi tacos
node choice.js --shuffle red green blue
node choice.js --seed demo pizza sushi tacos
node choice.js --shuffle --seed demo red green blue
node choice.js -- "--an-option-starting-with-dashes"
```

For a text file with one choice per line:

```sh
# macOS / Linux
cat options.txt | node choice.js --stdin

# PowerShell
Get-Content options.txt | node choice.js --stdin
```

Add `--shuffle` before `--stdin` to print all options in random order. Blank input lines are skipped, surrounding whitespace is removed, and duplicate entries remain separate choices. Empty input and unknown flags exit with status 1. Use `--help` for usage.

Pass `--seed VALUE` to make a pick or shuffle repeatable. The seeded generator is non-cryptographic and intended only for reproducible local results; ordinary picks use Node's cryptographic random source.

Run tests with `npm test` or `node --test`. Nothing is written to disk by the tool.

MIT license. Copyright (c) 2026 Nalkyrrr.
