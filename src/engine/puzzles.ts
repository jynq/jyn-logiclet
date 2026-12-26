import { generateMaze, type Maze } from './maze'
import { generateNonogram, type Nonogram } from './nonogram'

function remember<T>(create: (day: string) => T) {
  const known = new Map<string, T>()
  return (day: string) => {
    if (!known.has(day)) known.set(day, create(day))
    return known.get(day)!
  }
}

export const mazeOf = remember<Maze>(generateMaze)
export const nonogramOf = remember<Nonogram>(generateNonogram)
