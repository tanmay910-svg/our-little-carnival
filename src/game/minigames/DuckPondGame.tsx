import { useEffect, useRef, useState } from 'react'
import { useGameStore } from '../../store/gameStore'
import { playSfx } from '../../systems/audio/sfx'
import {
  createDuckPondState,
  pickDuckAt,
  stepDuckPond,
} from './duckPondLogic'

const CANVAS_W = 680
const CANVAS_H = 400

export function DuckPondGame() {
  const closeMiniGame = useGameStore((s) => s.closeMiniGame)
  const awardTickets = useGameStore((s) => s.awardTickets)

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const stateRef = useRef(createDuckPondState('instructions'))
  const [hud, setHud] = useState({
    phase: 'instructions' as 'instructions' | 'playing' | 'results',
    picksLeft: 3,
    totalTickets: 0,
    banner: 'Select 3 floating ducks to reveal tickets!',
  })

  const syncHud = () => {
    const s = stateRef.current
    setHud({
      phase: s.phase,
      picksLeft: s.picksLeft,
      totalTickets: s.totalTickets,
      banner: s.lastBanner,
    })
  }

  const startOrReplay = () => {
    stateRef.current = createDuckPondState('playing')
    syncHud()
  }

  useEffect(() => {
    let raf = 0
    let lastTime = performance.now()

    const loop = (now: number) => {
      const delta = Math.min((now - lastTime) / 1000, 0.05)
      lastTime = now
      const s = stateRef.current
      stepDuckPond(s, delta)

      const ctx = canvasRef.current?.getContext('2d')
      if (ctx) drawPond(ctx, s, now / 1000)
      raf = requestAnimationFrame(loop)
    }

    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])

  const handleCanvasClick = (clientX: number, clientY: number) => {
    const s = stateRef.current
    if (s.phase !== 'playing' || !canvasRef.current) return
    const rect = canvasRef.current.getBoundingClientRect()
    const x = ((clientX - rect.left) / rect.width) * CANVAS_W
    const y = ((clientY - rect.top) / rect.height) * CANVAS_H

    let hitId: number | null = null
    for (const d of s.ducks) {
      if (d.picked) continue
      if (Math.hypot(x - d.x, y - d.y) <= 34) {
        hitId = d.id
        break
      }
    }
    if (hitId === null) return

    pickDuckAt(
      s,
      hitId,
      () => {
        playSfx('splash')
        syncHud()
      },
      (totalTickets) => {
        awardTickets(totalTickets, 'Lucky Duck Pond')
        syncHud()
      },
    )
  }

  return (
    <div className="minigame-backdrop" role="dialog" aria-modal="true" aria-label="Lucky Duck Pond">
      <div className="minigame-modal">
        <div className="minigame-header">
          <div>
            <div className="eyebrow">GAMES STREET · STARLIGHT POND</div>
            <h2>Lucky Duck Pond 🦆</h2>
          </div>
          <div className="minigame-stats">
            <span className="stat-pill">Picks Left: {hud.picksLeft}</span>
            <span className="stat-pill gold">Won: +{hud.totalTickets} 🎟️</span>
            <button
              type="button"
              className="secondary-btn"
              onClick={() => closeMiniGame(hud.phase === 'results' ? hud.totalTickets : undefined)}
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
            onPointerDown={(e) => handleCanvasClick(e.clientX, e.clientY)}
          />

          {hud.phase === 'instructions' && (
            <div className="minigame-overlay-card">
              <h3>How to Play Lucky Duck Pond</h3>
              <p>
                Eight pastel ducks glide across the moonlit pond, each hiding a ticket prize underneath.
                Click any <strong>3 drifting ducks</strong> to see what you won!
              </p>
              <div className="legend-row">
                <span>Sweet Duck: 4–6 🎟️</span>
                <span>Rose / Moon Duck: 7–9 🎟️</span>
                <span>Golden Star Duck: 12 🎟️</span>
              </div>
              <button type="button" className="primary-btn" onClick={startOrReplay}>
                Start Pond Round 🦆
              </button>
            </div>
          )}

          {hud.phase === 'results' && (
            <div className="minigame-overlay-card">
              <div className="eyebrow">ALL THREE REVEALED</div>
              <h3>Lucky Catch!</h3>
              <p>
                Your three floating ducks revealed{' '}
                <strong className="gold-text">+{hud.totalTickets} Carnival Tickets 🎟️</strong>!
              </p>
              <div className="overlay-btn-row">
                <button type="button" className="primary-btn" onClick={startOrReplay}>
                  Play Another Round
                </button>
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={() => closeMiniGame(hud.totalTickets)}
                >
                  Back to Carnival
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="minigame-footer-bar">
          <span>{hud.banner}</span>
          <span>Click ducks in the glowing water!</span>
        </div>
      </div>
    </div>
  )
}

function drawPond(ctx: CanvasRenderingContext2D, s: ReturnType<typeof createDuckPondState>, time: number) {
  const bg = ctx.createLinearGradient(0, 0, 0, CANVAS_H)
  bg.addColorStop(0, '#132145')
  bg.addColorStop(1, '#203b6b')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H)

  // Water ripples
  ctx.strokeStyle = 'rgba(155, 226, 255, 0.22)'
  ctx.lineWidth = 2
  for (let i = 0; i < 4; i++) {
    const r = 40 + ((time * 25 + i * 35) % 140)
    ctx.beginPath()
    ctx.ellipse(340, 200, r * 2.1, r * 0.9, 0, 0, Math.PI * 2)
    ctx.stroke()
  }

  for (const d of s.ducks) {
    if (d.picked) {
      ctx.fillStyle = 'rgba(255, 213, 155, 0.9)'
      ctx.font = '700 13px DM Sans, sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText(`+${d.rewardTickets} 🎟️`, d.x, d.y)
      continue
    }

    const bob = Math.sin(time * 3 + d.id) * 3
    // Duck body
    ctx.fillStyle = d.color
    ctx.beginPath()
    ctx.ellipse(d.x, d.y + bob, 24, 17, 0, 0, Math.PI * 2)
    ctx.fill()
    // Head
    ctx.beginPath()
    ctx.arc(d.x + 14, d.y - 12 + bob, 11, 0, Math.PI * 2)
    ctx.fill()
    // Beak
    ctx.fillStyle = '#ff944d'
    ctx.beginPath()
    ctx.ellipse(d.x + 25, d.y - 11 + bob, 6, 4, 0, 0, Math.PI * 2)
    ctx.fill()
    // Number badge
    ctx.fillStyle = '#241436'
    ctx.font = '700 12px DM Sans, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(`#${d.label}`, d.x - 2, d.y + 4 + bob)
  }
}
