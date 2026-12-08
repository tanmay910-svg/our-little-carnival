import { useState } from 'react'
import {
  ACTIVITY_KEEPSAKES,
  MYSTERY_GIFT_POOL,
  PRIZE_CATALOG,
} from '../../data/prizes'
import { useGameStore } from '../../store/gameStore'

export function PrizeBoothModal() {
  const prizeBoothOpen = useGameStore((s) => s.prizeBoothOpen)
  const closePrizeBooth = useGameStore((s) => s.closePrizeBooth)
  const tickets = useGameStore((s) => s.tickets)
  const ownedPrizes = useGameStore((s) => s.ownedPrizes)
  const unlockedMysteryGifts = useGameStore((s) => s.unlockedMysteryGifts)
  const unlockedKeepsakes = useGameStore((s) => s.unlockedKeepsakes)
  const redeemPrize = useGameStore((s) => s.redeemPrize)

  const [tab, setTab] = useState<'shop' | 'collection'>('shop')
  const [statusMessage, setStatusMessage] = useState<string | null>(null)

  if (!prizeBoothOpen) return null

  const collectedStandard = PRIZE_CATALOG.filter(
    (p) => !p.isMysteryBox && ownedPrizes.includes(p.id),
  )
  const collectedMystery = MYSTERY_GIFT_POOL.filter((g) =>
    unlockedMysteryGifts.includes(g.id),
  )
  const collectedKeepsakes = ACTIVITY_KEEPSAKES.filter((k) =>
    unlockedKeepsakes.includes(k.id),
  )
  const totalCollected =
    collectedStandard.length + collectedMystery.length + collectedKeepsakes.length

  return (
    <div className="minigame-backdrop" role="dialog" aria-modal="true" aria-label="Prize Booth">
      <div className="minigame-modal prize-modal">
        <div className="minigame-header">
          <div>
            <div className="eyebrow">GAME STREET · PRIZE REDEMPTION</div>
            <h2>Carnival Prize Booth 🎁</h2>
          </div>
          <div className="minigame-stats">
            <span className="stat-pill gold">🎟️ {tickets} Tickets</span>
            <span className="stat-pill">Keepsakes: {totalCollected}</span>
            <button type="button" className="secondary-btn" onClick={closePrizeBooth}>
              Close
            </button>
          </div>
        </div>

        <div className="prize-tabs">
          <button
            type="button"
            className={`prize-tab-btn ${tab === 'shop' ? 'active' : ''}`}
            onClick={() => setTab('shop')}
          >
            Redeem Prizes
          </button>
          <button
            type="button"
            className={`prize-tab-btn ${tab === 'collection' ? 'active' : ''}`}
            onClick={() => setTab('collection')}
          >
            My Collection ({totalCollected})
          </button>
        </div>

        {statusMessage && <div className="prize-status-bar">{statusMessage}</div>}

        {tab === 'shop' ? (
          <div className="prize-grid">
            {PRIZE_CATALOG.map((prize) => {
              const isMysteryDone =
                Boolean(prize.isMysteryBox) &&
                unlockedMysteryGifts.length >= MYSTERY_GIFT_POOL.length
              const owned = prize.isMysteryBox
                ? isMysteryDone
                : ownedPrizes.includes(prize.id)
              const canAfford = tickets >= prize.cost

              return (
                <div key={prize.id} className={`prize-card ${owned ? 'owned' : ''}`}>
                  <div className="prize-icon" style={{ borderColor: prize.accentColor }}>
                    {prize.icon}
                  </div>
                  <div className="prize-info">
                    <div className="prize-name">
                      {prize.name}{' '}
                      {prize.isMysteryBox && (
                        <span className="mystery-count-tag">
                          {unlockedMysteryGifts.length}/{MYSTERY_GIFT_POOL.length} Found
                        </span>
                      )}
                    </div>
                    <div className="prize-desc">{prize.description}</div>
                  </div>
                  <div className="prize-actions">
                    <span className="prize-cost">🎟️ {prize.cost}</span>
                    <button
                      type="button"
                      disabled={owned || !canAfford}
                      className={owned ? 'secondary-btn' : canAfford ? 'primary-btn' : 'disabled-btn'}
                      onClick={() => {
                        const result = redeemPrize(prize.id)
                        setStatusMessage(result.message)
                      }}
                    >
                      {owned
                        ? prize.isMysteryBox
                          ? 'All Opened ✓'
                          : 'Collected ✓'
                        : canAfford
                          ? prize.isMysteryBox
                            ? 'Open Box'
                            : 'Redeem'
                          : `Need ${prize.cost - tickets} more`}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="prize-grid">
            {totalCollected === 0 && (
              <div className="empty-collection">
                No prizes or keepsakes collected yet! Play Ring Toss or Balloon Pop, ride attractions, awaken Garden Wishes, or gather Starlight Gems.
              </div>
            )}

            {collectedStandard.map((prize) => (
              <div key={prize.id} className="prize-card owned">
                <div className="prize-icon" style={{ borderColor: prize.accentColor }}>
                  {prize.icon}
                </div>
                <div className="prize-info">
                  <div className="prize-name">{prize.name}</div>
                  <div className="prize-desc">{prize.description}</div>
                </div>
                <span className="collected-badge">Booth Prize ✓</span>
              </div>
            ))}

            {collectedMystery.map((gift) => (
              <div key={gift.id} className="prize-card owned">
                <div className="prize-icon" style={{ borderColor: gift.accentColor }}>
                  {gift.icon}
                </div>
                <div className="prize-info">
                  <div className="prize-name">{gift.name}</div>
                  <div className="prize-desc">{gift.description}</div>
                </div>
                <span className="collected-badge">Mystery Gift ✓</span>
              </div>
            ))}

            {ACTIVITY_KEEPSAKES.map((keepsake) => {
              const unlocked = unlockedKeepsakes.includes(keepsake.id)
              return (
                <div key={keepsake.id} className={`prize-card ${unlocked ? 'owned' : ''}`}>
                  <div className="prize-icon" style={{ borderColor: keepsake.accentColor }}>
                    {unlocked ? keepsake.icon : '🔒'}
                  </div>
                  <div className="prize-info">
                    <div className="prize-name">{keepsake.name}</div>
                    <div className="prize-desc">
                      {unlocked ? keepsake.description : `Unlock: ${keepsake.unlockHint}`}
                    </div>
                  </div>
                  <span className={unlocked ? 'collected-badge' : 'locked-badge'}>
                    {unlocked ? 'Keepsake ✓' : 'Locked'}
                  </span>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
