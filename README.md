# Logiclet

**English** | [Polski](README.pl.md)

A daily logic puzzle: a 10×10 nonogram or a maze with three keys. The date is the seed, so everyone gets the same board with no server. Polish and English interface.

## Features

- Every nonogram can be solved by logic alone; every maze has a trap for greedy routes
- Results, the streak and unfinished boards stay in the browser; the app works offline
- Archive boards are training and never change the streak

See the [plan](docs/PLAN.md) and the [design prototype](prototype/README.md).

## Installation

Requires Node.js 24.

```bash
git clone https://github.com/jynq/jyn-logiclet.git
cd jyn-logiclet
npm install
npm run dev
```

## Checks and build

```bash
npm run lint
npm test
npm run build
```
