# Logiclet

A daily logic puzzle: a maze with three keys or a 10×10 nonogram. The date is the seed, so everyone gets the same board
on the same day, with no server. The interface is available in Polish and English.

```bash
npm install
npm run dev
npm test
npm run build
```

- Every maze has a trap: always heading for the nearest key costs at least 4 extra steps.
- Every nonogram can be solved by logic alone.
- Results, the streak and an unfinished board stay in the browser. The app works offline.
- Boards from the archive are training and never change the streak.

The plan is in [docs/PLAN.md](docs/PLAN.md) and the design prototype in [prototype](prototype/README.md), both in Polish.
