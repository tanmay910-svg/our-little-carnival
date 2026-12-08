export interface BeanbagTarget {
  id: number
  x: number // -0.6 .. +0.6
  y: number // 0.35 .. 0.85
  radius: number
  points: number
  label: string
  color: string
}

export interface BeanbagState {
  phase: 'instructions' | 'playing' | 'results'
  bagsLeft: number
  score: number
  aimX: number
  power: number
  charging: boolean
  chargeDir: 1 | -1
  wind: number // slight horizontal drift
  activeBag: {
    x: number
    y: number
    vx: number
    vy: number
    progress: number
    landed: boolean
  } | null
  landedMarks: Array<{ x: number; y: number; color: string }>
  targets: BeanbagTarget[]
  lastBanner: string
  ticketsAwarded: number
}

export function createBeanbagState(
  phase: 'instructions' | 'playing' = 'instructions',
): BeanbagState {
  return {
    phase,
    bagsLeft: 8,
    score: 0,
    aimX: 0,
    power: 0.55,
    charging: false,
    chargeDir: 1,
    wind: (Math.random() - 0.5) * 0.14,
    activeBag: null,
    landedMarks: [],
    targets: [
      { id: 0, x: 0, y: 0.78, radius: 0.11, points: 50, label: '50', color: '#ffd59b' },
      { id: 1, x: -0.34, y: 0.62, radius: 0.14, points: 25, label: '25', color: '#f5a6d7' },
      { id: 2, x: 0.34, y: 0.62, radius: 0.14, points: 25, label: '25', color: '#c79cf5' },
      { id: 3, x: 0, y: 0.44, radius: 0.17, points: 10, label: '10', color: '#9ce2d0' },
    ],
    lastBanner: 'Aim with A/D or mouse, hold & release to land on a target!',
    ticketsAwarded: 0,
  }
}

export function computeBeanbagTickets(score: number): number {
  return Math.min(28, 4 + Math.floor(score / 15))
}

export function launchBeanbag(state: BeanbagState): boolean {
  if (state.phase !== 'playing' || state.bagsLeft <= 0 || state.activeBag) return false
  state.charging = false
  state.bagsLeft -= 1
  const destY = 0.28 + state.power * 0.64
  state.activeBag = {
    x: state.aimX * 0.35,
    y: 0.08,
    vx: (state.aimX * 0.75 + state.wind * 0.4) / 0.55,
    vy: (destY - 0.08) / 0.55,
    progress: 0,
    landed: false,
  }
  return true
}

export function stepBeanbag(
  state: BeanbagState,
  delta: number,
  callbacks: {
    onScore?: () => void
    onMiss?: () => void
    onFinish?: (tickets: number) => void
  },
): void {
  if (state.phase !== 'playing') return

  if (state.charging && !state.activeBag) {
    state.power += state.chargeDir * delta * 0.85
    if (state.power >= 1) {
      state.power = 1
      state.chargeDir = -1
    } else if (state.power <= 0.25) {
      state.power = 0.25
      state.chargeDir = 1
    }
  }

  if (state.activeBag) {
    const bag = state.activeBag
    bag.progress += delta / 0.55
    bag.x += bag.vx * delta
    bag.y += bag.vy * delta

    if (bag.progress >= 1) {
      // Evaluate target hit
      let bestHit: BeanbagTarget | null = null
      for (const t of state.targets) {
        const dist = Math.hypot(bag.x - t.x, bag.y - t.y)
        if (dist <= t.radius && (!bestHit || t.points > bestHit.points)) {
          bestHit = t
        }
      }
      if (bestHit) {
        state.score += bestHit.points
        state.landedMarks.push({ x: bag.x, y: bag.y, color: bestHit.color })
        state.lastBanner = `Direct hit on ${bestHit.points}-pt target! 🎯`
        callbacks.onScore?.()
      } else {
        state.landedMarks.push({ x: bag.x, y: bag.y, color: '#7a658f' })
        state.lastBanner = 'Off target—check the slight breeze!'
        callbacks.onMiss?.()
      }
      state.activeBag = null
      state.wind = (Math.random() - 0.5) * 0.14

      if (state.bagsLeft <= 0) {
        state.phase = 'results'
        state.ticketsAwarded = computeBeanbagTickets(state.score)
        callbacks.onFinish?.(state.ticketsAwarded)
      }
    }
  }
}
