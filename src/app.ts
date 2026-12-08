import BingoCard from './BingoCard'
import GameView from './GameView'
import { initTheme } from './theme'

const defaultItems = [
  'Tourelles', 'cacanecdote', 'funka s\'emballe au cast', 'blague de tkl', 'clip de zeratool',
  'y joue kan clem', 'famélique', 'ça parle pas de la game', 'ça parle de la game', 'LOULOU!', 'move dinguerie', 'cheese', 'camping', 'balance whine',
  'aligulac mentionné', 'n\'a pas check liquipedia', 'le chat parle pas de la game', 'chat endormis', 'chat spam', 'sub hype', 'big donation', 'big brain move', 'supply block',
  'doom drop', 'les casteurs se font troll', 'les casteurs trollent le chat', 'le chat dit un truc bête', 'le chat dit un truc intelligent',
  'c\'est une rediff ?', 'copy pasta', 'star dans le chat', 'pov', 'gg', 'BM!', 'Nuke', 'Recall', 'O7', 'distru', 'split', 'recall',
  'pull the boys', 'hype train', 'tchou tchou', '3 libé c\'est GG', 'mental brabouf', 'casteurs en pls',
  'Build SCV', 'Construct Barracks', 'Train Marines',
  'Build Supply Depot', 'Upgrade Infantry',
  'Research Stim Pack', 'Deploy Bunker', 'Call Down MULE',
  'Construct Factory', 'Build Siege Tank', 'Train Medivac',
  'Orbital Command', 'Engineering Bay',
  'Ghost Academy', 'Nuclear Silo', 'Battlecruiser', 'Viking Fighter',
  'Marauder Squad', 'Reaper Unit', 'Hellion Patrol', 'Thor Mech',
  'Banshee Stealth', 'Raven Drone', 'Sensor Tower', 'Planetary Fortress',
  'Macro Hatch', 'Spawn Larva', 'Mutate Zergling', 'Overlord Scout',
  'Creep Spread', 'Hydralisk Den', 'Spire Evolution', 'Ultralisk Cavern',
  'Infestor Pit', 'Nydus Network', 'Spine Crawler', 'Spore Crawler',
  'Queen Inject', 'Baneling Nest', 'Roach Warren', 'Corruptor Flock',
  'Brood Lord', 'Viper Ability', 'Swarm Host', 'Lurker Den',
  'Probe Warp', 'Pylon Power', 'Gateway Train', 'Cybernetics Core',
  'Stalker Blink', 'Zealot Charge', 'Sentry Shield', 'Phoenix Lift',
  'Void Ray Beam', 'Carrier Fleet', 'Colossus March', 'Immortal Guard',
  'High Templar', 'Dark Templar', 'Archon Merge', 'Observer Scout',
  'Warp Prism', 'Robotics Bay', 'Templar Archives', 'Fleet Beacon',
  'Photon Cannon', 'Shield Battery', 'Nexus Recall', 'Chrono Boost'
]
function getDataFromURL(): { seed: string, selected: number[] } {
  const params = new URL(window.location.href).searchParams
  const state = params.get('state')
  return {
    seed: params.get('seed') || String(Date.now()),
    selected: state ? state.split(',').map(i => Number.parseInt(i, 10)) : []
  }
}

function generateShareURL(card: BingoCard, seed: string): string {
  const params = new URLSearchParams()
  if (seed) params.set('seed', seed)
  const selected = card.selectedIndexes().join(',')
  if (selected) params.set('state', selected)
  return `${window.location.href.split('?')[0]}?${params.toString()}`
}

function bindSidebar(onWordList: (items: string[]) => void) {
  const sidebar = document.getElementById('wordSidebar')!
  const wordListArea = document.getElementById('wordListArea') as HTMLTextAreaElement
  wordListArea.value = defaultItems.join('\n')

  document.getElementById('openSidebarBtn')!.addEventListener('click', () => {
    sidebar.classList.add('is-open')
  })
  document.getElementById('closeSidebarBtn')!.addEventListener('click', () => {
    sidebar.classList.remove('is-open')
  })
  document.getElementById('validateWordList')!.addEventListener('click', () => {
    const items = wordListArea.value.split('\n').map(e => e.trim()).filter(Boolean)
    if (items.length === 0) return
    onWordList(items)
    sidebar.classList.remove('is-open')
  })
}

function bindShare(getShareURL: () => string) {
  const shareUrlContainer = document.getElementById('shareUrlContainer')!
  const shareUrlInput = document.getElementById('shareUrlInput') as HTMLInputElement
  const copyUrlBtn = document.getElementById('copyUrlBtn')!
  const copyLabel = copyUrlBtn.textContent
  let copyTimer: ReturnType<typeof setTimeout>

  document.getElementById('shareBtn')!.addEventListener('click', () => {
    shareUrlInput.value = getShareURL()
    shareUrlContainer.classList.remove('hidden')
    shareUrlInput.select()
  })

  copyUrlBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(shareUrlInput.value)
    } catch (err) {
      console.error('Failed to copy URL:', err)
      alert('Impossible de copier le lien')
      return
    }
    copyUrlBtn.textContent = 'Copié !'
    copyUrlBtn.classList.add('btn-done')
    clearTimeout(copyTimer)
    copyTimer = setTimeout(() => {
      copyUrlBtn.textContent = copyLabel
      copyUrlBtn.classList.remove('btn-done')
    }, 2000)
  })
}

window.addEventListener('DOMContentLoaded', () => {
  initTheme(document.getElementById('themeSelect') as HTMLSelectElement)
  const config = getDataFromURL()
  const seedInput = document.getElementById('seedInput') as HTMLInputElement
  seedInput.value = config.seed

  let items = defaultItems
  let card: BingoCard
  const view = new GameView((index) => {
    const completedLines = card.toggle(index)
    view.update(card, index, completedLines)
  })
  const startGame = (seed: string, selected: number[] = []) => {
    card = new BingoCard(seed, items, selected)
    view.reset(card)
  }
  const startNewGame = () => startGame(seedInput.value.trim())

  startGame(config.seed, config.selected)

  document.getElementById('newGameBtn')!.addEventListener('click', startNewGame)
  document.getElementById('victoryNewGameBtn')!.addEventListener('click', startNewGame)
  seedInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') startNewGame()
  })
  bindSidebar(newItems => items = newItems)
  bindShare(() => generateShareURL(card, seedInput.value))
})
