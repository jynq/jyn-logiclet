import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { App } from './App'
import { toDay } from './days/days'
import { E, N, S, step } from './engine/grid'
import { bestRoute } from './engine/maze'
import { mazeOf, nonogramOf } from './engine/puzzles'
import { setLanguage } from './hooks/useLanguage'
import { messages } from './i18n'

const today = toDay(new Date())
const maze = mazeOf(today)
const route = bestRoute(maze.open, maze.start, maze.keys, maze.exit).path
const keyFor = (from: number, to: number) => {
  if (to === step(from, N)) return '{ArrowUp}'
  if (to === step(from, E)) return '{ArrowRight}'
  return to === step(from, S) ? '{ArrowDown}' : '{ArrowLeft}'
}

beforeEach(() => act(() => setLanguage('en')))
afterEach(() => vi.useRealTimers())

it('plays the daily maze with the keyboard, copies the result and starts a streak', async () => {
  const user = userEvent.setup()
  render(<App />)
  await user.click(screen.getByRole('button', { name: 'Maze' }))
  await user.keyboard(
    route
      .slice(1)
      .map((cell, i) => keyFor(route[i], cell))
      .join(''),
  )
  expect(screen.getByRole('heading', { name: 'The shortest route possible!' })).toBeInTheDocument()
  expect(screen.getByText(/Streak: 1 day in a row/)).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Copy result' }))
  expect(await navigator.clipboard.readText()).toContain('🔑🟩 🔑🟩 🔑🟩 🚪🟩')
  expect(screen.getByRole('button', { name: 'Copied' })).toBeInTheDocument()
})

it('fills a nonogram square from the keyboard and undoes it', async () => {
  const user = userEvent.setup()
  const { container } = render(<App />)
  await user.click(screen.getByRole('button', { name: 'Nonogram' }))
  await user.keyboard('{ArrowRight}{ArrowRight} ')
  expect(container.querySelector('[data-cell="1"]')).toHaveAttribute('data-value', '1')
  await user.keyboard('z')
  expect(container.querySelector('[data-cell="1"]')).toHaveAttribute('data-value', '0')
})

it('shows the seed of the current board in help and can turn letter shortcuts off', async () => {
  const user = userEvent.setup()
  const { container } = render(<App />)
  await user.click(screen.getByRole('button', { name: 'Maze' }))
  await user.click(screen.getByRole('button', { name: 'How to play' }))
  expect(screen.getByText(maze.seed)).toBeInTheDocument()
  await user.click(screen.getByRole('checkbox', { name: 'Letter shortcuts' }))
  await user.click(screen.getByRole('button', { name: 'Close' }))
  await user.click(screen.getByRole('button', { name: 'Nonogram' }))
  await user.keyboard('h')
  expect(container.querySelector('[data-value="1"]')).toBeNull()
  await user.click(screen.getByRole('button', { name: 'How to play' }))
  expect(screen.getByText(nonogramOf(today).seed)).toBeInTheDocument()
})

it("opens yesterday's board as training and returns", async () => {
  const user = userEvent.setup()
  render(<App />)
  const heading = screen.getByRole('heading', { level: 1 }).textContent
  await user.click(screen.getByRole('button', { name: 'Archive and streak' }))
  await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: "Yesterday's" }))
  expect(screen.getByText('Training, does not affect your streak')).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: "Today's puzzle" }))
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(heading!)
})

it('switches the language and the author link', async () => {
  const user = userEvent.setup()
  render(<App />)
  expect(screen.getByRole('link')).toHaveAttribute('href', 'https://jyn.com.pl/en/')
  await user.click(screen.getByRole('button', { name: 'PL' }))
  expect(screen.getByRole('button', { name: messages.pl.help.open })).toBeInTheDocument()
  expect(screen.getByRole('link')).toHaveAttribute('href', 'https://jyn.com.pl/')
  expect(document.documentElement.lang).toBe('pl')
})

it('takes one step with a direction button', async () => {
  const user = userEvent.setup()
  render(<App />)
  await user.click(screen.getByRole('button', { name: 'Maze' }))
  const names = { '{ArrowUp}': 'Up', '{ArrowRight}': 'Right', '{ArrowDown}': 'Down', '{ArrowLeft}': 'Left' }
  await user.click(screen.getByRole('button', { name: names[keyFor(route[0], route[1])] }))
  expect(screen.getByText(/^1 step, keys 0\/3/)).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Nonogram' }))
  expect(screen.queryByRole('button', { name: 'Up' })).not.toBeInTheDocument()
})
