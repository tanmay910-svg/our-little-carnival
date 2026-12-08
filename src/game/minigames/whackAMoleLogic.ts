export interface MoleHole {
  index: number
  kind: 'none' | 'mole' | 'golden' | 'heart'
  remaining: number
  maxDuration: number
}

export interface WhackAMoleState {
  phase: 'instructions' | 'playing' | 'results'
  timeLeft: number
  score: number
  hits: number
  combo: number
  spawnCooldown: number
  holes: MoleHole[]
  lastBanner: string
  ticketsAwarded: number
}

export function createWhackAMoleState(
  phase: 'instructions' | 'playing' = 'instructions',
): WhackAMoleState {
  return {
    phase,
    timeLeft: 30,
    score: 0,
    hits: 0,
    combo: 0,
    spawnCooldown: 0.05,
    holes: Array.from({ length: 9 }, (_, index) => ({
      index,
      kind: 'none',
      remaining: 0,
      maxDuration: 1,
    })),
    lastBanner: 'Tap popping carnival critters! Skip pink heart charms (+0)!',
    ticketsAwarded: 0,
  }
}

export function computeWhackTickets(score: number): number {
  return Math.min(26, 4 + Math.floor(Math.max(0, score) / 14))
}

export function stepWhackAMole(
  state: WhackAMoleState,
  delta: number,
  onFinish?: (tickets: number) => void,
): void {
  if (state.phase !== 'playing') return

  state.timeLeft = Math.max(0, state.timeLeft - delta)
  const progress = 1 - state.timeLeft / 30 // 0 -> 1 speed ramp
  const stayDuration = Math.max(0.62, 1.38 - progress * 0.65)
  const spawnRate = Math.max(0.32, 0.72 - progress * 0.36)

  for (const hole of state.holes) {
    if (hole.kind !== 'none') {
      hole.remaining -= delta
      if (hole.remaining <= 0) {
        if (hole.kind === 'mole' || hole.kind === 'golden') {
          state.combo = 0
        }
        hole.kind = 'none'
        hole.remaining = 0
      }
    }
  }

  state.spawnCooldown -= delta
  if (state.spawnCooldown <= 0) {
    state.spawnCooldown = spawnRate
    const empty = state.holes.filter((h) => h.kind === 'none')
    if (empty.length > 0) {
      const target = empty[Math.floor(Math.random() * empty.length)]
      const roll = Math.random()
      target.kind = roll < 0.18 ? 'golden' : roll < 0.3 ? 'heart' : 'mole'
      target.maxDuration = target.kind === 'golden' ? stayDuration * 0.8 : stayDuration
      target.remaining = target.maxDuration
    }
  }

  if (state.timeLeft <= 0) {
    state.phase = 'results'
    state.ticketsAwarded = computeWhackTickets(state.score)
    onFinish?.(state.ticketsAwarded)
  }
}

export function whackHole(
  state: WhackAMoleState,
  index: number,
  callbacks: { onHit?: () => void; onPenalty?: () => void },
): boolean {
  if (state.phase !== 'playing') return false
  const hole = state.holes[index]
  if (!hole || hole.kind === 'none') return false

  if (hole.kind === 'heart') {
    state.combo = 0
    state.score = Math.max(0, state.score - 5)
    state.lastBanner = 'Oops! Spared a Heart Charm (-5 pts)'
    hole.kind = 'none'
    callbacks.onPenalty?.()
    return true
  }

  state.hits += 1
  state.combo += 1
  const pts = hole.kind === 'golden' ? 25 + state.combo * 2 : 10 + state.combo * 2
  state.score += pts
  state.lastBanner =
    hole.kind === 'golden'
      ? `Golden Star Critter! +${pts} pts 🌟`
      : `Bonk! +${pts} pts (x${state.combo})`
  hole.kind = 'none'
  callbacks.onHit?.()
  return true
}
