# Logiclet: prototype

Code for reference, not part of the app. Layout A was chosen. It answers one question: what should the daily puzzle screen look like?

Three layouts on one page, switched with the yellow bar at the bottom or with `?variant=A`, `B` or `C`.

- A, Notebook: a single column on squared paper whose lines match the board, everything else in the "Archive and streak" window
- B, Panel: a large board next to a calendar, results and shortcuts, with direction buttons under the thumb on a phone
- C, Tape of days: the archive is the navigation, past boards lie next to today's

No installation needed: double-click `logiclet-prototype.html`.

```bash
cd prototype
npm install
npm run dev
```

Both games really work. The "Result" button on the yellow bar shows the finished screen without solving the board. The streak, statistics and completed days are sample data. Progress is lost on reload, only the theme is saved. The arrow keys control the game, so they do not switch layouts.
