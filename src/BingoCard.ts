import { Cell, SeededRandom } from './classes'

export const LINES = [
  [0, 1, 2, 3, 4], [5, 6, 7, 8, 9], [10, 11, 12, 13, 14],
  [15, 16, 17, 18, 19], [20, 21, 22, 23, 24],
  [0, 5, 10, 15, 20], [1, 6, 11, 16, 21], [2, 7, 12, 17, 22],
  [3, 8, 13, 18, 23], [4, 9, 14, 19, 24],
  [0, 6, 12, 18, 24], [4, 8, 12, 16, 20]
]

const CELL_COUNT = 25
const FREE_CELL_INDEX = 12
const FREE_CELL_COUNTER = 3

export default class BingoCard {
  readonly cells: Cell[]
  won = false
  private lineLevels = new Map<number, number>()

  constructor(seed: string, items: string[], selected: number[] = []) {
    const rng = new SeededRandom(seed)
    const shuffled = [...items]
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(rng.next() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
    }

    const selectedSet = new Set(selected)
    this.cells = Array.from({ length: CELL_COUNT }, (_, i) => {
      if (i === FREE_CELL_INDEX) {
        const free = new Cell('FREE SPACE')
        free.isFree = true
        free.counter = FREE_CELL_COUNTER
        return free
      }
      // fewer items than cells: fill the rest with random repeats
      const cell = new Cell(shuffled[i] ?? shuffled[Math.floor(rng.next() * shuffled.length)])
      if (selectedSet.has(i)) cell.counter = 1
      return cell
    })
  }

  get lineCount() {
    return this.lineLevels.size
  }

  // TODO level up: keep playing after the full card instead of ending the game
  toggle(index: number): number[][] {
    if (this.won) return []
    this.cells[index].counter += 1

    const completed: number[][] = []
    LINES.forEach((line, lineIndex) => {
      const level = this.lineLevels.get(lineIndex) ?? 0
      if (line.every(i => this.cells[i].counter > level)) {
        this.lineLevels.set(lineIndex, level + 1)
        completed.push(line)
      }
    })
    this.won = this.lineLevels.size === LINES.length
    return completed
  }

  selectedIndexes(): number[] {
    return this.cells.flatMap((cell, i) => cell.counter > 0 && !cell.isFree ? [i] : [])
  }
}
