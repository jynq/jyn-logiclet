import { describe, expect, it } from 'vitest'
import { DIRS, step } from '../engine/grid'
import { bestRoute, exitsFrom } from '../engine/maze'
import { CROSSED, EMPTY, FILLED } from '../engine/nonogram'
import { mazeOf, nonogramOf } from '../engine/puzzles'
import { newMazeGame, playMaze, type MazeGame } from './maze-game'
import { newNonogramGame, playNonogram, type NonogramGame } from './nonogram-game'
import { decodeRoute, encodeRoute } from './result'
import { shareText } from './share'

const DAY = '2026-12-26'
const maze = mazeOf(DAY)
const nonogram = nonogramOf(DAY)
const best = bestRoute(maze.open, maze.start, maze.keys, maze.exit).path
const dirTo = (from: number, to: number) => DIRS.find((dir) => step(from, dir) === to)!
const follow = (game: MazeGame, path: number[]) =>
  path.slice(1).reduce((state, cell, i) => playMaze(maze, state, { type: 'step', dir: dirTo(path[i], cell) }), game)

describe('maze game', () => {
  it('ignores walls', () => {
    const game = newMazeGame(maze)
    const wall = DIRS.find((dir) => !exitsFrom(maze.open, maze.start).includes(dir))!
    expect(playMaze(maze, game, { type: 'step', dir: wall })).toBe(game)
  })

  it('finishes along the best route and then stays finished', () => {
    const game = follow(newMazeGame(maze), best)
    expect(game.done).toBe(true)
    expect(game.trail).toHaveLength(maze.shortest + 1)
    expect(playMaze(maze, game, { type: 'undo' })).toBe(game)
  })

  it('does not finish at the exit without the keys', () => {
    const direct = bestRoute(maze.open, maze.start, [], maze.exit).path
    const game = follow(newMazeGame(maze), direct)
    expect(game.trail.at(-1)).toBe(maze.exit)
    expect(game.done).toBe(false)
  })

  it('undoes a step and a restart', () => {
    const walked = follow(newMazeGame(maze), best.slice(0, 6))
    const restarted = playMaze(maze, walked, { type: 'restart' })
    expect(restarted.trail).toEqual([maze.start])
    const back = playMaze(maze, restarted, { type: 'undo' })
    expect(back.trail).toEqual(walked.trail)
    expect(playMaze(maze, back, { type: 'undo' }).trail).toEqual(walked.trail.slice(0, -1))
    expect(back.undos).toBe(1)
  })

  it('slides to a place where a choice appears', () => {
    const game = playMaze(maze, newMazeGame(maze), { type: 'slide', dir: exitsFrom(maze.open, maze.start)[0] })
    const at = game.trail.at(-1)!
    const stop = exitsFrom(maze.open, at).length !== 2 || maze.keys.includes(at) || at === maze.exit
    expect(stop).toBe(true)
    expect(playMaze(maze, game, { type: 'undo' }).trail).toEqual([maze.start])
  })

  it('leads to the exit by hints alone', () => {
    let game = newMazeGame(maze)
    while (!game.done) {
      game = playMaze(maze, game, { type: 'hint' })
      game = follow(game, game.hinted)
    }
    expect(game.trail).toHaveLength(maze.shortest + 1)
  })

  it('stores a route as letters', () => {
    expect(decodeRoute(maze, encodeRoute(best))).toEqual(best)
    expect(decodeRoute(maze, 'NNNNNNNNNNN')).toBeNull()
  })
})

const solve = (game: NonogramGame) =>
  playNonogram(nonogram, game, {
    type: 'paint',
    cells: nonogram.solution.flatMap((filled, i) => (filled ? [i] : [])),
    value: FILLED,
  })

describe('nonogram game', () => {
  const wrong = nonogram.solution.indexOf(false)

  it('finishes when the right squares are filled, crosses not required', () => {
    expect(solve(newNonogramGame()).done).toBe(true)
  })

  it('remembers corrected rows, also after undo', () => {
    const filled = playNonogram(nonogram, newNonogramGame(), { type: 'paint', cells: [wrong], value: FILLED })
    expect(filled.correctedRows).toEqual([])
    const undone = playNonogram(nonogram, filled, { type: 'undo' })
    expect(undone.cells[wrong]).toBe(EMPTY)
    expect(undone.correctedRows).toEqual([Math.floor(wrong / 10)])
  })

  it('undoes a whole stroke at once', () => {
    let game = playNonogram(nonogram, newNonogramGame(), { type: 'paint', cells: [0], value: CROSSED })
    game = playNonogram(nonogram, game, { type: 'paint', cells: [1, 2], value: CROSSED, continued: true })
    expect(playNonogram(nonogram, game, { type: 'undo' }).cells).toEqual(newNonogramGame().cells)
  })

  it('fixes a mistake with the first hint and solves the board with the rest', () => {
    let game = playNonogram(nonogram, newNonogramGame(), { type: 'paint', cells: [wrong], value: FILLED })
    game = playNonogram(nonogram, game, { type: 'hint' })
    expect(game.cells[wrong]).toBe(CROSSED)
    for (let i = 0; i < 100 && !game.done; i++) game = playNonogram(nonogram, game, { type: 'hint' })
    expect(game.done).toBe(true)
  })
})

describe('shared text', () => {
  it('describes a perfect maze without the route', () => {
    const game = { ...follow(newMazeGame(maze), best), seconds: 102 }
    expect(shareText({ language: 'pl', day: DAY, training: false, maze, game })).toBe(
      [
        'Logiclet 26.12.2026, labirynt',
        '🔑🟩 🔑🟩 🔑🟩 🚪🟩',
        `${maze.shortest}/${maze.shortest}, 1:42, bez podpowiedzi`,
        'logiclet.jyn.com.pl',
      ].join('\n'),
    )
  })

  it('marks a detour on the leg where it happened', () => {
    const detour = [best[0], best[1], best[0], ...best.slice(1)]
    const game = follow(newMazeGame(maze), detour)
    expect(shareText({ language: 'en', day: DAY, training: true, maze, game })).toContain('🔑🟨 🔑🟩 🔑🟩 🚪🟩')
  })

  it('shows corrected nonogram rows', () => {
    const game = { ...solve(newNonogramGame()), correctedRows: [0, 9], hints: 2, undos: 1 }
    const text = shareText({ language: 'en', day: DAY, training: true, maze, game })
    expect(text).toContain('nonogram (training)')
    expect(text).toContain('🟨🟦🟦🟦🟦\n🟦🟦🟦🟦🟨')
    expect(text).toContain('hints: 2, undos: 1')
  })
})
