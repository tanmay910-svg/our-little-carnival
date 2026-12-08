import { useEffect, useRef, useState } from 'react'
import { useGameStore } from '../../store/gameStore'
import { playSfx } from '../../systems/audio/sfx'
import {
  createWhackAMoleState,
  stepWhackAMole,
  whackHole,
} from './whackAMoleLogic'

export function WhackAMoleGame() {
  const closeMiniGame = useGameStore((s) => s.closeMiniGame)
  const awardTickets = useGameStore((s) => s.awardTickets)

  const stateRef = useRef(createWhackAMoleState('instructions'))
  const [, setTick] = useState(0)

  const refresh = () => setTick((t) => t + 1)

  const startOrReplay = () => {
    stateRef.current = createWhackAMoleState('playing')
    refresh()
  }

  useEffect(() => {
    let raf = 0
    let last = performance.now()

    const loop = (now: number) => {
      const delta = Math.min((now - last) / 1000, 0.05)
      last = now
      const s = stateRef.current
      if (s.phase === 'playing') {
        stepWhackAMole(s, delta, (tickets) => awardTickets(tickets, 'Whack-a-Mole Reward'))
        refresh()
      }
      raf = requestAnimationFrame(loop)
    }

    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [awardTickets])

  const s = stateRef.current

  return (
    <div className="minigame-backdrop" role="dialog" aria-modal="true" aria-label="Whack-a-Mole">
      <div className="minigame-modal">
        <div className="minigame-header">
          <div>
            <div className="eyebrow">GAMES STREET · MALLET CHALLENGE</div>
            <h2>Starlight Whack-a-Mole 🔨</h2>
          </div>
          <div className="minigame-stats">
            <span className="stat-pill">⏱ {Math.ceil(s.timeLeft)}s</span>
            <span className="stat-pill gold">Score: {s.score}</span>
            <button
              type="button"
              className="secondary-btn"
              onClick={() => closeMiniGame(s.phase === 'results' ? s.score : undefined)}
            >
              Exit Booth
            </button>
          </div>
        </div>

        <div className="minigame-stage-wrap">
          <div className="mole-grid">
            {s.holes.map((hole) => (
              <button
                key={hole.index}
                type="button"
                className={`mole-hole-btn ${hole.kind !== 'none' ? `active-${hole.kind}` : ''}`}
                onClick={() => {
                  if (
                    whackHole(s, hole.index, {
                      onHit: () => playSfx('whack'),
                      onPenalty: () => playSfx('error'),
                    })
                  ) {
                    refresh()
                  }
                }}
              >
                <span className="mole-critter">
                  {hole.kind === 'golden'
                    ? '🌟'
                    : hole.kind === 'heart'
                      ? '💗'
                      : hole.kind === 'mole'
                        ? '🐹'
                        : ''}
                </span>
              </button>
            ))}
          </div>

          {s.phase === 'instructions' && (
            <div className="minigame-overlay-card">
              <h3>How to Play Whack-a-Mole</h3>
              <p>
                Tap pastel critters (🐹) and Golden Star critters (🌟) as they pop up! Speed
                increases over 30 seconds. <strong>Avoid tapping pink Heart Charms (💗)!</strong>
              </p>
              <div className="legend-row">
                <span>Critter: +10 pts</span>
                <span>Golden Star: +25 pts</span>
                <span>Combo Bonus!</span>
              </div>
              <button type="button" className="primary-btn" onClick={startOrReplay}>
                Grab Carnival Mallet 🔨
              </button>
            </div>
          )}

          {s.phase === 'results' && (
            <div className="minigame-overlay-card">
              <div className="eyebrow">TIME’S UP</div>
              <h3>{s.hits >= 10 ? 'Lightning Reflexes!' : 'Nice Mallet Work!'}</h3>
              <p>
                You bonked <strong>{s.hits}</strong> critters for <strong>{s.score} points</strong> and
                won <strong className="gold-text">+{s.ticketsAwarded} Tickets 🎟️</strong>!
              </p>
              <div className="overlay-btn-row">
                <button type="button" className="primary-btn" onClick={startOrReplay}>
                  Play Again
                </button>
                <button type="button" className="secondary-btn" onClick={() => closeMiniGame(s.score)}>
                  Back to Carnival
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="minigame-footer-bar">
          <span>{s.lastBanner}</span>
          <span>Combo: x{s.combo} · Hits: {s.hits}</span>
        </div>
      </div>
    </div>
  )
}
