import { useEffect } from 'react'
import { CINEMATIC_STEPS } from '../../data/cinematics'
import { useGameStore } from '../../store/gameStore'

export function CinematicOverlay() {
  const gameMode = useGameStore((s) => s.gameMode)
  const cinematicId = useGameStore((s) => s.cinematicId)
  const cinematicStep = useGameStore((s) => s.cinematicStep)
  const chapterBanner = useGameStore((s) => s.chapterBanner)
  const advanceCinematicStep = useGameStore((s) => s.advanceCinematicStep)
  const skipCinematic = useGameStore((s) => s.skipCinematic)
  const dismissChapterBanner = useGameStore((s) => s.dismissChapterBanner)
  const isFullscreen = useGameStore((s) => s.isFullscreen)
  const toggleFullscreen = useGameStore((s) => s.toggleFullscreen)

  useEffect(() => {
    if (!chapterBanner) return
    const timer = window.setTimeout(() => dismissChapterBanner(), 4200)
    return () => window.clearTimeout(timer)
  }, [chapterBanner, dismissChapterBanner])

  if (gameMode === 'CINEMATIC' && cinematicId) {
    const steps = CINEMATIC_STEPS[cinematicId]
    const shot = steps[cinematicStep] ?? steps[0]
    const isLast = cinematicStep >= steps.length - 1
    const isSonakshi = shot.speaker === 'Sonakshi'
    const isNarrator = shot.speaker === 'Narrator'

    return (
      <div className="cinematic-layer" aria-label="Story Cutscene">
        <div className="cinematic-fade-in" key={cinematicId} />
        <div className="cinematic-bar top">
          <span className="cinematic-scene-tag">{shot.sceneTitle}</span>
          <div className="cinematic-top-controls">
            <button
              type="button"
              className="hud-pill-btn"
              onClick={toggleFullscreen}
              title="Toggle Fullscreen"
            >
              {isFullscreen ? 'Exit Fullscreen' : 'Fullscreen ⛶'}
            </button>
            <button
              type="button"
              className="secondary-btn dialogue-btn"
              onClick={skipCinematic}
            >
              Skip Cutscene ⏭
            </button>
          </div>
        </div>

        <div className="cinematic-bar bottom">
          <div className="dialogue-panel cinematic-dialogue" role="dialog" aria-label="Cutscene Dialogue">
            <div className={`dialogue-avatar ${isSonakshi ? 'sonakshi' : 'tanmay'}`}>
              <span>{isSonakshi ? 'S' : isNarrator ? '✦' : 'T'}</span>
            </div>
            <div className="dialogue-content">
              <div className="dialogue-top-row">
                <div className="dialogue-speaker-group">
                  <strong>{shot.speaker}</strong>
                  <span className="dialogue-mood-tag">
                    {cinematicId === 'opening' ? 'Chapter 1 · The Arrival' : 'Chapter 6 · The Journey Home'}
                  </span>
                </div>
                <span className="dialogue-counter">
                  {cinematicStep + 1} / {steps.length}
                </span>
              </div>
              <p className="dialogue-text">{shot.text}</p>
              <div className="dialogue-actions">
                <button type="button" className="secondary-btn dialogue-btn" onClick={skipCinematic}>
                  {cinematicId === 'opening' ? 'Skip to Carnival' : 'Skip to Credits'}
                </button>
                <button type="button" className="primary-btn dialogue-btn" onClick={advanceCinematicStep}>
                  {isLast
                    ? cinematicId === 'opening'
                      ? 'Enter Carnival ✨'
                      : 'Roll Credits ✨'
                    : 'Continue ▸'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (chapterBanner && gameMode === 'EXPLORING') {
    return (
      <div key={`ch-${chapterBanner.id}`} className="chapter-banner" role="status">
        <div className="zone-banner-eyebrow">CHAPTER {chapterBanner.number}</div>
        <div className="chapter-banner-title">{chapterBanner.title}</div>
        <div className="zone-banner-sub">{chapterBanner.introLine}</div>
      </div>
    )
  }

  return null
}
