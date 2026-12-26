# Logiclet: plan

Date: 26 December 2026. Status: version A is built (stages 1-7), waiting for publication.

Repository: `jyn-logiclet`, address: `logiclet.jyn.com.pl`. The seed of the day is shown in "How to play" as a treat for technical visitors.

## Goal

A portfolio app people come back to. One board a day, no backend, a result to paste into a chat. A recruiter should see a working game within a minute, without waiting for midnight.

## MVP scope

| Area     | What is included                                                                                             |
| -------- | ------------------------------------------------------------------------------------------------------------ |
| Maze     | 10×10, three keys in any order, then the exit. Score: number of steps against the shortest route             |
| Nonogram | 10×10, solvable by logic alone. Score: time and corrections                                                  |
| Controls | arrow keys and WASD, Z undoes, R restarts, H gives a hint, space and X in the nonogram, gestures on a phone  |
| Result   | "Copy result": text with emoji, no spoilers                                                                  |
| Archive  | yesterday's board, a random one, a calendar. Always as training                                              |
| State    | streak, history of days, statistics, unfinished board                                                        |
| Look     | light and dark theme (sun or moon icon), PL and EN, the Logiclet logo and `<JYN/>` with a link to jyn.com.pl |
| PWA      | installation and offline play                                                                                |

Outside the MVP: accounts, ranking, notifications, other board sizes, an editor.

## Game rules

- The day follows the player's local date. The board changes at their midnight, and everyone with the same date has the same board.
- A board started before midnight stays the board of its day, even when it is finished after midnight. It counts for the day it was started.
- Finishing either of today's two puzzles keeps the streak. Hints do not break it, but the result shows them.
- The first finish of the day is final. The archive never changes the streak.
- Undo gives back all steps of the last move, and the result shows how many times it was used. Restart clears the steps but not the time, and it can be undone, so an accidental R does no harm.
- The clock starts with the first move and stops while the tab is in the background.
- A swipe takes the marker to the nearest junction, key or wall.

## Shared result

```
Logiclet 26/12/2026, maze
🔑🟩 🔑🟩 🔑🟨 🚪🟩
43/41, 1:42, no hints
logiclet.jyn.com.pl
```

A colour stands for one leg of the route: 🟩 no detour, 🟨 up to 4 extra steps, 🟥 more than 4. In the nonogram one square is one row: 🟦 no corrections, 🟨 corrected. The result reveals neither the directions, nor the order of the keys, nor the picture.

## Fair boards

The generator draws a board from the seed `v1:maze:2026-12-26:<attempt>` and rejects candidates until one meets the conditions.

Maze:

- the shortest route takes 36-64 steps
- the start, the exit and the keys are at least 5 steps apart
- always heading for the nearest key is at least 4 steps longer than the best route, so the order needs some thought
- some dead ends are opened, so there is more than one way

Nonogram: 42-68 filled squares, no empty line and a full solution by deduction line by line. This guarantees a single solution and no guessing.

Measured on 1000 days in a row from 26 December 2026 (Node 22, a test environment, not a phone):

|                        | Maze           | Nonogram      |
| ---------------------- | -------------- | ------------- |
| Different boards       | 1000 of 1000   | 1000 of 1000  |
| Attempts, median / max | 11 / 125       | 1 / 11        |
| Time, median / max     | 1.8 ms / 28 ms | 0.1 ms / 4 ms |
| Shortest route, median | 51 steps       |               |

Without the filters, simply heading for the nearest key is the best plan in 73% of random mazes, and 18% of nonograms with the right number of squares need a guess.

Known limitation: the nonograms are abstract and do not show recognisable pictures. That is enough for the MVP. A pool of hand-made pictures chosen by date can be added later.

## Architecture

The same stack as `jyn-comparison`: Vite, React 19, TypeScript, SCSS Modules, Vitest, oxlint, Prettier. No state library, a reducer is enough. Code without comments, and the necessary ones in English.

