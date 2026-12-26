import type { Maze } from '../engine/maze'
import { SIZE } from '../engine/grid'
import { formatDay, formatTime } from '../i18n/format'
import { messages, type Language } from '../i18n'
import type { MazeGame } from './maze-game'
import type { NonogramGame } from './nonogram-game'
import { detours } from './result'

export const SITE = 'logiclet.jyn.com.pl'
const SMALL_DETOUR = 4

const markOf = (extra: number) => (extra === 0 ? '🟩' : extra <= SMALL_DETOUR ? '🟨' : '🟥')

function picture(maze: Maze, game: MazeGame | NonogramGame) {
  if (game.mode === 'maze')
    return detours(maze, game.trail)
      .map((extra, i) => (i < maze.keys.length ? '🔑' : '🚪') + markOf(extra))
      .join(' ')
  const rows = Array.from({ length: SIZE }, (_, row) => (game.correctedRows.includes(row) ? '🟨' : '🟦'))
  return `${rows.slice(0, SIZE / 2).join('')}\n${rows.slice(SIZE / 2).join('')}`
}

export function shareText(options: {
  language: Language
  day: string
  training: boolean
  maze: Maze
  game: MazeGame | NonogramGame
}) {
  const { language, day, training, maze, game } = options
  const text = messages[language]
  const date = formatDay(language, day, { day: 'numeric', month: 'numeric', year: 'numeric' })
  const facts = [
    game.mode === 'maze' && `${game.trail.length - 1}/${maze.shortest}`,
    formatTime(game.seconds),
    game.hints ? text.share.hints(game.hints) : text.share.noHints,
    game.undos > 0 && text.share.undos(game.undos),
  ]
  return [
    `Logiclet ${date}, ${text.modes[game.mode].toLowerCase()}${training ? ` (${text.trainingShort})` : ''}`,
    picture(maze, game),
    facts.filter(Boolean).join(', '),
    SITE,
  ].join('\n')
}
