import BingoCard from './BingoCard'
import { Cell } from './classes'
import Fireworks from './ux-logic/Fireworks'

export default class GameView {
  private grid = document.getElementById('bingoGrid')!
  private linesCount = document.getElementById('linesCount')!
  private gameStatus = document.getElementById('gameStatus')!
  private successMessage = document.getElementById('successMessage')!
  private victoryScreen = document.getElementById('victoryScreen')!
  private cellElements: HTMLElement[] = []
  private timers = new Set<ReturnType<typeof setTimeout>>()
  private lineToast = document.getElementById('lineToast')!
  private lineToastSub = document.getElementById('lineToastSub')!
  private fireworks = new Fireworks()
  private messageTimer?: ReturnType<typeof setTimeout>

  constructor(onCellClick: (index: number) => void) {
    this.grid.addEventListener('click', (e) => {
      const index = this.cellElements.indexOf((e.target as Element).closest<HTMLElement>('.bingo-cell')!)
      if (index >= 0) onCellClick(index)
    })
  }

  reset(card: BingoCard) {
    this.timers.forEach(clearTimeout)
    this.timers.clear()
    clearTimeout(this.messageTimer)
    this.fireworks.clear()
    this.successMessage.classList.add('hidden')
    this.victoryScreen.style.display = 'none'
    document.body.style.overflow = ''

    this.cellElements = card.cells.map((cell) => {
      const element = document.createElement('div')
      element.className = 'bingo-cell'
      if (cell.isFree) element.classList.add('free')
      this.renderCell(element, cell)
      return element
    })
    this.grid.replaceChildren(...this.cellElements)
    this.renderStatus(card)
  }

  update(card: BingoCard, index: number, completedLines: number[][]) {
    const element = this.cellElements[index]
    this.renderCell(element, card.cells[index])
    element.classList.add('glow-click')
    element.addEventListener('animationend', () => element.classList.remove('glow-click'), { once: true })

    completedLines.forEach(line => this.animateLine(line))
    if (completedLines.length > 0) this.celebrateLines(completedLines, card)
    if (card.won) this.schedule(() => this.showVictory(), 1800)
    this.renderStatus(card)
  }

  private renderCell(element: HTMLElement, cell: Cell) {
    element.classList.toggle('selected', cell.counter > 0)
    element.replaceChildren(cell.text)
    if (cell.counter > 1 && !cell.isFree) {
      const count = document.createElement('span')
      count.className = 'count'
      count.textContent = `×${cell.counter}`
      element.append(count)
    }
  }

  private renderStatus(card: BingoCard) {
    let status = 'EN COURS'
    let state = 'active'
    if (card.won) {
      status = 'GG !'
      state = 'victory'
    } else if (card.lineCount > 0) {
      status = 'LIGNES !'
      state = 'lines'
    }
    this.linesCount.textContent = String(card.lineCount)
    this.gameStatus.textContent = status
    this.gameStatus.dataset.state = state
  }

  private animateLine(line: number[]) {
    line.forEach((cellIndex, i) => {
      const cell = this.cellElements[cellIndex]
      cell.style.setProperty('--wave-delay', `${i * 0.08}s`)
      cell.classList.add('winning')
      const effect = document.createElement('div')
      effect.className = 'line-complete-effect'
      effect.style.animationDelay = `${i * 0.08}s`
      cell.appendChild(effect)
      this.schedule(() => effect.remove(), 1200)
    })
    this.schedule(() => line.forEach(i => this.cellElements[i].classList.remove('winning')), 2000)
  }

  private celebrateLines(lines: number[][], card: BingoCard) {
    this.lineToast.textContent = lines.length > 1 ? `${lines.length} LIGNES !` : 'LIGNE COMPLÈTE !'
    this.lineToastSub.textContent = card.won ? 'GRILLE TERMINÉE' : `Lignes : ${card.lineCount}`
    clearTimeout(this.messageTimer)
    this.successMessage.classList.add('hidden')
    void this.successMessage.offsetWidth
    this.successMessage.classList.remove('hidden')
    this.messageTimer = setTimeout(() => this.successMessage.classList.add('hidden'), 1900)

    document.body.classList.remove('celebrating')
    void document.body.offsetWidth
    document.body.classList.add('celebrating')

    lines.forEach((line, n) => {
      const rects = line.map(i => this.cellElements[i].getBoundingClientRect())
      rects.forEach((r, i) => {
        this.schedule(() => this.fireworks.burst(r.left + r.width / 2, r.top + r.height / 2, 0.5), i * 80 + n * 150)
      })
    })
    this.fireworks.celebrate(1 + Math.min(lines.length, 3) * 0.3, 3 + lines.length * 2, 180)
  }

  private showVictory() {
    this.victoryScreen.style.display = 'block'
    this.fireworks.celebrate(1.6, 24, 250)
    document.body.style.overflow = 'hidden'
  }

  private schedule(fn: () => void, delay: number) {
    const id = setTimeout(() => {
      this.timers.delete(id)
      fn()
    }, delay)
    this.timers.add(id)
  }
}