```
src/
  engine/       randomness, maze, nonogram         plain TypeScript, no React and no clock
  game/         rules of both games, session       moves, daily and training, text to copy
  storage/      save                               localStorage with a version number and data checks
  days/         dates, archive, streak             day arithmetic
  components/   boards, buttons, result, windows
  hooks/        useSession, useKeyboard, useTheme, useLanguage, useLetters
  i18n/         pl, en
  styles/
```

Decisions:

- **localStorage instead of IndexedDB.** A day with both games takes about 200 bytes, so a year takes less than 100 KB. IndexedDB would add asynchronous code for no gain.
- **Generator version in the seed.** After release, any change to the generator would change old boards. A new algorithm gets `v2` and a start date, and earlier days stay with `v1`.
- **The streak is computed from history**, not kept as a counter. It cannot drift and is easy to test.
- **No fortress around the clock.** Future days cannot be opened in the interface, and the daily result is saved once and separately from training. Turning back the system date is not blocked.
- **The theme uses the `jyn-theme` key**, like the other apps. The default language comes from the browser.

Save format:

```ts
type Save = {
  version: 1
  days: Record<string, DayResults>
  unfinished: Unfinished | null
}
```

## Accessibility

- The whole game works from the keyboard, focus is visible, nothing is conveyed by colour alone
- After each move a screen reader gets the position, the open directions and the number of keys, and in the nonogram the clues of the row and column
- Letter shortcuts can be turned off in "How to play" (WCAG 2.1.4)
- Buttons are 44 px high, and some in the phone header are 34-40 px wide. Nonogram squares on a 390 px phone are 28 px: less than 44, but above the 24 px minimum of WCAG 2.2
- `prefers-reduced-motion` turns animations off

## Layout

|                 | Strength                                                                                  | Cost                                                      |
| --------------- | ----------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| A, Notebook     | one screen without distractions, the most character of its own                            | the archive and streak are one click away                 |
| B, Panel        | everything visible at once, the largest board on a computer, direction buttons on a phone | the most elements, the closest to an ordinary dashboard   |
| C, Tape of days | the archive itself invites you to the next board                                          | a smaller board on a phone, neighbouring days barely show |

**Chosen: A** (26 December 2026). It fits the idea of one main screen without distractions best, and squared paper gives the app a face of its own next to Minesweeper and Tic-tac-toe. The direction buttons on a phone come from B.

## Stages

Each stage ends with something that works. The engine and the rules are covered by tests.

Stages 1-7 are done. What remains is a manual check on a real iPhone and with a screen reader.

1. **Skeleton.** Project, tokens, font, theme, PL/EN, header with both logos, favicon. Done when the build, lint and tests pass and a reload does not flash the wrong theme.
2. **Maze engine.** Randomness, generator, shortest route, filters. Tests: 1000 days meet the conditions, and saved reference boards for a few dates make sure `v1` does not change.
3. **Maze game.** Reducer, board, keyboard, gestures, undo, hint, result screen. Done when a board can be finished with the keyboard alone and with touch alone.
4. **Days and saving.** Today's board, streak, history, statistics, resuming. Tests: midnight with an open tab, clock changes, the end of the year, damaged or blocked localStorage.
5. **Archive and sharing.** Yesterday's board, a random one, calendar, training, copying. Test: training does not change the streak.
6. **Nonogram.** Generator with a logic check, board, painting by dragging, crosses. It uses the existing saving, archive and sharing.
7. **PWA and polish.** Manifest, icons, offline, screen reader, Lighthouse, Safari on an iPhone.
8. **Publication.** GitHub Pages with tests in CI, subdomain, an entry with screenshots in `jyn-webpage` in the games category.

## Risks

| Risk                                       | Answer                                                                      |
| ------------------------------------------ | --------------------------------------------------------------------------- |
| A generator change breaks the archive      | a version in the seed and reference boards in tests                         |
| The service worker keeps an old version    | the update waits for the next opening, no reload in the middle of a game    |
| Swiping the board clashes with page scroll | only the board captures the gesture, the page margin still scrolls          |
| Safari clears data after a long absence    | installing as a PWA limits this, and a missing save does not break the game |

## Next

On touch screens there are direction buttons below the maze, one step at a time. Swiping still works. The buttons are hidden on a computer.

To consider after release: a pool of recognisable pictures instead of abstract nonograms.
