import { useEffect, useRef, useState } from 'react'
import { useGameStore } from '../../store/gameStore'
import { playSfx } from '../../systems/audio/sfx'
import {
  computeRingTossTickets,
  createRingTossState,
  launchRing,
  stepRingToss,
} from './ringTossLogic'

const CANVAS_W = 680
const CANVAS_H = 400

function projectToCanvas(normX: number, depth: number): { sx: number; sy: number; scale: number } {
  const scale = 1.0 - depth * 0.42
  const sx = CANVAS_W * 0.5 + normX * 260 * scale
  const sy = 340 - depth * 225
  return { sx, sy, scale }
}

export function RingTossGame() {
  const closeMiniGame = useGameStore((s) => s.closeMiniGame)
  const awardTickets = useGameStore((s) => s.awardTickets)

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const stateRef = useRef(createRingTossState('instructions'))
  const [hud, setHud] = useState({
    phase: 'instructions' as 'instructions' | 'playing' | 'results',
    ringsLeft: 8,
    score: 0,
    ringers: 0,
    banner: 'Hold & release to toss a ring!',
    ticketsAwarded: 0,
  })

  const syncHud = () => {
    const s = stateRef.current
    setHud({
      phase: s.phase,
      ringsLeft: s.ringsLeft,
      score: s.score,
      ringers: s.ringers,
      banner: s.lastBanner,
      ticketsAwarded: s.ticketsAwarded,
    })
  }

  const startOrReplay = () => {
    stateRef.current = createRingTossState('playing')
    syncHud()
  }

  useEffect(() => {
    let raf = 0
    let lastTime = performance.now()

    const onKeyDown = (e: KeyboardEvent) => {
      const s = stateRef.current
      if (s.phase !== 'playing') return
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        s.aimX = Math.max(-0.82, s.aimX - 0.08)
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        s.aimX = Math.min(0.82, s.aimX + 0.08)
      } else if (e.key === ' ' && !e.repeat && !s.activeRing) {
        e.preventDefault()
        s.charging = true
      }
    }

    const onKeyUp = (e: KeyboardEvent) => {
      const s = stateRef.current
      if (e.key === ' ' && s.charging) {
        if (launchRing(s)) {
          playSfx('toss')
          syncHud()
        }
      }
    }

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)

    const loop = (now: number) => {
      const delta = Math.min((now - lastTime) / 1000, 0.05)
      lastTime = now

      const s = stateRef.current
      const prevPhase = s.phase
      const prevRings = s.ringsLeft
      const prevScore = s.score

      stepRingToss(s, delta, {
        onRinger: () => playSfx('ringScore'),
        onMiss: () => playSfx('error'),
        onFinish: (tickets) => {
          awardTickets(tickets, 'Ring Toss Reward')
        },
      })

      if (prevPhase !== s.phase || prevRings !== s.ringsLeft || prevScore !== s.score) {
        syncHud()
      }

      const canvas = canvasRef.current
      if (canvas) {
        const ctx = canvas.getContext('2d')
        if (ctx) drawScene(ctx, s)
      }

      raf = requestAnimationFrame(loop)
    }

    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
    }
  }, [awardTickets])

  const updateAimFromPointer = (clientX: number) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const nx = ((clientX - rect.left) / rect.width) * 2 - 1
    stateRef.current.aimX = Math.max(-0.82, Math.min(0.82, nx * 1.15))
  }

  const tierInfo = computeRingTossTickets(hud.score, hud.ringers)

  return (
    <div className="minigame-backdrop" role="dialog" aria-modal="true" aria-label="Ring Toss Mini-Game">
      <div className="minigame-modal">
        <div className="minigame-header">
          <div>
            <div className="eyebrow">GAME STREET · CARNIVAL BOOTH</div>
            <h2>Starlight Ring Toss 🎯</h2>
          </div>
          <div className="minigame-stats">
            <span className="stat-pill">Rings: {hud.ringsLeft}</span>
            <span className="stat-pill gold">Score: {hud.score}</span>
            <button
              type="button"
              className="secondary-btn"
              onClick={() => closeMiniGame(hud.phase === 'results' ? hud.score : undefined)}
            >
              Exit Booth
            </button>
          </div>
        </div>

        <div className="minigame-stage-wrap">
          <canvas
            ref={canvasRef}
            width={CANVAS_W}
            height={CANVAS_H}
            className="minigame-canvas"
            onPointerMove={(e) => updateAimFromPointer(e.clientX)}
            onPointerDown={(e) => {
              updateAimFromPointer(e.clientX)
              const s = stateRef.current
              if (s.phase === 'playing' && !s.activeRing && s.ringsLeft > 0) {
                s.charging = true
              }
            }}
            onPointerUp={() => {
              const s = stateRef.current
              if (s.charging && launchRing(s)) {
                playSfx('toss')
                syncHud()
              }
            }}
          />

          {hud.phase === 'instructions' && (
            <div className="minigame-overlay-card">
              <h3>How to Play Ring Toss</h3>
              <p>
                Aim across the glowing bottle shelf with your mouse (or <kbd>A</kbd>/<kbd>D</kbd>).
                <strong> Hold click</strong> (or <kbd>Space</kbd>) to set throw distance, then release to toss!
              </p>
              <div className="legend-row">
                <span>Front Row: 10 pts</span>
                <span>Middle Row: 20–25 pts</span>
                <span>Back Gold Row: 35–50 pts</span>
              </div>
              <button type="button" className="primary-btn" onClick={startOrReplay}>
                Pick Up 8 Rings ✨
              </button>
            </div>
          )}

          {hud.phase === 'results' && (
            <div className="minigame-overlay-card">
              <div className="eyebrow">{hud.ringers > 0 ? 'ROUND COMPLETE' : 'NICE TRY!'}</div>
              <h3>{tierInfo.tier}</h3>
              <p>
                You landed <strong>{hud.ringers}</strong> ringer{hud.ringers === 1 ? '' : 's'} for{' '}
                <strong>{hud.score} points</strong> and earned{' '}
                <strong className="gold-text">+{hud.ticketsAwarded} Tickets 🎟️</strong>!
              </p>
              <div className="overlay-btn-row">
                <button type="button" className="primary-btn" onClick={startOrReplay}>
                  Play Again
                </button>
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={() => closeMiniGame(hud.score)}
                >
                  Back to Carnival
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="minigame-footer-bar">
          <span>{hud.banner}</span>
          <span>Tip: Back-row golden bottles score up to 50 pts each!</span>
        </div>
      </div>
    </div>
  )
}

function drawScene(ctx: CanvasRenderingContext2D, s: ReturnType<typeof createRingTossState>) {
  // Night booth backdrop
  const bg = ctx.createLinearGradient(0, 0, 0, CANVAS_H)
  bg.addColorStop(0, '#190f2b')
  bg.addColorStop(0.55, '#2b1947')
  bg.addColorStop(1, '#3b2458')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H)

  // Overhead fairy bulbs
  for (let i = 0; i < 11; i++) {
    const bx = 42 + i * 60
    const by = 22 + Math.sin((i / 10) * Math.PI) * 14
    ctx.fillStyle = i % 2 === 0 ? '#ffd59b' : '#f5a6d7'
    ctx.beginPath()
    ctx.arc(bx, by, 5, 0, Math.PI * 2)
    ctx.fill()
  }

  // Perspective velvet table surface
  ctx.fillStyle = '#472a61'
  ctx.beginPath()
  ctx.moveTo(120, 130)
  ctx.lineTo(560, 130)
  ctx.lineTo(665, 385)
  ctx.lineTo(15, 385)
  ctx.closePath()
  ctx.fill()
  ctx.strokeStyle = '#d9a4e655'
  ctx.lineWidth = 2
  ctx.stroke()

  // Aiming target reticle & trajectory arc
  if (s.phase === 'playing' && !s.activeRing) {
    const previewDepth = 0.22 + s.chargePower * 0.72
    const target = projectToCanvas(s.aimX, previewDepth)
    ctx.strokeStyle = s.charging ? '#ffd59b' : 'rgba(245, 166, 215, 0.75)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.ellipse(target.sx, target.sy, 22 * target.scale, 9 * target.scale, 0, 0, Math.PI * 2)
    ctx.stroke()

    // Dotted arc from thrower to reticle
    const start = projectToCanvas(s.aimX * 0.35, 0)
    ctx.fillStyle = 'rgba(255, 224, 170, 0.5)'
    for (let step = 1; step <= 7; step++) {
      const t = step / 8
      const px = start.sx + (target.sx - start.sx) * t
      const py = start.sy + (target.sy - start.sy) * t - Math.sin(t * Math.PI) * (55 + s.chargePower * 65)
      ctx.beginPath()
      ctx.arc(px, py, 2.5, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  // Sort bottles back-to-front by depth
  const sortedBottles = [...s.bottles].sort((a, b) => b.depth - a.depth)
  for (const b of sortedBottles) {
    const p = projectToCanvas(b.x, b.depth)
    const bh = 68 * p.scale
    const bw = 20 * p.scale

    // Bottle shadow
    ctx.fillStyle = 'rgba(12, 6, 22, 0.45)'
    ctx.beginPath()
    ctx.ellipse(p.sx, p.sy + 3, bw * 0.85, 6 * p.scale, 0, 0, Math.PI * 2)
    ctx.fill()

    // Bottle body
    ctx.fillStyle = b.color
    ctx.beginPath()
    ctx.roundRect(p.sx - bw * 0.5, p.sy - bh * 0.65, bw, bh * 0.65, 6 * p.scale)
    ctx.fill()

    // Bottle neck
    ctx.fillRect(p.sx - bw * 0.22, p.sy - bh, bw * 0.44, bh * 0.38)

    // Point badge
    ctx.fillStyle = '#1f1233'
    ctx.font = `700 ${Math.round(10 * p.scale)}px DM Sans, sans-serif`
    ctx.textAlign = 'center'
    ctx.fillText(`${b.points}`, p.sx, p.sy - bh * 0.26)

    if (b.ringed) {
      ctx.strokeStyle = '#ffd59b'
      ctx.lineWidth = 4 * p.scale
      ctx.beginPath()
      ctx.ellipse(p.sx, p.sy - bh * 0.68, 17 * p.scale, 7 * p.scale, 0, 0, Math.PI * 2)
      ctx.stroke()
    }
  }

  // Landed missed rings
  for (const lr of s.landedRings) {
    if (lr.ringed) continue
    const p = projectToCanvas(lr.x, lr.depth)
    ctx.strokeStyle = 'rgba(229, 166, 215, 0.65)'
    ctx.lineWidth = 3.5 * p.scale
    ctx.beginPath()
    ctx.ellipse(p.sx, p.sy, 17 * p.scale, 7 * p.scale, 0, 0, Math.PI * 2)
    ctx.stroke()
  }

  // Flying ring
  if (s.activeRing) {
    const r = s.activeRing
    const curX = r.startX + (r.targetX - r.startX) * r.t
    const curDepth = r.targetDepth * r.t
    const p = projectToCanvas(curX, curDepth)
    const arcY = Math.sin(r.t * Math.PI) * (75 + r.targetDepth * 70)
    ctx.strokeStyle = '#ffe2a6'
    ctx.lineWidth = 5 * p.scale
    ctx.beginPath()
    ctx.ellipse(
      p.sx,
      p.sy - arcY,
      21 * p.scale,
      (8 + Math.abs(Math.cos(r.spin)) * 5) * p.scale,
      0,
      0,
      Math.PI * 2,
    )
    ctx.stroke()
  }

  // Sparkles
  for (const sp of s.sparkles) {
    const p = projectToCanvas(sp.x, sp.depth)
    const alpha = 1 - sp.life / sp.maxLife
    ctx.fillStyle = sp.color
    ctx.globalAlpha = Math.max(0, alpha)
    ctx.beginPath()
    ctx.arc(p.sx, p.sy - 32 - sp.life * 35, 4, 0, Math.PI * 2)
    ctx.fill()
    ctx.globalAlpha = 1
  }

  // Power Meter Gauge on left side
  if (s.phase === 'playing') {
    ctx.fillStyle = 'rgba(18, 10, 32, 0.78)'
    ctx.beginPath()
    ctx.roundRect(18, 84, 24, 210, 12)
    ctx.fill()

    const fillH = s.chargePower * 194
    const grad = ctx.createLinearGradient(0, 286, 0, 92)
    grad.addColorStop(0, '#9ce2d0')
    grad.addColorStop(0.55, '#f5a6d7')
    grad.addColorStop(1, '#ffd59b')
    ctx.fillStyle = grad
    ctx.beginPath()
    ctx.roundRect(22, 286 - fillH, 16, fillH, 8)
    ctx.fill()
  }
}
