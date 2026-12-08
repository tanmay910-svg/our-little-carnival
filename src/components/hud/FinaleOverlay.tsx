import { BIRTHDAY_CONFIG } from '../../data/birthdayConfig'
import { COLLECTIBLE_ROSES, STAR_COLLECTIBLES } from '../../data/collectibles'
import { GARDEN_WISHES } from '../../data/memories/gardenWishes'
import { SECRET_LETTERS } from '../../data/memories/secretLetters'
import { useGameStore } from '../../store/gameStore'

export function FinaleOverlay() {
  const finalePhase = useGameStore((s) => s.finalePhase)
  const finaleStepIndex = useGameStore((s) => s.finaleStepIndex)
  const visitedZones = useGameStore((s) => s.visitedZones)
  const collectedStarIds = useGameStore((s) => s.collectedStarIds)
  const unlockedLetterIds = useGameStore((s) => s.unlockedLetterIds)
  const unlockedWishIds = useGameStore((s) => s.unlockedWishIds)
  const collectedRoseIds = useGameStore((s) => s.collectedRoseIds)

  const advanceFinaleStep = useGameStore((s) => s.advanceFinaleStep)
  const skipFinaleStep = useGameStore((s) => s.skipFinaleStep)
  const goToSecretGarden = useGameStore((s) => s.goToSecretGarden)
  const replayFinale = useGameStore((s) => s.replayFinale)
  const finishFinaleToExploration = useGameStore((s) => s.finishFinaleToExploration)
  const replayJourneyHome = useGameStore((s) => s.replayJourneyHome)

  if (finalePhase === 'journey_invite') {
    const lines = BIRTHDAY_CONFIG.finaleInviteLines
    const line = lines[finaleStepIndex] ?? lines[0]
    const isLast = finaleStepIndex >= lines.length - 1
    const isSonakshi = line.speaker === 'Sonakshi'

    return (
      <div className="dialogue-panel finale-dialogue" role="dialog" aria-label="Secret Garden Invitation">
        <div className={`dialogue-avatar ${isSonakshi ? 'sonakshi' : 'tanmay'}`}>
          <span>{isSonakshi ? 'S' : 'T'}</span>
        </div>
        <div className="dialogue-content">
          <div className="dialogue-top-row">
            <div className="dialogue-speaker-group">
              <strong>{line.speaker}</strong>
              <span className="dialogue-mood-tag">Secret Garden Unlocked ✨</span>
            </div>
            <span className="dialogue-counter">
              {finaleStepIndex + 1} / {lines.length}
            </span>
          </div>
          <p className="dialogue-text">{line.text}</p>
          <div className="dialogue-actions">
            <button type="button" className="secondary-btn dialogue-btn" onClick={skipFinaleStep}>
              Skip
            </button>
            <button type="button" className="primary-btn dialogue-btn" onClick={advanceFinaleStep}>
              {isLast ? 'Follow the Lanterns ▸' : 'Next ▸'}
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (finalePhase === 'guiding') {
    return (
      <div className="finale-guide-banner" role="status">
        <div>
          <div className="zone-banner-eyebrow">SECRET GARDEN OPEN</div>
          <div className="finale-guide-text">
            Follow the golden lanterns past the Rose Garden Moon Gate into the Secret Garden Gazebo
          </div>
        </div>
        <button type="button" className="primary-btn dialogue-btn" onClick={goToSecretGarden}>
          Go to Garden ✨
        </button>
      </div>
    )
  }

  if (finalePhase === 'celebrating' || finalePhase === 'hugging') {
    const isHug = finalePhase === 'hugging'
    const lines = isHug ? BIRTHDAY_CONFIG.finaleHugLines : BIRTHDAY_CONFIG.finaleCelebrationLines
    const line = lines[finaleStepIndex] ?? lines[0]
    const isLast = finaleStepIndex >= lines.length - 1
    const isSonakshi = line.speaker === 'Sonakshi'

    return (
      <>
        <div className="finale-celebration-banner">
          <div className="zone-banner-eyebrow">
            {isHug ? 'UNDER THE FIREWORKS ❤️' : 'OUR LITTLE CARNIVAL · FINALE'}
          </div>
          <h2>{isHug ? 'Happy Birthday, Always ❤️🌹' : BIRTHDAY_CONFIG.birthdayHeadline}</h2>
          <p>
            {isHug
              ? 'Fireworks & falling petals light up the Secret Garden sky'
              : 'Drag to admire the fireworks & lit candles in the Secret Garden'}
          </p>
        </div>

        <div className="dialogue-panel finale-dialogue" role="dialog" aria-label="Birthday Celebration">
          <div className={`dialogue-avatar ${isSonakshi ? 'sonakshi' : 'tanmay'}`}>
            <span>{isSonakshi ? 'S' : 'T'}</span>
          </div>
          <div className="dialogue-content">
            <div className="dialogue-top-row">
              <div className="dialogue-speaker-group">
                <strong>{line.speaker}</strong>
                <span className="dialogue-mood-tag">
                  {isHug ? 'Birthday Embrace ❤️' : 'Birthday Celebration'}
                </span>
              </div>
              <span className="dialogue-counter">
                {finaleStepIndex + 1} / {lines.length}
              </span>
            </div>
            <p className="dialogue-text">{line.text}</p>
            <div className="dialogue-actions">
              <button type="button" className="secondary-btn dialogue-btn" onClick={skipFinaleStep}>
                {isHug ? 'Skip to Letter' : 'Embrace ❤️'}
              </button>
              <button type="button" className="primary-btn dialogue-btn" onClick={advanceFinaleStep}>
                {isLast ? (isHug ? 'Open Birthday Letter 💌' : 'Embrace Together ❤️') : 'Next ▸'}
              </button>
            </div>
          </div>
        </div>
      </>
    )
  }

  if (finalePhase === 'letter') {
    const letter = BIRTHDAY_CONFIG.finaleLetter
    return (
      <div className="minigame-backdrop" role="dialog" aria-modal="true" aria-label="Birthday Letter">
        <div className="finale-letter-card">
          <div className="eyebrow">{BIRTHDAY_CONFIG.birthdayHeadline.toUpperCase()}</div>
          <h2>{letter.title}</h2>

          <div className="finale-letter-body">
            <p className="letter-salutation">{letter.salutation}</p>
            {letter.paragraphs.map((p, idx) => (
              <p key={idx} className="letter-paragraph">
                {p}
              </p>
            ))}
            <p className="letter-closing">{letter.closing}</p>
            <div className="letter-signoff">{letter.signature}</div>
          </div>

          <div className="finale-journey-stats">
            <span>🗺️ {visitedZones.length}/10 Districts</span>
            <span>✦ {collectedStarIds.length}/{STAR_COLLECTIBLES.length} Stars</span>
            <span>💌 {unlockedLetterIds.length}/{SECRET_LETTERS.length} Letters</span>
            <span>🌹 {collectedRoseIds.length}/{COLLECTIBLE_ROSES.length} Roses</span>
            <span>🌸 {unlockedWishIds.length}/{GARDEN_WISHES.length} Wishes</span>
          </div>

          <div className="finale-letter-actions">
            <button type="button" className="secondary-btn" onClick={replayFinale}>
              Replay Celebration 🎂
            </button>
            <button type="button" className="secondary-btn" onClick={finishFinaleToExploration}>
              Return to Carnival &amp; Explore ✨
            </button>
            <button
              type="button"
              className="primary-btn"
              onClick={() => {
                finishFinaleToExploration()
                replayJourneyHome()
              }}
            >
              Journey Home Together 🚌
            </button>
          </div>
        </div>
      </div>
    )
  }

  return null
}
