export interface BasketballState {
  phase: 'instructions' | 'playing' | 'results'
  timeLeft: number
  score: number
  madeShots: number
  attempts: number
  combo: number
  aimAngle: number // -0.65 .. +0.65
  power: number // 0.35 .. 1.0
  charging: boolean
  chargeDir: 1 | -1
  hoopX: number // -0.45 .. +0.45
  hoopDir: 1 | -1
  ball: {
    x: number
    y: number
    vx: number
    vy: number
    active: boolean
    scored: boolean
  } | null
  lastBanner: string
  ticketsAwarded: number
}

export function createBasketballState(
  phase: 'instructions' | 'playing' = 'instructions',
): BasketballState {
  return {
    phase,
    timeLeft: 35,
    score: 0,
    madeShots: 0,
    attempts: 0,
    combo: 0,
    aimAngle: 0,
    power: 0.68,
    charging: false,
    chargeDir: 1,
    hoopX: 0,
    hoopDir: 1,
    ball: null,
    lastBanner: 'Aim & hold Space / Shoot button to launch!',
    ticketsAwarded: 0,
  }
}

export function computeBasketballTickets(score: number): number {
  return Math.min(28, 4 + Math.floor(score / 12))
}

export function launchBasketball(state: BasketballState): boolean {
  if (state.phase !== 'playing' || state.ball?.active) return false
  state.charging = false
  state.attempts += 1
  const speed = 1.15 + state.power * 0.72
  state.ball = {
    x: state.aimAngle * 0.25,
    y: 0.12,
    vx: Math.sin(state.aimAngle) * speed * 0.85,
    vy: Math.cos(state.aimAngle) * speed,
    active: true,
    scored: false,
  }
  return true
}

export function stepBasketball(
  state: BasketballState,
  delta: number,
  callbacks: {
    onSwish?: () => void
    onMiss?: () => void
    onFinish?: (tickets: number) => void
  },
): void {
  if (state.phase !== 'playing') return

  state.timeLeft = Math.max(0, state.timeLeft - delta)

  // Moving backboard after first basket
  const hoopSpeed = state.madeShots >= 1 ? 0.38 : 0.14
  state.hoopX += state.hoopDir * hoopSpeed * delta
  if (state.hoopX > 0.48) {
    state.hoopX = 0.48
    state.hoopDir = -1
  } else if (state.hoopX < -0.48) {
    state.hoopX = -0.48
    state.hoopDir = 1
  }

  if (state.charging && !state.ball?.active) {
    state.power += state.chargeDir * delta * 0.95
    if (state.power >= 1) {
      state.power = 1
      state.chargeDir = -1
    } else if (state.power <= 0.35) {
      state.power = 0.35
      state.chargeDir = 1
    }
  }

  if (state.ball?.active) {
    const b = state.ball
    b.x += b.vx * delta
    b.y += b.vy * delta
    b.vy -= 1.38 * delta // Gravity pull toward hoop

    // Check hoop plane around y = 0.76 while descending
    if (!b.scored && b.vy < 0 && b.y <= 0.78 && b.y >= 0.62) {
      const dist = Math.abs(b.x - state.hoopX)
      if (dist <= 0.145) {
        b.scored = true
        state.madeShots += 1
        state.combo += 1
        const pts = dist <= 0.065 ? 15 + state.combo * 3 : 10 + state.combo * 2
        state.score += pts
        state.lastBanner =
          dist <= 0.065
            ? `Nothing but net! +${pts} pts (Combo x${state.combo}) 🔥`
            : `Clean basket! +${pts} pts 🏀`
        callbacks.onSwish?.()
      }
    }

    if (b.y <= 0.05 || Math.abs(b.x) > 1.05) {
      if (!b.scored) {
        state.combo = 0
        state.lastBanner = 'Off the rim—adjust aim & arc!'
        callbacks.onMiss?.()
      }
      state.ball = null
    }
  }

  if (state.timeLeft <= 0) {
    state.phase = 'results'
    state.ball = null
    state.ticketsAwarded = computeBasketballTickets(state.score)
    callbacks.onFinish?.(state.ticketsAwarded)
  }
}
