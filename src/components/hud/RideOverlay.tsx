import { useGameStore } from '../../store/gameStore'
import { DialoguePanel } from './DialoguePanel'

export function RideOverlay() {
  const activeRide = useGameStore((s) => s.activeRide)
  const activeDialogue = useGameStore((s) => s.activeDialogue)
  const exitRide = useGameStore((s) => s.exitRide)
  const triggerCompanionTalk = useGameStore((s) => s.triggerCompanionTalk)
  const companionMessage = useGameStore((s) => s.companionMessage)

  if (!activeRide) return null

  const title = activeRide === 'ferris-wheel' ? 'Sky Wheel · Scenic Ride' : 'Enchanted Carousel'

  return (
    <>
      <div className="ride-banner">
        <div className="zone-banner-eyebrow">RIDING WITH TANMAY</div>
        <div className="zone-banner-title">{title}</div>
        <div className="zone-banner-sub">Drag to look around · Scroll to zoom</div>
      </div>

      {activeDialogue ? (
        <DialoguePanel />
      ) : (
        <div className="message-card">
          <div className="message-heart">♡</div>
          <div className="message-body">
            <div className="message-header-row">
              <strong>Tanmay</strong>
              <span className="companion-state-pill">Riding together</span>
            </div>
            <p>{companionMessage}</p>
          </div>
        </div>
      )}

      <div className="ride-exit-wrap">
        {!activeDialogue && (
          <button
            type="button"
            className="secondary-btn"
            onClick={() =>
              triggerCompanionTalk(activeRide === 'ferris-wheel' ? 'ferris' : 'carousel')
            }
          >
            Chat with Tanmay ♡
          </button>
        )}
        <button type="button" className="primary-btn ride-exit-btn" onClick={exitRide}>
          Exit Ride (<kbd>E</kbd> / <kbd>Esc</kbd>)
        </button>
      </div>
    </>
  )
}
