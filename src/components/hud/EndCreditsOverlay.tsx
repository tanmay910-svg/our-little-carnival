import { useGameStore } from '../../store/gameStore'

export function EndCreditsOverlay() {
  const gameMode = useGameStore((s) => s.gameMode)
  const replayOpening = useGameStore((s) => s.replayOpening)
  const replayFinale = useGameStore((s) => s.replayFinale)
  const replayJourneyHome = useGameStore((s) => s.replayJourneyHome)
  const exitCreditsToExploration = useGameStore((s) => s.exitCreditsToExploration)
  const setPaused = useGameStore((s) => s.setPaused)

  if (gameMode !== 'CREDITS') return null

  return (
    <div className="credits-backdrop" role="dialog" aria-modal="true" aria-label="End Credits">
      <div className="credits-stars" aria-hidden="true" />
      <div className="credits-card">
        <div className="credits-scroll">
          <div className="credits-title-block">
            <h2>OUR LITTLE CARNIVAL</h2>
            <p className="credits-italic">A little adventure made with love.</p>
          </div>

          <div className="credits-section">
            <div className="eyebrow">STARRING</div>
            <p>Sonakshi and Tanmay</p>
          </div>

          <div className="credits-section">
            <div className="eyebrow">CREATED WITH</div>
            <p>Love, imagination and a little magic.</p>
          </div>

          <div className="credits-section">
            <div className="eyebrow">DEDICATED TO</div>
            <p>One very special birthday.</p>
          </div>

          <div className="credits-end-block">
            <div className="eyebrow">THE END</div>
            <p className="credits-italic">And the journey continues…</p>
          </div>
        </div>

        <div className="credits-actions">
          <button type="button" className="secondary-btn" onClick={replayOpening}>
            Replay Adventure 🚌
          </button>
          <button type="button" className="secondary-btn" onClick={replayFinale}>
            Replay Birthday Finale 🎂
          </button>
          <button type="button" className="secondary-btn" onClick={replayJourneyHome}>
            Replay Journey Home 🌙
          </button>
          <button
            type="button"
            className="primary-btn"
            onClick={() => {
              exitCreditsToExploration()
              setPaused(true)
            }}
          >
            Return to Main Menu ✨
          </button>
        </div>
      </div>
    </div>
  )
}
