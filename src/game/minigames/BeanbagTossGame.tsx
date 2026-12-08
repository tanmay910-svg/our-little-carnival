import { useEffect, useRef, useState } from 'react'
import { useGameStore } from '../../store/gameStore'
import { playSfx } from '../../systems/audio/sfx'
import {
  createBeanbagState,
  launchBeanbag,
  stepBeanbag,
} from './beanbagTossLogic'

const CANVAS_W = 680
const CANVAS_H = 400

export function BeanbagTossGame() {
  const closeMiniGame = useGameStore((s) => s.closeMiniGame)
  const awardTickets = useGameStore((s) => s.awardTickets)

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const stateRef = useRef(createBeanbagState('instructions'))
  const [hud, setHud] = useState({
    phase: 'instructions' as 'instructions' | 'playing' | 'results',
    bagsLeft: 8,
    score: 0,
    banner: 'Hold click (or Space) & release to land beanbags!',
    ticketsAwarded: 0,
  })

  const syncHud = () => {
    const s = stateRef.current
    setHud({
      phase: s.phase,
      bagsLeft: s.bagsLeft,
      score: s.score,
      banner: s.lastBanner,
      ticketsAwarded: s.ticketsAwarded,
    })
  }

  const startOrReplay = () => {
    stateRef.current = createBeanbagState('playing')
    syncHud()
  }

  useEffect(() => {
    let raf = 0
    let last = performance.now()

    const onKeyDown = (e: KeyboardEvent) => {
      const s = stateRef.current
      if (s.phase !== 'playing') return
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        s.aimX = Math.max(-0.8, s.aimX - 0.08)
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        s.aimX = Math.min(0.8, s.aimX + 0.08)
      } else if (e.key === ' ' && !e.repeat && !s.activeBag) {
        e.preventDefault()
        s.charging = true
      }
    }

    const onKeyUp = (e: KeyboardEvent) => {
      const s = stateRef.current
      if (e.key === ' ' && s.charging && launchBeanbag(s)) {
        playSfx('toss')
        syncHud()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)

    const loop = (now: number) => {
      const delta = Math.min((now - last) / 1000, 0.05)
      last = now
      const s = stateRef.current
      const prevBags = s.bagsLeft
      const prevScore = s.score
      const prevPhase = s.phase

      stepBeanbag(s, delta, {
        onScore: () => playSfx('ringScore'),
        onMiss: () => playSfx('error'),
        onFinish: (tickets) => awardTickets(tickets, 'Beanbag Target Reward'),
      })

      if (s.bagsLeft !== prevBags || s.score !== prevScore || s.phase !== prevPhase) {
        syncHud()
      }

      const ctx = canvasRef.current?.getContext('2d')
      if (ctx) drawBeanbagScene(ctx, s)
      raf = requestAnimationFrame(loop)
    }

    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
    }
  }, [awardTickets])

  const updateAim = (clientX: number) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const nx = ((clientX - rect.left) / rect.width) * 2 - 1
    stateRef.current.aimX = Math.max(-0.8, Math.min(0.8, nx * 0.9))
  }

  return (
    <div className="minigame-backdrop" role="dialog" aria-modal="true" aria-label="Beanbag Target Toss">
      <div className="minigame-modal">
        <div className="minigame-header">
          <div>
            <div className="eyebrow">GAMES STREET · TARGET BOARD</div>
            <h2>Beanbag Target Toss 🎪</h2>
          </div>
          <div className="minigame-stats">
            <span className="stat-pill">Bags: {hud.bagsLeft}</span>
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
            onPointerMove={(e) => updateAim(e.clientX)}
            onPointerDown={(e) => {
              updateAim(e.clientX)
              const s = stateRef.current
              if (s.phase === 'playing' && !s.activeBag && s.bagsLeft > 0) {
                s.charging = true
              }
            }}
            onPointerUp={() => {
              const s = stateRef.current
              if (s.charging && launchBeanbag(s)) {
                playSfx('toss')
                syncHud()
              }
            }}
          />

          {hud.phase === 'instructions' && (
            <div className="minigame-overlay-card">
              <h3>How to Play Beanbag Toss</h3>
              <p>
                Move your aim with the mouse (or <kbd>A</kbd>/<kbd>D</kbd>).{' '}
                <strong>Hold click</strong> (or <kbd>Space</kbd>) to charge toss distance and land on the
                glowing 10, 25, or 50-point target rings!
              </p>
              <div className="legend-row">
                <span>Mint Target: 10 pts</span>
                <span>Pink / Violet: 25 pts</span>
                <span>Golden Bullseye: 50 pts</span>
              </div>
              <button type="button" className="primary-btn" onClick={startOrReplay}>
                Pick Up 8 Beanbags 🎪
              </button>
            </div>
          )}

          {hud.phase === 'results' && (
            <div className="minigame-overlay-card">
              <div className="eyebrow">FINAL SCOREBOARD</div>
              <h3>{hud.score >= 120 ? 'Bullseye Legend!' : 'Nice Tossing!'}</h3>
              <p>
                You scored <strong>{hud.score} points</strong> across 8 beanbags and earned{' '}
                <strong className="gold-text">+{hud.ticketsAwarded} Tickets 🎟️</strong>!
              </p>
              <div className="overlay-btn-row">
                <button type="button" className="primary-btn" onClick={startOrReplay}>
                  Play Again
                </button>
                <button type="button" className="secondary-btn" onClick={() => closeMiniGame(hud.score)}>
                  Back to Carnival
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="minigame-footer-bar">
          <span>{hud.banner}</span>
          <span>Tip: Higher targets pay more points!</span>
        </div>
      </div>
    </div>
  )
}

function drawBeanbagScene(ctx: CanvasRenderingContext2D, s: ReturnType<typeof createBeanbagState>) {
  const bg = ctx.createLinearGradient(0, 0, 0, CANVAS_H)
  bg.addColorStop(0, '#1a102d')
  bg.addColorStop(1, '#311e4a')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H)

  const toCanvas = (nx: number, ny: number) => ({
    x: CANVAS_W * 0.5 + nx * 270,
    y: 375 - ny * 310,
  })

  // Slanted wooden target board
  ctx.fillStyle = '#4f3366'
  ctx.beginPath()
  ctx.roundRect(145, 70, 390, 225, 16)
  ctx.fill()
  ctx.strokeStyle = '#ffd59b66'
  ctx.lineWidth = 3
  ctx.stroke()

  // Targets
  for (const t of s.targets) {
    const p = toCanvas(t.x, t.y)
    const r = t.radius * 260
    ctx.fillStyle = t.color
    ctx.beginPath()
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#241436'
    ctx.font = '700 13px DM Sans, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(t.label, p.x, p.y + 4)
  }

  // Landed beanbags
  for (const m of s.landedMarks) {
    const p = toCanvas(m.x, m.y)
    ctx.fillStyle = m.color
    ctx.beginPath()
    ctx.roundRect(p.x - 10, p.y - 7, 20, 14, 4)
    ctx.fill()
    ctx.strokeStyle = '#ffffffaa'
    ctx.lineWidth = 1.5
    ctx.stroke()
  }

  // Aim reticle
  if (s.phase === 'playing' && !s.activeBag) {
    const destY = 0.28 + s.power * 0.64
    const p = toCanvas(s.aimX * 0.75, destY)
    ctx.strokeStyle = s.charging ? '#ffd59b' : '#f5a6d7'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.arc(p.x, p.y, 18, 0, Math.PI * 2)
    ctx.stroke()
  }

  // Flying beanbag
  if (s.activeBag) {
    const p = toCanvas(s.activeBag.x, s.activeBag.y)
    const arc = Math.sin(s.activeBag.progress * Math.PI) * 55
    ctx.fillStyle = '#ffd59b'
    ctx.beginPath()
    ctx.roundRect(p.x - 12, p.y - arc - 9, 24, 18, 5)
    ctx.fill()
  }

  // Power bar
  if (s.phase === 'playing') {
    ctx.fillStyle = 'rgba(18, 10, 32, 0.78)'
    ctx.beginPath()
    ctx.roundRect(18, 84, 24, 210, 12)
    ctx.fill()
    const fillH = ((s.power - 0.25) / 0.75) * 194
    ctx.fillStyle = '#ffd59b'
    ctx.beginPath()
    ctx.roundRect(22, 286 - fillH, 16, Math.max(8, fillH), 8)
    ctx.fill()
  }
}
