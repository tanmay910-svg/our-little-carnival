export interface RingBottle {
  id: number
  /** Normalized X across booth (-0.75 .. +0.75) */
  x: number
  /** Normalized depth (0 = counter front, 1 = back wall) */
  depth: number
  points: number
  color: string
  ringed: boolean
  glowTimer: number
}

export interface ActiveRing {
  startX: number
  targetX: number
  targetDepth: number
  t: number
  duration: number
  spin: number
}

export interface LandedRing {
  x: number
  depth: number
  ringed: boolean
  color: string
}

export interface RingSparkle {
  x: number
  depth: number
  vx: number
  vy: number
  life: number
  maxLife: number
  color: string
}

export interface RingTossState {
  phase: 'instructions' | 'playing' | 'results'
  ringsLeft: number
  score: number
  ringers: number
  aimX: number
  charging: boolean
  chargePower: number
  chargeDir: 1 | -1
  bottles: RingBottle[]
  activeRing: ActiveRing | null
  landedRings: LandedRing[]
  sparkles: RingSparkle[]
  lastBanner: string
  ticketsAwarded: number
}

export function createInitialBottles(): RingBottle[] {
  return [
    // Front row (10 pts)
    { id: 0, x: -0.52, depth: 0.34, points: 10, color: '#9de2d0', ringed: false, glowTimer: 0 },
    { id: 1, x: 0.0, depth: 0.34, points: 10, color: '#f5a6d7', ringed: false, glowTimer: 0 },
    { id: 2, x: 0.52, depth: 0.34, points: 10, color: '#9de2d0', ringed: false, glowTimer: 0 },
    // Middle row (20 pts)
    { id: 3, x: -0.36, depth: 0.58, points: 20, color: '#c79cf5', ringed: false, glowTimer: 0 },
    { id: 4, x: 0.36, depth: 0.58, points: 20, color: '#c79cf5', ringed: false, glowTimer: 0 },
    { id: 5, x: 0.0, depth: 0.54, points: 25, color: '#f5a6d7', ringed: false, glowTimer: 0 },
    // Back row (35-50 pts)
    { id: 6, x: -0.5, depth: 0.8, points: 35, color: '#ffd59b', ringed: false, glowTimer: 0 },
    { id: 7, x: 0.0, depth: 0.84, points: 50, color: '#ffe5a3', ringed: false, glowTimer: 0 },
    { id: 8, x: 0.5, depth: 0.8, points: 35, color: '#ffd59b', ringed: false, glowTimer: 0 },
  ]
}

export function createRingTossState(phase: 'instructions' | 'playing' = 'instructions'): RingTossState {
  return {
    phase,
    ringsLeft: 8,
    score: 0,
    ringers: 0,
    aimX: 0,
    charging: false,
    chargePower: 0.45,
    chargeDir: 1,
    bottles: createInitialBottles(),
    activeRing: null,
    landedRings: [],
    sparkles: [],
    lastBanner: 'Hold & release to toss a ring!',
    ticketsAwarded: 0,
  }
}

export function computeRingTossTickets(score: number, ringers: number): {
  tickets: number
  tier: string
} {
  if (score >= 120) return { tickets: 35, tier: 'Starlight Champion!' }
  if (score >= 70) return { tickets: 22, tier: 'Silver Ringer!' }
  if (score >= 30) return { tickets: 14, tier: 'Warm Winner!' }
  if (ringers >= 1) return { tickets: 8, tier: 'Nice Aim!' }
  return { tickets: 4, tier: 'Carnival Effort Bonus' }
}

export function launchRing(state: RingTossState): boolean {
  if (state.phase !== 'playing' || state.activeRing || state.ringsLeft <= 0) {
    return false
  }
  const targetDepth = 0.22 + state.chargePower * 0.72
  state.activeRing = {
    startX: state.aimX * 0.35,
    targetX: state.aimX,
    targetDepth,
    t: 0,
    duration: 0.56,
    spin: 0,
  }
  state.ringsLeft -= 1
  state.charging = false
  return true
}

export function stepRingToss(
  state: RingTossState,
  delta: number,
  callbacks?: {
    onRinger?: (points: number) => void
    onMiss?: () => void
    onFinish?: (tickets: number) => void
  },
): void {
  // Update bottle highlight timers
  for (const b of state.bottles) {
    if (b.glowTimer > 0) b.glowTimer = Math.max(0, b.glowTimer - delta)
  }

  // Update sparkles
  for (let i = state.sparkles.length - 1; i >= 0; i--) {
    const sp = state.sparkles[i]
    sp.life += delta
    sp.x += sp.vx * delta
    sp.depth += sp.vy * delta
    if (sp.life >= sp.maxLife) {
      state.sparkles.splice(i, 1)
    }
  }

  if (state.phase !== 'playing') return

  // Oscillate power meter while charging
  if (state.charging && !state.activeRing) {
    state.chargePower += state.chargeDir * delta * 1.15
    if (state.chargePower >= 1) {
      state.chargePower = 1
      state.chargeDir = -1
    } else if (state.chargePower <= 0.08) {
      state.chargePower = 0.08
      state.chargeDir = 1
    }
  }

  // Advance flying ring
  if (state.activeRing) {
    const ring = state.activeRing
    ring.t += delta / ring.duration
    ring.spin += delta * 11

    if (ring.t >= 1) {
      // Check bottle landing collision
      let hitBottle: RingBottle | null = null
      let rimClink = false
      let bestDist = Infinity

      for (const b of state.bottles) {
        if (b.ringed) continue
        const dx = ring.targetX - b.x
        const dz = ring.targetDepth - b.depth
        const dist = Math.hypot(dx, dz)
        if (dist <= 0.115 && dist < bestDist) {
          bestDist = dist
          hitBottle = b
        } else if (dist <= 0.175) {
          rimClink = true
        }
      }

      if (hitBottle) {
        hitBottle.ringed = true
        hitBottle.glowTimer = 1.4
        state.score += hitBottle.points
        state.ringers += 1
        state.lastBanner = `Ringer! +${hitBottle.points} pts ✨`
        state.landedRings.push({
          x: hitBottle.x,
          depth: hitBottle.depth,
          ringed: true,
          color: '#ffd59b',
        })
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2
          state.sparkles.push({
            x: hitBottle.x,
            depth: hitBottle.depth,
            vx: Math.cos(a) * 0.45,
            vy: Math.sin(a) * 0.28,
            life: 0,
            maxLife: 0.65,
            color: i % 2 === 0 ? '#ffd59b' : '#f5a6d7',
          })
        }
        callbacks?.onRinger?.(hitBottle.points)
      } else {
        const bounceX = rimClink ? ring.targetX + (ring.targetX >= 0 ? 0.09 : -0.09) : ring.targetX
        state.lastBanner = rimClink ? 'Ooh, rim clink! Almost!' : 'Missed—adjust aim or power!'
        state.landedRings.push({
          x: bounceX,
          depth: Math.min(0.95, ring.targetDepth + (rimClink ? 0.05 : 0)),
          ringed: false,
          color: '#e5a6d7',
        })
        callbacks?.onMiss?.()
      }

      state.activeRing = null

      // End game if all rings thrown or all bottles ringed
      const allRinged = state.bottles.every((b) => b.ringed)
      if (state.ringsLeft <= 0 || allRinged) {
        if (allRinged && state.ringsLeft > 0) {
          state.score += state.ringsLeft * 15
        }
        const payout = computeRingTossTickets(state.score, state.ringers)
        state.ticketsAwarded = payout.tickets
        state.phase = 'results'
        callbacks?.onFinish?.(payout.tickets)
      }
    }
  }
}
