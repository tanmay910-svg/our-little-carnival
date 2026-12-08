import { useEffect, useRef, useState } from 'react'
import { useGameStore } from '../../store/gameStore'
import { playSfx } from '../../systems/audio/sfx'
import {
  createBasketballState,
  launchBasketball,
  stepBasketball,
} from './basketballLogic'

const CANVAS_W = 680
const CANVAS_H = 400

export function BasketballGame() {
  const closeMiniGame = useGameStore((s) => s.closeMiniGame)
  const awardTickets = useGameStore((s) => s.awardTickets)

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const stateRef = useRef(createBasketballState('instructions'))
  const [hud, setHud] = useState({
    phase: 'instructions' as 'instructions' | 'playing' | 'results',
    timeLeft: 35,
    score: 0,
    madeShots: 0,
    combo: 0,
    banner: 'Aim & hold click (or Space) to shoot!',
    ticketsAwarded: 0,
  })

  const syncHud = () => {
    const s = stateRef.current
    setHud({
      phase: s.phase,
      timeLeft: Math.ceil(s.timeLeft),
      score: s.score,
      madeShots: s.madeShots,
      combo: s.combo,
      banner: s.lastBanner,
      ticketsAwarded: s.ticketsAwarded,
    })
  }

  const startOrReplay = () => {
    stateRef.current = createBasketballState('playing')
    syncHud()
  }

  useEffect(() => {
    let raf = 0
    let lastTime = performance.now()

    const onKeyDown = (e: KeyboardEvent) => {
      const s = stateRef.current
      if (s.phase !== 'playing') return
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        s.aimAngle = Math.max(-0.62, s.aimAngle - 0.08)
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        s.aimAngle = Math.min(0.62, s.aimAngle + 0.08)
      } else if (e.key === ' ' && !e.repeat && !s.ball?.active) {
        e.preventDefault()
        s.charging = true
      }
    }

    const onKeyUp = (e: KeyboardEvent) => {
      const s = stateRef.current
      if (e.key === ' ' && s.charging) {
        if (launchBasketball(s)) {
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
      const prevTime = Math.ceil(s.timeLeft)
      const prevScore = s.score
      const prevPhase = s.phase

      stepBasketball(s, delta, {
        onSwish: () => playSfx('swish'),
        onMiss: () => playSfx('error'),
        onFinish: (tickets) => awardTickets(tickets, 'Basketball Challenge Reward'),
      })

      if (Math.ceil(s.timeLeft) !== prevTime || s.score !== prevScore || s.phase !== prevPhase) {
        syncHud()
      }

      const ctx = canvasRef.current?.getContext('2d')
      if (ctx) drawBasketball(ctx, s)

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
    stateRef.current.aimAngle = Math.max(-0.62, Math.min(0.62, nx * 0.65))
  }

  return (
    <div className="minigame-backdrop" role="dialog" aria-modal="true" aria-label="Basketball Challenge">
      <div className="minigame-modal">
        <div className="minigame-header">
          <div>
            <div className="eyebrow">GAMES STREET · CARNIVAL COURT</div>
            <h2>Starlight Basketball Challenge 🏀</h2>
          </div>
          <div className="minigame-stats">
            <span className="stat-pill">⏱ {hud.timeLeft}s</span>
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
              if (s.phase === 'playing' && !s.ball?.active) {
                s.charging = true
              }
            }}
            onPointerUp={() => {
              const s = stateRef.current
              if (s.charging && launchBasketball(s)) {
                playSfx('toss')
                syncHud()
              }
            }}
          />

          {hud.phase === 'instructions' && (
            <div className="minigame-overlay-card">
              <h3>How to Play Hoop Shot</h3>
              <p>
                Aim left or right with your mouse (or <kbd>A</kbd>/<kbd>D</kbd>).{' '}
                <strong>Hold click</strong> (or <kbd>Space</kbd>) to charge arc power, then release to
                sink baskets before the 35s clock ends!
              </p>
              <div className="legend-row">
                <span>Rim Shot: 10+ pts</span>
                <span>Clean Swish: 15+ pts</span>
                <span>Combo Multiplier!</span>
              </div>
              <button type="button" className="primary-btn" onClick={startOrReplay}>
                Step Up to the Court 🏀
              </button>
            </div>
          )}

          {hud.phase === 'results' && (
            <div className="minigame-overlay-card">
              <div className="eyebrow">BUZZER SOUNDED</div>
              <h3>{hud.madeShots >= 4 ? 'Sharpshooter Champion!' : 'Great Effort!'}</h3>
              <p>
                You sank <strong>{hud.madeShots}</strong> basket{hud.madeShots === 1 ? '' : 's'} for{' '}
                <strong>{hud.score} points</strong> and won{' '}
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
          <span>Baskets: {hud.madeShots} · Combo: x{hud.combo}</span>
        </div>
      </div>
    </div>
  )
}

function drawBasketball(ctx: CanvasRenderingContext2D, s: ReturnType<typeof createBasketballState>) {
  const bg = ctx.createLinearGradient(0, 0, 0, CANVAS_H)
  bg.addColorStop(0, '#18102b')
  bg.addColorStop(1, '#2b1942')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H)

  const hx = CANVAS_W * 0.5 + s.hoopX * 260
  const hy = 105

  // Backboard
  ctx.fillStyle = 'rgba(255, 245, 240, 0.9)'
  ctx.beginPath()
  ctx.roundRect(hx - 62, hy - 58, 124, 72, 8)
  ctx.fill()
  ctx.strokeStyle = '#ff96b8'
  ctx.lineWidth = 3
  ctx.strokeRect(hx - 26, hy - 34, 52, 34)

  // Rim & Net
  ctx.strokeStyle = '#ff7b3b'
  ctx.lineWidth = 6
  ctx.beginPath()
  ctx.ellipse(hx, hy + 10, 32, 8, 0, 0, Math.PI * 2)
  ctx.stroke()

  ctx.strokeStyle = 'rgba(255, 240, 230, 0.7)'
  ctx.lineWidth = 2
  for (let i = -24; i <= 24; i += 12) {
    ctx.beginPath()
    ctx.moveTo(hx + i, hy + 12)
    ctx.lineTo(hx + i * 0.65, hy + 44)
    ctx.stroke()
  }

  // Aim arc dots
  if (s.phase === 'playing' && !s.ball?.active) {
    const startX = CANVAS_W * 0.5 + s.aimAngle * 65
    const startY = 345
    const speed = 1.15 + s.power * 0.72
    const vx = Math.sin(s.aimAngle) * speed * 0.85
    const vy = Math.cos(s.aimAngle) * speed
    ctx.fillStyle = s.charging ? '#ffd59b' : 'rgba(255, 195, 140, 0.55)'
    for (let i = 1; i <= 9; i++) {
      const t = i * 0.095
      const px = startX + vx * t * 260
      const py = startY - (vy * t - 0.69 * t * t) * 320
      ctx.beginPath()
      ctx.arc(px, py, 3, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  // Ball
  const bx = s.ball ? CANVAS_W * 0.5 + s.ball.x * 260 : CANVAS_W * 0.5 + s.aimAngle * 65
  const by = s.ball ? 385 - s.ball.y * 340 : 345
  ctx.fillStyle = '#f5843d'
  ctx.beginPath()
  ctx.arc(bx, by, 18, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = '#6e2c14'
  ctx.lineWidth = 2
  ctx.stroke()

  // Power Meter
  if (s.phase === 'playing') {
    ctx.fillStyle = 'rgba(18, 10, 32, 0.78)'
    ctx.beginPath()
    ctx.roundRect(18, 84, 24, 210, 12)
    ctx.fill()
    const fillH = ((s.power - 0.35) / 0.65) * 194
    ctx.fillStyle = '#ffb570'
    ctx.beginPath()
    ctx.roundRect(22, 286 - fillH, 16, Math.max(8, fillH), 8)
    ctx.fill()
  }
}
