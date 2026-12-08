import { useEffect, useState } from 'react'
import { BIRTHDAY_CONFIG } from '../../data/birthdayConfig'
import { COLLECTIBLE_ROSES, STAR_COLLECTIBLES } from '../../data/collectibles'
import { SECRET_LETTERS } from '../../data/memories/secretLetters'
import { PRIZE_CATALOG } from '../../data/prizes'
import { CARNIVAL_ZONES, ZONE_MAP } from '../../data/zones'
import { playerPosition, requestCameraReset } from '../../game/player/playerState'
import { useGameStore } from '../../store/gameStore'
import { INTERACTABLE_MAP } from '../../systems/interaction/interactionRegistry'
import { evaluateStoryChapters } from '../../systems/progression/chapterSystem'
import { getSecretGardenProgress } from '../../systems/progression/finaleProgression'
import { evaluateMainQuest } from '../../systems/progression/questSystem'
import type { ActiveMiniGame, CompanionState } from '../../types/game'
import { DialoguePanel } from './DialoguePanel'
import { MinimapWidget } from './MinimapWidget'
import { RideOverlay } from './RideOverlay'
import { TouchControls } from './TouchControls'

const COMPANION_STATE_LABEL: Record<CompanionState, string> = {
  IDLE: 'With you',
  FOLLOW: 'Following',
  APPROACH: 'Catching up',
  INTERACT: 'Waving',
  DIALOGUE: 'Talking',
  HOLD_HANDS: 'Hand in hand',
  RIDE_TOGETHER: 'Riding together',
  SIT_TOGETHER: 'Resting together',
  PRESENT_ROSE: 'Offering a rose',
  CELEBRATION: 'Celebrating',
}

