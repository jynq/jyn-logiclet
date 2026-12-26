import { describe, expect, it } from 'vitest'
import { shiftDay } from '../days/days'
import golden from './golden.json'
import { CELLS } from './grid'
import { MAZE_RULES, bestRoute, distanceBetween, generateMaze } from './maze'
import { NONOGRAM_RULES, generateNonogram, runsOf, solvableByLogic } from './nonogram'

const DAYS = Array.from({ length: 1000 }, (_, i) => shiftDay('2026-12-26', i))

const SLOW = { timeout: 60_000 }

describe('maze', () => {
  it('is fair on 1000 days in a row and never repeats', SLOW, () => {
    const mazes = DAYS.map(generateMaze)
    for (const { open, start, exit, keys, shortest, greedy } of mazes) {
      expect(shortest).toBeGreaterThanOrEqual(MAZE_RULES.minShortest)
      expect(shortest).toBeLessThanOrEqual(MAZE_RULES.maxShortest)
      expect(greedy - shortest).toBeGreaterThanOrEqual(MAZE_RULES.minTrap)
      expect(new Set([start, exit, ...keys]).size).toBe(5)
      expect(Array.from({ length: CELLS }, (_, cell) => distanceBetween(open, start, cell))).not.toContain(-1)
    }
    expect(new Set(mazes.map((maze) => JSON.stringify([maze.open, maze.keys]))).size).toBe(DAYS.length)
  })

  it('returns a walkable route as long as the declared shortest one', () => {
    for (const day of DAYS.slice(0, 50)) {
      const { open, start, keys, exit, shortest } = generateMaze(day)
      const { path } = bestRoute(open, start, keys, exit)
      expect(path).toHaveLength(shortest + 1)
      expect(path).toEqual(expect.arrayContaining(keys))
      path.slice(1).forEach((cell, i) => expect(distanceBetween(open, path[i], cell)).toBe(1))
    }
  })
})

describe('nonogram', () => {
  it('needs no guessing on 1000 days in a row and never repeats', SLOW, () => {
    const nonograms = DAYS.map(generateNonogram)
    for (const { solution, rows, columns } of nonograms) {
      const filled = solution.filter(Boolean).length
      expect(filled).toBeGreaterThanOrEqual(NONOGRAM_RULES.minFilled)
      expect(filled).toBeLessThanOrEqual(NONOGRAM_RULES.maxFilled)
      expect(solvableByLogic(rows, columns)).toBe(true)
    }
    expect(new Set(nonograms.map(({ solution }) => solution.join())).size).toBe(DAYS.length)
  })

  it('counts runs', () => {
    expect(runsOf([true, true, false, true])).toEqual([2, 1])
    expect(runsOf([false, false])).toEqual([])
  })

  it('rejects a pattern with two solutions', () => {
    const cross = Array.from({ length: 10 }, (_, i) => (i < 2 ? [1] : []))
    expect(solvableByLogic(cross, cross)).toBe(false)
  })
})

it.each(golden)('keeps version 1 boards unchanged on $day', ({ day, maze, nonogram }) => {
  expect(generateMaze(day)).toEqual(maze)
  expect(generateNonogram(day)).toEqual(nonogram)
})
