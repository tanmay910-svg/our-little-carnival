import { useState } from 'react'
import { BIRTHDAY_CONFIG } from '../../data/birthdayConfig'
import { COLLECTIBLE_ROSES, STAR_COLLECTIBLES } from '../../data/collectibles'
import { GARDEN_WISHES } from '../../data/memories/gardenWishes'
import { SECRET_LETTERS } from '../../data/memories/secretLetters'
import {
  ACTIVITY_KEEPSAKES,
  MYSTERY_GIFT_POOL,
  PRIZE_MAP,
} from '../../data/prizes'
import { CARNIVAL_ZONES } from '../../data/zones'
import { requestCameraReset } from '../../game/player/playerState'
import { useGameStore } from '../../store/gameStore'
import { carnivalAudio } from '../../systems/audio/carnivalAudio'
import { evaluateStoryChapters } from '../../systems/progression/chapterSystem'

export function PauseMenu() {
  const isPaused = useGameStore((s) => s.isPaused)
  const setPaused = useGameStore((s) => s.setPaused)
  const currentZone = useGameStore((s) => s.currentZone)
  const visitedZones = useGameStore((s) => s.visitedZones)
  const tickets = useGameStore((s) => s.tickets)
  const collectedStarIds = useGameStore((s) => s.collectedStarIds)
  const collectedRoseIds = useGameStore((s) => s.collectedRoseIds)
  const giftRoses = useGameStore((s) => s.giftRoses)
  const unlockedLetterIds = useGameStore((s) => s.unlockedLetterIds)
  const unlockedWishIds = useGameStore((s) => s.unlockedWishIds)
  const completedMiniGames = useGameStore((s) => s.completedMiniGames)
  const ownedPrizes = useGameStore((s) => s.ownedPrizes)
  const unlockedMysteryGifts = useGameStore((s) => s.unlockedMysteryGifts)
  const unlockedKeepsakes = useGameStore((s) => s.unlockedKeepsakes)
  const cameraSensitivity = useGameStore((s) => s.cameraSensitivity)
  const setCameraSensitivity = useGameStore((s) => s.setCameraSensitivity)
  const audioMuted = useGameStore((s) => s.audioMuted)
  const setAudioMuted = useGameStore((s) => s.setAudioMuted)
  const audioVolume = useGameStore((s) => s.audioVolume)
  const setAudioVolume = useGameStore((s) => s.setAudioVolume)
  const musicVolume = useGameStore((s) => s.musicVolume)
  const setMusicVolume = useGameStore((s) => s.setMusicVolume)
  const ambienceVolume = useGameStore((s) => s.ambienceVolume)
  const setAmbienceVolume = useGameStore((s) => s.setAmbienceVolume)
  const showTouchControls = useGameStore((s) => s.showTouchControls)
  const setShowTouchControls = useGameStore((s) => s.setShowTouchControls)
  const openScrapbook = useGameStore((s) => s.openScrapbook)
  const secretGardenUnlocked = useGameStore((s) => s.secretGardenUnlocked)
  const finaleCompleted = useGameStore((s) => s.finaleCompleted)
  const openingCompleted = useGameStore((s) => s.openingCompleted)
  const endingCompleted = useGameStore((s) => s.endingCompleted)
  const isFullscreen = useGameStore((s) => s.isFullscreen)
  const toggleFullscreen = useGameStore((s) => s.toggleFullscreen)
  const replayOpening = useGameStore((s) => s.replayOpening)
  const replayFinale = useGameStore((s) => s.replayFinale)
  const replayJourneyHome = useGameStore((s) => s.replayJourneyHome)
  const resetProgress = useGameStore((s) => s.resetProgress)

  const [confirmReset, setConfirmReset] = useState(false)

  if (!isPaused) return null

  const chapterEval = evaluateStoryChapters({
    openingCompleted,
    visitedZones,
    completedMiniGames,
    collectedRoseIds,
    giftRoseCount: giftRoses.length,
    finaleCompleted,
    endingCompleted,
  })

  return (
    <div className="pause-backdrop" role="dialog" aria-modal="true" aria-label="Carnival Menu">
      <div className="pause-card">
        <div className="pause-header">
          <div>
            <div className="eyebrow">{BIRTHDAY_CONFIG.carnivalTitle.toUpperCase()}</div>
            <h2>Carnival Guide &amp; Collection</h2>
          </div>
          <button
            type="button"
            className="pause-close-btn"
            onClick={() => {
              setConfirmReset(false)
              setPaused(false)
            }}
          >
            Resume
          </button>
        </div>

        <div className="pause-grid">
          {/* Story Chapters & Discovered Zones */}
          <div className="pause-section">
            <h3>
              Story Chapters ({chapterEval.completedChapterIds.length}/{chapterEval.chapters.length})
            </h3>
            <div className="zone-checklist" style={{ maxHeight: 165, marginBottom: 10 }}>
              {chapterEval.chapters.map((ch) => {
                const isCurrent = ch.id === chapterEval.currentChapter.id && !ch.completed
                return (
                  <div
                    key={ch.id}
                    className={`zone-item ${ch.completed ? 'visited' : ''} ${isCurrent ? 'here' : ''}`}
                  >
                    <span
                      className="zone-dot"
                      style={{
                        background: ch.completed ? '#7ee6b2' : isCurrent ? '#ffd77a' : '#5b4a70',
                      }}
                    />
                    <div>
                      <div className="zone-item-name">
                        Ch {ch.number}: {ch.title}{' '}
                        {isCurrent && <span className="here-tag">Active</span>}
                        {ch.completed && <span className="here-tag">Done</span>}
                      </div>
                      <div className="zone-item-sub">{ch.objective}</div>
                    </div>
                  </div>
                )
              })}
            </div>

            <h3>
              Carnival Zones ({visitedZones.length}/{CARNIVAL_ZONES.length})
            </h3>
            <div className="zone-checklist">
              {CARNIVAL_ZONES.map((z) => {
                const visited = visitedZones.includes(z.id)
                const isHere = currentZone === z.id
                return (
                  <div
                    key={z.id}
                    className={`zone-item ${visited ? 'visited' : ''} ${isHere ? 'here' : ''}`}
                  >
                    <span
                      className="zone-dot"
                      style={{ background: visited ? z.accentColor : '#5b4a70' }}
                    />
                    <div>
                      <div className="zone-item-name">
                        {z.name} {isHere && <span className="here-tag">Here</span>}
                      </div>
                      <div className="zone-item-sub">{z.subtitle}</div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Bag, Scrapbook, Camera & Audio Settings */}
          <div className="pause-section">
            <h3>
              Story &amp; Bag · 🎟️ {tickets} · ✦ {collectedStarIds.length}/{STAR_COLLECTIBLES.length}
            </h3>
            <div className="pause-story-stats">
              <span>💌 Letters: {unlockedLetterIds.length}/{SECRET_LETTERS.length}</span>
              <span>🌹 Roses: {collectedRoseIds.length}/{COLLECTIBLE_ROSES.length} (+{giftRoses.length} Gifts)</span>
              <span>🌸 Wishes: {unlockedWishIds.length}/{GARDEN_WISHES.length}</span>
            </div>
            <div className="pause-bag-row">
              {ownedPrizes.length === 0 &&
              unlockedMysteryGifts.length === 0 &&
              unlockedKeepsakes.length === 0 ? (
                <span className="zone-item-sub">No prizes yet — visit Games Street’s Prize Booth!</span>
              ) : (
                <>
                  {ownedPrizes.map((id) => {
                    const prize = PRIZE_MAP[id]
                    if (!prize || prize.isMysteryBox) return null
                    return (
                      <span key={id} className="bag-chip" title={prize.description}>
                        {prize.icon} {prize.name}
                      </span>
                    )
                  })}
                  {unlockedMysteryGifts.map((id) => {
                    const gift = MYSTERY_GIFT_POOL.find((g) => g.id === id)
                    if (!gift) return null
                    return (
                      <span key={id} className="bag-chip" title={gift.description}>
                        {gift.icon} {gift.name}
                      </span>
                    )
                  })}
                  {unlockedKeepsakes.map((id) => {
                    const ks = ACTIVITY_KEEPSAKES.find((k) => k.id === id)
                    if (!ks) return null
                    return (
                      <span key={id} className="bag-chip" title={ks.description}>
                        {ks.icon} {ks.name}
                      </span>
                    )
                  })}
                </>
              )}
            </div>

            <div className="setting-buttons" style={{ marginTop: 10 }}>
              <button
                type="button"
                className="secondary-btn"
                onClick={() => {
                  setPaused(false)
                  openScrapbook('letters')
                }}
              >
                Open Story Scrapbook 💌
              </button>
              <button
                type="button"
                className="secondary-btn"
                onClick={() => {
                  setPaused(false)
                  replayOpening()
                }}
              >
                Replay Opening 🚌
              </button>
              {secretGardenUnlocked && (
                <button
                  type="button"
                  className="primary-btn"
                  onClick={replayFinale}
                >
                  Replay Finale 🎂
                </button>
              )}
              {(finaleCompleted || endingCompleted) && (
                <button
                  type="button"
                  className="primary-btn"
                  onClick={() => {
                    setPaused(false)
                    replayJourneyHome()
                  }}
                >
                  Journey Home 🌙
                </button>
              )}
            </div>

            <h3 style={{ marginTop: 12 }}>Camera &amp; Comfort</h3>
            <label className="setting-row">
              <span>Camera Sensitivity ({cameraSensitivity.toFixed(1)}x)</span>
              <input
                type="range"
                min={0.4}
                max={2.0}
                step={0.1}
                value={cameraSensitivity}
                onChange={(e) => setCameraSensitivity(Number(e.target.value))}
              />
            </label>

            <div className="setting-buttons">
              <button
                type="button"
                className="secondary-btn"
                onClick={toggleFullscreen}
              >
                {isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen ⛶'}
              </button>
              <button
                type="button"
                className="secondary-btn"
                onClick={() => {
                  requestCameraReset()
                  setPaused(false)
                }}
              >
                Reset Camera View
              </button>
              <button
                type="button"
                className="secondary-btn"
                onClick={() => setShowTouchControls(!showTouchControls)}
              >
                {showTouchControls ? 'Hide On-Screen Pad' : 'Show On-Screen Pad'}
              </button>
            </div>

            <h3 style={{ marginTop: 12 }}>Audio &amp; Save · 🎵 {carnivalAudio.getCurrentThemeLabel()}</h3>
            <label className="setting-row">
              <span>District Music ({Math.round(musicVolume * 100)}%)</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={musicVolume}
                onChange={(e) => setMusicVolume(Number(e.target.value))}
              />
            </label>
            <label className="setting-row">
              <span>Park Ambience ({Math.round(ambienceVolume * 100)}%)</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={ambienceVolume}
                onChange={(e) => setAmbienceVolume(Number(e.target.value))}
              />
            </label>
            <label className="setting-row">
              <span>Sound Effects ({Math.round(audioVolume * 100)}%)</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={audioVolume}
                onChange={(e) => setAudioVolume(Number(e.target.value))}
              />
            </label>
            <div className="setting-buttons">
              <button
                type="button"
                className="secondary-btn"
                onClick={() => setAudioMuted(!audioMuted)}
              >
                {audioMuted ? 'Unmute Sound' : 'Mute Sound'}
              </button>
              <button
                type="button"
                className="secondary-btn"
                onClick={() => {
                  if (!confirmReset) {
                    setConfirmReset(true)
                    return
                  }
                  resetProgress()
                  setConfirmReset(false)
                }}
              >
                {confirmReset ? 'Click Again to Confirm Reset' : 'Reset Saved Progress'}
              </button>
            </div>
          </div>
        </div>

        <div className="pause-footer">
          <span>Progress auto-saves locally · Explore Secret Letters, Star Promise &amp; Garden Wishes.</span>
          <button
            type="button"
            className="primary-btn"
            onClick={() => {
              setConfirmReset(false)
              setPaused(false)
            }}
          >
            Continue Exploring ✨
          </button>
        </div>
      </div>
    </div>
  )
}