export function GameHUD() {
  const currentZone = useGameStore((s) => s.currentZone)
  const visitedZones = useGameStore((s) => s.visitedZones)
  const zoneBannerId = useGameStore((s) => s.zoneBannerId)
  const zoneBannerKey = useGameStore((s) => s.zoneBannerKey)
  const dismissZoneBanner = useGameStore((s) => s.dismissZoneBanner)

  const gameMode = useGameStore((s) => s.gameMode)
  const finalePhase = useGameStore((s) => s.finalePhase)
  const secretGardenUnlocked = useGameStore((s) => s.secretGardenUnlocked)
  const finaleCompleted = useGameStore((s) => s.finaleCompleted)
  const openingCompleted = useGameStore((s) => s.openingCompleted)
  const endingCompleted = useGameStore((s) => s.endingCompleted)
  const isFullscreen = useGameStore((s) => s.isFullscreen)
  const completedRides = useGameStore((s) => s.completedRides)
  const completedMiniGames = useGameStore((s) => s.completedMiniGames)
  const goToSecretGarden = useGameStore((s) => s.goToSecretGarden)
  const replayFinale = useGameStore((s) => s.replayFinale)
  const replayJourneyHome = useGameStore((s) => s.replayJourneyHome)
  const toggleFullscreen = useGameStore((s) => s.toggleFullscreen)

  const activeDialogue = useGameStore((s) => s.activeDialogue)
  const activeInteractableId = useGameStore((s) => s.activeInteractableId)
  const activeBenchId = useGameStore((s) => s.activeBenchId)
  const triggerActiveInteraction = useGameStore((s) => s.triggerActiveInteraction)
  const tickets = useGameStore((s) => s.tickets)
  const collectedStarIds = useGameStore((s) => s.collectedStarIds)
  const collectedRoseIds = useGameStore((s) => s.collectedRoseIds)
  const giftRoses = useGameStore((s) => s.giftRoses)
  const unlockedLetterIds = useGameStore((s) => s.unlockedLetterIds)
  const ownedPrizes = useGameStore((s) => s.ownedPrizes)
  const feedbackToast = useGameStore((s) => s.feedbackToast)
  const dismissToast = useGameStore((s) => s.dismissToast)

  const holdingHands = useGameStore((s) => s.holdingHands)
  const companionState = useGameStore((s) => s.companionState)
  const toggleHoldingHands = useGameStore((s) => s.toggleHoldingHands)
  const triggerWave = useGameStore((s) => s.triggerWave)
  const triggerCelebrate = useGameStore((s) => s.triggerCelebrate)
  const triggerCompanionTalk = useGameStore((s) => s.triggerCompanionTalk)
  const triggerWalkingTalk = useGameStore((s) => s.triggerWalkingTalk)
  const presentRoseFromTanmay = useGameStore((s) => s.presentRoseFromTanmay)
  const standUpFromBench = useGameStore((s) => s.standUpFromBench)
  const companionMessage = useGameStore((s) => s.companionMessage)
  const showTouchControls = useGameStore((s) => s.showTouchControls)
  const setShowTouchControls = useGameStore((s) => s.setShowTouchControls)
  const openScrapbook = useGameStore((s) => s.openScrapbook)
  const togglePause = useGameStore((s) => s.togglePause)

  const [bearingInfo, setBearingInfo] = useState({ distance: 0, angleDeg: 0 })

  const zone = ZONE_MAP[currentZone]
  const bannerZone = zoneBannerId ? ZONE_MAP[zoneBannerId] : null
  const activeInteractable = activeInteractableId
    ? INTERACTABLE_MAP[activeInteractableId]
    : null
  const gardenProgress = getSecretGardenProgress(collectedStarIds, unlockedLetterIds)
  const quest = evaluateMainQuest({
    visitedZones,
    completedRides,
    completedMiniGames: completedMiniGames as ActiveMiniGame[],
    collectedStarIds,
    unlockedLetterIds,
    secretGardenUnlocked,
    finaleCompleted,
  })
  const chapters = evaluateStoryChapters({
    openingCompleted,
    visitedZones,
    completedMiniGames,
    collectedRoseIds,
    giftRoseCount: giftRoses.length,
    finaleCompleted,
    endingCompleted,
  })

  useEffect(() => {
    const id = window.setInterval(() => {
      const [tx, , tz] = quest.current.targetPosition
      const dx = tx - playerPosition.x
      const dz = tz - playerPosition.z
      const dist = Math.round(Math.hypot(dx, dz))
      const angleDeg = (Math.atan2(dx, -dz) * 180) / Math.PI
      setBearingInfo({ distance: dist, angleDeg })
    }, 200)
    return () => window.clearInterval(id)
  }, [quest.current.targetPosition])

  useEffect(() => {
    if (!zoneBannerId) return
    const timer = window.setTimeout(() => {
      dismissZoneBanner()
    }, 3400)
    return () => window.clearTimeout(timer)
  }, [zoneBannerId, zoneBannerKey, dismissZoneBanner])

  useEffect(() => {
    if (!feedbackToast) return
    const timer = window.setTimeout(() => {
      dismissToast()
    }, 3200)
    return () => window.clearTimeout(timer)
  }, [feedbackToast, dismissToast])

  if (gameMode === 'CINEMATIC' || gameMode === 'CREDITS') {
    return null
  }

  if (gameMode === 'RIDE') {
    return (
      <>
        <div className="hud-top-left-stack">
          <div className="scene-label">
            <span className="live-dot" style={{ background: zone.accentColor }} />
            <span>{zone.name.toUpperCase()}</span>
          </div>
          <div className="hud-economy-pills">
            <span className="hud-stat-pill">🎟️ {tickets}</span>
            <span className="hud-stat-pill">✦ {collectedStarIds.length}/{STAR_COLLECTIBLES.length}</span>
            <span className="hud-stat-pill">💌 {unlockedLetterIds.length}/{SECRET_LETTERS.length}</span>
            <span className="hud-stat-pill">🌹 {collectedRoseIds.length}/{COLLECTIBLE_ROSES.length}</span>
          </div>
        </div>
        {feedbackToast && (
          <div
            key={`toast-${feedbackToast.id}`}
            className="feedback-toast"
            style={{ borderColor: feedbackToast.accent }}
          >
            {feedbackToast.text}
          </div>
        )}
        <RideOverlay />
      </>
    )
  }

  const hideBottomCardsForFinale =
    finalePhase === 'journey_invite' ||
    finalePhase === 'celebrating' ||
    finalePhase === 'hugging' ||
    finalePhase === 'letter'

  return (
    <>
      {/* Top-left District, Economy Counters & Active Quest Objective */}
      <div className="hud-top-left-stack">
        <div className="scene-label">
          <span className="live-dot" style={{ background: zone.accentColor }} />
          <span>{zone.name.toUpperCase()}</span>
          <span className="zone-count">
            {visitedZones.length}/{CARNIVAL_ZONES.length}
          </span>
        </div>
        <div className="hud-economy-pills">
          <span className="hud-stat-pill" title="Carnival Tickets">
            🎟️ {tickets}
          </span>
          <span className="hud-stat-pill" title="Star Promise Gems">
            ✦ {collectedStarIds.length}/{STAR_COLLECTIBLES.length}
          </span>
          <span className="hud-stat-pill" title="Secret Letters">
            💌 {unlockedLetterIds.length}/{SECRET_LETTERS.length}
          </span>
          <span className="hud-stat-pill" title="Collectible Roses">
            🌹 {collectedRoseIds.length}/{COLLECTIBLE_ROSES.length}
          </span>
          <span className="hud-stat-pill" title="Booth Prizes">
            🎁 {ownedPrizes.length}/{PRIZE_CATALOG.length}
          </span>
        </div>

        {gameMode === 'EXPLORING' && (
          !secretGardenUnlocked ? (
            <div className="secret-progress-pill" title="Collect Stars & Secret Letters to unlock the Secret Garden">
              🔒 Secret Garden: {gardenProgress.summaryLabel}
            </div>
          ) : finaleCompleted ? (
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="secret-progress-pill unlocked"
                onClick={replayFinale}
              >
                🎂 Replay Finale
              </button>
              <button
                type="button"
                className="secret-progress-pill unlocked"
                onClick={replayJourneyHome}
              >
                🌙 Journey Home 🚌
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="secret-progress-pill unlocked"
              onClick={goToSecretGarden}
            >
              🌸 Secret Garden Open · Go Inside ✨
            </button>
          )
        )}

        {gameMode === 'EXPLORING' && !hideBottomCardsForFinale && (
          <div className="quest-card" aria-label="Current Objective">
            <div className="quest-header">
              <span>
                CH {chapters.currentChapter.number}/6 · {chapters.currentChapter.title}
              </span>
              <span className="quest-dist">
                <span
                  className="quest-arrow"
                  style={{ transform: `rotate(${bearingInfo.angleDeg}deg)` }}
                >
                  ▲
                </span>
                {quest.current.targetLabel} · {bearingInfo.distance}m
              </span>
            </div>
            <div className="quest-title">
              {finaleCompleted ? 'Free Exploration & Memories ✨' : quest.current.title}
            </div>
            <div className="quest-hint">
              {finaleCompleted
                ? 'Explore all 10 districts, replay attractions, or start your Journey Home.'
                : chapters.currentChapter.objective}
            </div>
          </div>
        )}
      </div>

      {/* Top-right Quick Actions & Live Minimap */}
      <div className="hud-top-right-stack">
        <div className="hud-top-actions">
          <button
            type="button"
            className="hud-pill-btn"
            onClick={toggleFullscreen}
            title="Toggle Browser Fullscreen"
          >
            {isFullscreen ? 'Exit ⛶' : 'Fullscreen ⛶'}
          </button>
          <button
            type="button"
            className="hud-pill-btn"
            onClick={() => openScrapbook('letters')}
            title="Open Story Scrapbook, Secret Letters, Roses & Star Promise"
          >
            Scrapbook 💌
          </button>
          <button
            type="button"
            className="hud-pill-btn"
            onClick={requestCameraReset}
            title="Center camera behind Sonakshi"
          >
            Reset Cam
          </button>
          <button
            type="button"
            className={`hud-pill-btn ${showTouchControls ? 'active' : ''}`}
            onClick={() => setShowTouchControls(!showTouchControls)}
            title="Toggle on-screen movement pad"
          >
            On-Screen Pad
          </button>
          <button
            type="button"
            className="hud-pill-btn"
            onClick={togglePause}
            title="Pause & Audio / Map Guide (Esc)"
          >
            Menu
          </button>
        </div>

        {gameMode === 'EXPLORING' && !hideBottomCardsForFinale && (
          <MinimapWidget visitedZones={visitedZones} targetPos={quest.current.targetPosition} />
        )}
      </div>

      {/* District Arrival Toast */}
      {bannerZone && gameMode === 'EXPLORING' && finalePhase !== 'guiding' && (
        <div key={`zone-${zoneBannerKey}`} className="zone-banner" role="status">
          <div className="zone-banner-eyebrow">
            {BIRTHDAY_CONFIG.zoneMessages[bannerZone.id].title.toUpperCase()}
          </div>
          <div className="zone-banner-title">{bannerZone.name}</div>
          <div className="zone-banner-sub">
            {BIRTHDAY_CONFIG.zoneMessages[bannerZone.id].note}
          </div>
        </div>
      )}

      {/* Reward / Collectible Toast */}
      {feedbackToast && (
        <div
          key={`toast-${feedbackToast.id}`}
          className="feedback-toast"
          style={{ borderColor: feedbackToast.accent }}
          role="status"
        >
          {feedbackToast.text}
        </div>
      )}

      {/* Contextual Bench Stand-Up Prompt OR Interactable Prompt */}
      {activeBenchId && gameMode === 'EXPLORING' && !activeDialogue && (
        <button
          type="button"
          className="interaction-prompt"
          style={{ borderColor: '#ffd59b' }}
          onClick={standUpFromBench}
        >
          <kbd>E</kbd>
          <div className="interaction-prompt-text">
            <strong>Sitting Together</strong>
            <span>Stand up &amp; keep exploring</span>
          </div>
        </button>
      )}

      {!activeBenchId &&
        activeInteractable &&
        gameMode === 'EXPLORING' &&
        !activeDialogue &&
        !hideBottomCardsForFinale && (
          <button
            type="button"
            className="interaction-prompt"
            style={{ borderColor: activeInteractable.accentColor }}
            onClick={triggerActiveInteraction}
          >
            <kbd>E</kbd>
            <div className="interaction-prompt-text">
              <strong>{activeInteractable.label}</strong>
              <span>
                {activeInteractable.id === 'finale-moon-gate'
                  ? `Locked · Need ${gardenProgress.summaryLabel}`
                  : activeInteractable.id === 'finale-birthday-cake' && finaleCompleted
                    ? 'Replay Birthday Celebration 🎂'
                    : activeInteractable.actionHint}
              </span>
            </div>
          </button>
        )}

      {/* Multi-line Dialogue Panel OR Companion Status Card */}
      {!hideBottomCardsForFinale && (
        activeDialogue ? (
          <DialoguePanel />
        ) : (
          <div className="message-card">
            <div className="message-heart">♡</div>
            <div className="message-body">
              <div className="message-header-row">
                <strong>{BIRTHDAY_CONFIG.senderName}</strong>
                <span className="companion-state-pill">
                  {COMPANION_STATE_LABEL[companionState]}
                </span>
              </div>
              <p>{companionMessage}</p>
            </div>
          </div>
        )
      )}

      {/* Controls & Expanded Companion Action Card */}
      {!hideBottomCardsForFinale && (
        <div className="controls-card">
          <strong>Explore &amp; Together</strong>
          <div>
            <kbd>WASD</kbd> / <kbd>Arrows</kbd> <span>Move</span>
          </div>
          <div>
            <kbd>Shift</kbd> <span>Run</span> · <kbd>Space</kbd> <span>Hop</span>
          </div>
          <div>
            <kbd>E</kbd> <span>Interact / Sit / Talk</span>
          </div>
          <div>
            <kbd>Drag</kbd> / <kbd>Scroll</kbd> <span>Orbit &amp; Zoom</span>
          </div>
          <div className="emote-row">
            <button type="button" className="emote-btn" onClick={() => triggerCompanionTalk()}>
              Talk
            </button>
            <button type="button" className="emote-btn" onClick={triggerWalkingTalk}>
              Walk 💬
            </button>
            <button type="button" className="emote-btn" onClick={presentRoseFromTanmay}>
              Give 🌹
            </button>
          </div>
          <div className="emote-row">
            <button type="button" className="emote-btn" onClick={triggerWave}>
              Wave
            </button>
            <button type="button" className="emote-btn" onClick={triggerCelebrate}>
              Cheer
            </button>
            <button type="button" className="emote-btn" onClick={toggleHoldingHands}>
              {holdingHands ? '♡ Let go' : '♡ Hold'}
            </button>
          </div>
        </div>
      )}

      <TouchControls />
    </>
  )
}
