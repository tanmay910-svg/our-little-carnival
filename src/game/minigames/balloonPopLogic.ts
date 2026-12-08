export interface TargetBalloon {
  id: number
  x: number
  y: number
  vx: number
  bobPhase: number
  radius: number
  points: number
  timeBonus: number
  color: string
  kind: 'standard' | 'swift' | 'golden'
}

export interface PopParticle {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  maxLife: number
  color: string
}

export interface ScorePopup {
  x: number
  y: number
  text: string
  color: string
  life: number
}

export interface BalloonPopState {
  phase: 'instructions' | 'playing' | 'results'
  timeLeft: number
  score: number
  poppedCount: number
  streak: number
  bestStreak: number
  nextBalloonId: number
  balloons: TargetBalloon[]
  particles: PopParticle[]
  popups: ScorePopup[]
  cursor: { x: number; y: number }
  dartFlash: { x: number; y: number; life: number } | null
  ticketsAwarded: number
}

const BOARD_W = 680
const BOARD_H = 400
const STANDARD_COLORS = ['#f5a6d7', '#c79cf5', '#ffafc8', '#dfbdff']

function spawnBalloon(id: number): TargetBalloon {
  const roll = Math.random()
  const kind: TargetBalloon['kind'] =
    roll > 0.84 ? 'golden' : roll > 0.58 ? 'swift' : 'standard'

  const radius = kind === 'golden' ? 21 : kind === 'swift' ? 24 : 28
  const x = 68 + Math.random() * (BOARD_W - 136)
  const y = 78 + Math.random() * (BOARD_H - 160)
  const baseSpeed = kind === 'golden' ? 95 : kind === 'swift' ? 78 : 40
  const vx = (Math.random() < 0.5 ? -1 : 1) * baseSpeed

  return {
    id,
    x,
    y,
    vx,
    bobPhase: Math.random() * Math.PI * 2,
    radius,
    points: kind === 'golden' ? 40 : kind === 'swift' ? 20 : 10,
    timeBonus: kind === 'golden' ? 2 : 0,
    color:
      kind === 'golden'
        ? '#ffd59b'
        : kind === 'swift'
          ? '#9ce2d0'
          : STANDARD_COLORS[id % STANDARD_COLORS.length],
    kind,
  }
}

export function createBalloonPopState(
  phase: 'instructions' | 'playing' = 'instructions',
): BalloonPopState {
  const balloons: TargetBalloon[] = []
  let id = 1
  for (let i = 0; i < 9; i++) {
    balloons.push(spawnBalloon(id++))
  }
  return {
    phase,
    timeLeft: 30,
    score: 0,
    poppedCount: 0,
    streak: 0,
    bestStreak: 0,
    nextBalloonId: id,
    balloons,
    particles: [],
    popups: [],
    cursor: { x: BOARD_W / 2, y: BOARD_H / 2 },
    dartFlash: null,
    ticketsAwarded: 0,
  }
}

export function computeBalloonPopTickets(score: number, poppedCount: number): number {
  if (poppedCount === 0) return 3
  return Math.min(45, Math.max(6, Math.round(score / 12)))
}

export function shootBalloonBoard(
  state: BalloonPopState,
  x: number,
  y: number,
  callbacks?: {
    onPop?: (points: number, isGolden: boolean) => void
    onMiss?: () => void
  },
): boolean {
  if (state.phase !== 'playing') return false
  state.dartFlash = { x, y, life: 0.16 }

  // Check top-most balloon hit
  for (let i = state.balloons.length - 1; i >= 0; i--) {
    const b = state.balloons[i]
    const dx = x - b.x
    const dy = y - b.y
    if (dx * dx + dy * dy <= (b.radius + 6) * (b.radius + 6)) {
      state.balloons.splice(i, 1)
      state.poppedCount += 1
      state.streak += 1
      state.bestStreak = Math.max(state.bestStreak, state.streak)
      const mult = state.streak >= 5 ? 3 : state.streak >= 3 ? 2 : 1
      const pts = b.points * mult
      state.score += pts
      if (b.timeBonus > 0) {
        state.timeLeft = Math.min(35, state.timeLeft + b.timeBonus)
      }

      state.popups.push({
        x: b.x,
        y: b.y - 12,
        text: b.timeBonus > 0 ? `+${pts} (+2s!)` : mult > 1 ? `+${pts} x${mult}` : `+${pts}`,
        color: b.color,
        life: 0,
      })

      for (let p = 0; p < 12; p++) {
        const a = (p / 12) * Math.PI * 2
        const spd = 70 + Math.random() * 85
        state.particles.push({
          x: b.x,
          y: b.y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          life: 0,
          maxLife: 0.48,
          color: b.color,
        })
      }

      // Replenish immediately so board stays lively
      state.balloons.push(spawnBalloon(state.nextBalloonId++))
      callbacks?.onPop?.(pts, b.kind === 'golden')
      return true
    }
  }

  state.streak = 0
  state.popups.push({
    x,
    y: y - 8,
    text: 'Miss!',
    color: '#a995bf',
    life: 0,
  })
  callbacks?.onMiss?.()
  return false
}

export function stepBalloonPop(
  state: BalloonPopState,
  delta: number,
  elapsed: number,
  callbacks?: {
    onFinish?: (tickets: number) => void
  },
): void {
  // Particles
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const pt = state.particles[i]
    pt.life += delta
    pt.x += pt.vx * delta
    pt.y += pt.vy * delta
    pt.vy += 190 * delta
    if (pt.life >= pt.maxLife) state.particles.splice(i, 1)
  }

  // Floating popups
  for (let i = state.popups.length - 1; i >= 0; i--) {
    const pop = state.popups[i]
    pop.life += delta
    pop.y -= 34 * delta
    if (pop.life >= 0.75) state.popups.splice(i, 1)
  }

  if (state.dartFlash) {
    state.dartFlash.life -= delta
    if (state.dartFlash.life <= 0) state.dartFlash = null
  }

  if (state.phase !== 'playing') return

  state.timeLeft = Math.max(0, state.timeLeft - delta)

  for (const b of state.balloons) {
    b.x += b.vx * delta
    b.y += Math.sin(elapsed * 2.5 + b.bobPhase) * 22 * delta
    if (b.x < 56) {
      b.x = 56
      b.vx = Math.abs(b.vx)
    } else if (b.x > BOARD_W - 56) {
      b.x = BOARD_W - 56
      b.vx = -Math.abs(b.vx)
    }
    b.y = Math.max(66, Math.min(BOARD_H - 72, b.y))
  }

  if (state.timeLeft <= 0) {
    state.ticketsAwarded = computeBalloonPopTickets(state.score, state.poppedCount)
    state.phase = 'results'
    callbacks?.onFinish?.(state.ticketsAwarded)
  }
}
