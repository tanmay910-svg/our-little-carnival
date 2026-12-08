export interface DuckItem {
  id: number
  label: number
  x: number
  y: number
  vx: number
  vy: number
  color: string
  picked: boolean
  rewardTickets: number
  outcomeLabel: string
}

export interface DuckPondState {
  phase: 'instructions' | 'playing' | 'results'
  picksLeft: number
  totalTickets: number
  ducks: DuckItem[]
  lastBanner: string
}

const OUTCOMES: Array<{ tickets: number; label: string }> = [
  { tickets: 12, label: 'Golden Star Duck! 🌟 (+12 🎟️)' },
  { tickets: 9, label: 'Lucky Crown Duck! 👑 (+9 🎟️)' },
  { tickets: 7, label: 'Rose-Petal Duck! 🌹 (+7 🎟️)' },
  { tickets: 6, label: 'Pastel Bow Duck! 🎀 (+6 🎟️)' },
  { tickets: 5, label: 'Caramel Pop Duck! 🍿 (+5 🎟️)' },
  { tickets: 5, label: 'Starlight Duck! ✨ (+5 🎟️)' },
  { tickets: 4, label: 'Sweet Pond Duck! 🦆 (+4 🎟️)' },
  { tickets: 8, label: 'Midnight Moon Duck! 🌙 (+8 🎟️)' },
]

export function createDuckPondState(
  phase: 'instructions' | 'playing' = 'instructions',
): DuckPondState {
  // Deterministic-friendly shuffle using Math.random at runtime
  const pool = [...OUTCOMES].sort(() => Math.random() - 0.5)
  const colors = ['#ffe175', '#ffc9e3', '#d5baff', '#ffe175', '#a9ebff', '#ffe175', '#ffd296', '#ffe175']
  const ducks: DuckItem[] = Array.from({ length: 8 }, (_, i) => {
    const col = i % 4
    const row = Math.floor(i / 4)
    return {
      id: i,
      label: i + 1,
      x: 115 + col * 145,
      y: 125 + row * 130,
      vx: (i % 2 === 0 ? 1 : -1) * (24 + (i % 3) * 8),
      vy: (i % 3 === 0 ? 1 : -1) * (16 + (i % 2) * 8),
      color: colors[i],
      picked: false,
      rewardTickets: pool[i].tickets,
      outcomeLabel: pool[i].label,
    }
  })

  return {
    phase,
    picksLeft: 3,
    totalTickets: 0,
    ducks,
    lastBanner: 'Click 3 drifting ducks to reveal their prizes!',
  }
}

export function stepDuckPond(state: DuckPondState, delta: number): void {
  if (state.phase !== 'playing') return
  for (const d of state.ducks) {
    if (d.picked) continue
    d.x += d.vx * delta
    d.y += d.vy * delta
    if (d.x < 70 || d.x > 610) d.vx *= -1
    if (d.y < 85 || d.y > 325) d.vy *= -1
    d.x = Math.max(70, Math.min(610, d.x))
    d.y = Math.max(85, Math.min(325, d.y))
  }
}

export function pickDuckAt(
  state: DuckPondState,
  duckId: number,
  onReveal?: (duck: DuckItem) => void,
  onFinish?: (totalTickets: number) => void,
): boolean {
  if (state.phase !== 'playing' || state.picksLeft <= 0) return false
  const duck = state.ducks.find((d) => d.id === duckId && !d.picked)
  if (!duck) return false

  duck.picked = true
  state.picksLeft -= 1
  state.totalTickets += duck.rewardTickets
  state.lastBanner = `Duck #${duck.label}: ${duck.outcomeLabel}`
  onReveal?.(duck)

  if (state.picksLeft <= 0) {
    state.phase = 'results'
    onFinish?.(state.totalTickets)
  }
  return true
}
