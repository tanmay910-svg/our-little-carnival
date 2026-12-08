import { useEffect, useRef, useState } from 'react'
import { useGameStore } from '../../store/gameStore'
import { playSfx } from '../../systems/audio/sfx'
import {
  createBalloonPopState,
  shootBalloonBoard,
  stepBalloonPop,
} from './balloonPopLogic'

const CANVAS_W = 680
const CANVAS_H = 400

export function BalloonPopGame() {
  const closeMiniGame = useGameStore((s) => s.closeMiniGame)
  const awardTickets = useGameStore((s) => s.awardTickets)

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const stateRef = useRef(createBalloonPopState('instructions'))
  const [hud, setHud] = useState({
    phase: 'instructions' as 'instructions' | 'playing' | 'results',
    timeLeft: 30,
    score: 0,
    poppedCount: 0,
    streak: 0,
    bestStreak: 0,
    ticketsAwarded: 0,
  })

  const syncHud = () => {
    const s = stateRef.current
    setHud({
      phase: s.phase,
      timeLeft: Math.ceil(s.timeLeft),
      score: s.score,
      poppedCount: s.poppedCount,
      streak: s.streak,
      bestStreak: s.bestStreak,
      ticketsAwarded: s.ticketsAwarded,
    })
  }

  const startOrReplay = () => {
    stateRef.current = createBalloonPopState('playing')
    syncHud()
  }

  useEffect(() => {
    let raf = 0
    let lastTime = performance.now()
    let elapsed = 0

    const loop = (now: number) => {
      const delta = Math.min((now - lastTime) / 1000, 0.05)
      lastTime = now
      elapsed += delta

      const s = stateRef.current
      const prevSec = Math.ceil(s.timeLeft)
      const prevPhase = s.phase

      stepBalloonPop(s, delta, elapsed, {
        onFinish: (tickets) => {
          awardTickets(tickets, 'Balloon Pop Reward')
        },
      })

      if (Math.ceil(s.timeLeft) !== prevSec || prevPhase !== s.phase) {
        syncHud()
      }

      const canvas = canvasRef.current
      if (canvas) {
        const ctx = canvas.getContext('2d')
        if (ctx) drawBalloonBoard(ctx, s)
      }

      raf = requestAnimationFrame(loop)
    }

    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [awardTickets])

  const toCanvasCoords = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current
    if (!canvas) return { x: CANVAS_W / 2, y: CANVAS_H / 2 }
    const rect = canvas.getBoundingClientRect()
    return {
      x: ((clientX - rect.left) / rect.width) * CANVAS_W,
      y: ((clientY - rect.top) / rect.height) * CANVAS_H,
    }
  }

  return (
    <div className="minigame-backdrop" role="dialog" aria-modal="true" aria-label="Balloon Pop Mini-Game">
      <div className="minigame-modal">
        <div className="minigame-header">
          <div>
            <div className="eyebrow">GAME STREET · STAR DART WALL</div>
            <h2>Starlight Balloon Pop 🎈</h2>
          </div>
          <div className="minigame-stats">
            <span className="stat-pill">Time: {hud.timeLeft}s</span>
            <span className="stat-pill">Popped: {hud.poppedCount}</span>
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
            className="minigame-canvas crosshair-cursor"
            onPointerMove={(e) => {
              stateRef.current.cursor = toCanvasCoords(e.clientX, e.clientY)
            }}
            onPointerDown={(e) => {
              const pt = toCanvasCoords(e.clientX, e.clientY)
              stateRef.current.cursor = pt
              const s = stateRef.current
              if (s.phase !== 'playing') return
              shootBalloonBoard(s, pt.x, pt.y, {
                onPop: () => playSfx('pop'),
                onMiss: () => playSfx('toss'),
              })
              syncHud()
            }}
          />

          {hud.phase === 'instructions' && (
            <div className="minigame-overlay-card">
              <h3>How to Play Balloon Pop</h3>
              <p>
                Click or tap floating pastel balloons to throw star-darts before the 30s timer runs out!
                Build consecutive hits for <strong>x2 / x3 streak multipliers</strong>.
              </p>
              <div className="legend-row">
                <span>Pink/Lavender: 10 pts</span>
                <span>Mint Swift: 20 pts</span>
                <span>Golden Star: 40 pts + 2s</span>
              </div>
              <button type="button" className="primary-btn" onClick={startOrReplay}>
                Start 30s Round 🎯
              </button>
            </div>
          )}

          {hud.phase === 'results' && (
            <div className="minigame-overlay-card">
              <div className="eyebrow">TIME’S UP!</div>
              <h3>{hud.poppedCount >= 12 ? 'Sharpshooter!' : 'Fun Carnival Run!'}</h3>
              <p>
                You popped <strong>{hud.poppedCount}</strong> balloons (best streak{' '}
                <strong>{hud.bestStreak}</strong>) for <strong>{hud.score} points</strong> and earned{' '}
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
          <span>Streak: {hud.streak}x {hud.streak >= 5 ? '(x3 Multiplier!)' : hud.streak >= 3 ? '(x2 Multiplier!)' : ''}</span>
          <span>Pop Golden Star balloons for +40 pts and +2 bonus seconds!</span>
        </div>
      </div>
    </div>
  )
}

function drawBalloonBoard(ctx: CanvasRenderingContext2D, s: ReturnType<typeof createBalloonPopState>) {
  // Velvet booth wall
  const bg = ctx.createRadialGradient(CANVAS_W / 2, CANVAS_H / 2, 40, CANVAS_W / 2, CANVAS_H / 2, 420)
  bg.addColorStop(0, '#361f54')
  bg.addColorStop(1, '#180e29')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H)

  // Decorative wooden board frame
  ctx.strokeStyle = '#ffd59b66'
  ctx.lineWidth = 4
  ctx.strokeRect(18, 18, CANVAS_W - 36, CANVAS_H - 36)

  // Draw balloons
  for (const b of s.balloons) {
    // String
    ctx.strokeStyle = 'rgba(255, 240, 225, 0.45)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(b.x, b.y + b.radius * 1.15)
    ctx.quadraticCurveTo(b.x + 6, b.y + b.radius + 18, b.x - 2, b.y + b.radius + 36)
    ctx.stroke()

    // Balloon body
    ctx.fillStyle = b.color
    ctx.beginPath()
    ctx.ellipse(b.x, b.y, b.radius * 0.92, b.radius * 1.12, 0, 0, Math.PI * 2)
    ctx.fill()

    // Gloss highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.42)'
    ctx.beginPath()
    ctx.ellipse(b.x - b.radius * 0.3, b.y - b.radius * 0.35, b.radius * 0.2, b.radius * 0.36, -0.4, 0, Math.PI * 2)
    ctx.fill()

    if (b.kind === 'golden') {
      ctx.fillStyle = '#331c3d'
      ctx.font = '700 13px DM Sans, sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText('★', b.x, b.y + 5)
    }
  }

  // Pop particles
  for (const pt of s.particles) {
    ctx.fillStyle = pt.color
    ctx.globalAlpha = Math.max(0, 1 - pt.life / pt.maxLife)
    ctx.beginPath()
    ctx.arc(pt.x, pt.y, 4, 0, Math.PI * 2)
    ctx.fill()
    ctx.globalAlpha = 1
  }

  // Score popups
  for (const pop of s.popups) {
    ctx.fillStyle = pop.color
    ctx.globalAlpha = Math.max(0, 1 - pop.life / 0.75)
    ctx.font = '700 15px DM Sans, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(pop.text, pop.x, pop.y)
    ctx.globalAlpha = 1
  }

  // Dart strike flash
  if (s.dartFlash) {
    ctx.strokeStyle = '#ffe7b3'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.arc(s.dartFlash.x, s.dartFlash.y, (0.16 - s.dartFlash.life) * 140, 0, Math.PI * 2)
    ctx.stroke()
  }

  // Aiming crosshair
  if (s.phase === 'playing') {
    const { x, y } = s.cursor
    ctx.strokeStyle = 'rgba(255, 224, 166, 0.85)'
    ctx.lineWidth = 1.6
    ctx.beginPath()
    ctx.arc(x, y, 14, 0, Math.PI * 2)
    ctx.moveTo(x - 20, y)
    ctx.lineTo(x - 7, y)
    ctx.moveTo(x + 7, y)
    ctx.lineTo(x + 20, y)
    ctx.moveTo(x, y - 20)
    ctx.lineTo(x, y - 7)
    ctx.moveTo(x, y + 7)
    ctx.lineTo(x, y + 20)
    ctx.stroke()
  }
}
