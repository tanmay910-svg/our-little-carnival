import { BIRTHDAY_CONFIG } from '../../data/birthdayConfig'
import { COLLECTIBLE_ROSES, STAR_COLLECTIBLES } from '../../data/collectibles'
import { GARDEN_WISHES } from '../../data/memories/gardenWishes'
import { SECRET_LETTERS } from '../../data/memories/secretLetters'
import { useGameStore } from '../../store/gameStore'

export function ScrapbookModal() {
  const scrapbookOpen = useGameStore((s) => s.scrapbookOpen)
  const scrapbookTab = useGameStore((s) => s.scrapbookTab)
  const selectedLetterId = useGameStore((s) => s.selectedLetterId)
  const selectedWishId = useGameStore((s) => s.selectedWishId)
  const unlockedLetterIds = useGameStore((s) => s.unlockedLetterIds)
  const unlockedWishIds = useGameStore((s) => s.unlockedWishIds)
  const collectedStarIds = useGameStore((s) => s.collectedStarIds)
  const collectedRoseIds = useGameStore((s) => s.collectedRoseIds)
  const giftRoses = useGameStore((s) => s.giftRoses)
  const secretGardenUnlocked = useGameStore((s) => s.secretGardenUnlocked)
  const finaleCompleted = useGameStore((s) => s.finaleCompleted)
  const openScrapbook = useGameStore((s) => s.openScrapbook)
  const closeScrapbook = useGameStore((s) => s.closeScrapbook)
  const replayFinale = useGameStore((s) => s.replayFinale)

  if (!scrapbookOpen) return null

  const activeLetter =
    SECRET_LETTERS.find((l) => l.id === selectedLetterId) ??
    SECRET_LETTERS.find((l) => unlockedLetterIds.includes(l.id)) ??
    SECRET_LETTERS[0]

  const activeLetterUnlocked = unlockedLetterIds.includes(activeLetter.id)

  return (
    <div className="minigame-backdrop" role="dialog" aria-modal="true" aria-label="Story Scrapbook">
      <div className="minigame-modal scrapbook-modal">
        <div className="minigame-header">
          <div>
            <div className="eyebrow">
              {BIRTHDAY_CONFIG.carnivalTitle.toUpperCase()} · KEEPSAKE JOURNAL
            </div>
            <h2>{BIRTHDAY_CONFIG.recipientName}’s Story Scrapbook 💌</h2>
          </div>
          <button type="button" className="secondary-btn" onClick={closeScrapbook}>
            Close
          </button>
        </div>

        <div className="prize-tabs">
          <button
            type="button"
            className={`prize-tab-btn ${scrapbookTab === 'letters' ? 'active' : ''}`}
            onClick={() => openScrapbook('letters', selectedLetterId, null)}
          >
            Secret Letters ({unlockedLetterIds.length}/{SECRET_LETTERS.length})
          </button>
          <button
            type="button"
            className={`prize-tab-btn ${scrapbookTab === 'promise' ? 'active' : ''}`}
            onClick={() => openScrapbook('promise')}
          >
            Star Promise ({collectedStarIds.length}/{STAR_COLLECTIBLES.length})
          </button>
          <button
            type="button"
            className={`prize-tab-btn ${scrapbookTab === 'wishes' ? 'active' : ''}`}
            onClick={() => openScrapbook('wishes', null, selectedWishId)}
          >
            Garden Wishes ({unlockedWishIds.length}/{GARDEN_WISHES.length})
          </button>
          <button
            type="button"
            className={`prize-tab-btn ${scrapbookTab === 'roses' ? 'active' : ''}`}
            onClick={() => openScrapbook('roses')}
          >
            Roses 🌹 ({collectedRoseIds.length + giftRoses.length})
          </button>
          <button
            type="button"
            className={`prize-tab-btn ${scrapbookTab === 'notes' ? 'active' : ''}`}
            onClick={() => openScrapbook('notes')}
          >
            Birthday Notes
          </button>
        </div>

        {scrapbookTab === 'letters' && (
          <div className="scrapbook-split">
            <div className="scrapbook-list">
              {SECRET_LETTERS.map((letter) => {
                const unlocked = unlockedLetterIds.includes(letter.id)
                const isSelected = activeLetter.id === letter.id
                return (
                  <button
                    key={letter.id}
                    type="button"
                    className={`scrapbook-list-item ${isSelected ? 'selected' : ''} ${unlocked ? 'unlocked' : ''}`}
                    onClick={() => openScrapbook('letters', letter.id, null)}
                  >
                    <span className="scrapbook-icon">{unlocked ? '💌' : '🔒'}</span>
                    <div>
                      <div className="scrapbook-item-title">
                        {letter.numberLabel} · {unlocked ? letter.title : 'Sealed Envelope'}
                      </div>
                      <div className="scrapbook-item-sub">
                        {unlocked ? 'Discovered ✓' : letter.zoneHint}
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>

            <div className="scrapbook-reader">
              {activeLetterUnlocked ? (
                <>
                  <div className="eyebrow" style={{ color: activeLetter.accentColor }}>
                    {activeLetter.numberLabel}
                  </div>
                  <h3>{activeLetter.title}</h3>
                  <p className="letter-epigraph">{activeLetter.epigraph}</p>
                  {activeLetter.paragraphs.map((p, idx) => (
                    <p key={idx} className="letter-paragraph">
                      {p}
                    </p>
                  ))}
                  <div className="letter-signoff">{activeLetter.signOff}</div>
                </>
              ) : (
                <div className="letter-locked-box">
                  <div className="locked-seal">✉️</div>
                  <h3>{activeLetter.numberLabel} is Still Sealed</h3>
                  <p>{activeLetter.zoneHint}.</p>
                  <span className="zone-item-sub">
                    Walk up to the glowing envelope in the park and press E to unseal it!
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        {scrapbookTab === 'promise' && (
          <div className="promise-scroll">
            <div className="promise-header">
              <h3>The Starlight Promise</h3>
              <span>
                {collectedStarIds.length}/{STAR_COLLECTIBLES.length} lines revealed by Starlight Gems
              </span>
            </div>
            <div className="promise-lines">
              {BIRTHDAY_CONFIG.starPromiseLines.map((line, idx) => {
                const revealed = idx < collectedStarIds.length
                return (
                  <div key={idx} className={`promise-line ${revealed ? 'revealed' : 'locked'}`}>
                    <span className="promise-star">{revealed ? '✦' : '✧'}</span>
                    <span>
                      {revealed
                        ? line
                        : `${idx + 1}. Gather another Starlight Gem across the carnival to reveal this promise...`}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {scrapbookTab === 'wishes' && (
          <div className="prize-grid">
            {GARDEN_WISHES.map((wish) => {
              const unlocked = unlockedWishIds.includes(wish.id)
              const highlighted = selectedWishId === wish.id
              return (
                <div
                  key={wish.id}
                  className={`prize-card ${unlocked ? 'owned' : ''} ${highlighted ? 'highlighted-wish' : ''}`}
                >
                  <div className="prize-icon" style={{ borderColor: wish.petalColor }}>
                    {unlocked ? '🌸' : '🌱'}
                  </div>
                  <div className="prize-info">
                    <div className="prize-name">
                      {wish.flowerName} {unlocked ? `— ${wish.wishTitle}` : ''}
                    </div>
                    <div className="prize-desc">
                      {unlocked
                        ? wish.wishMessage
                        : 'Waiting in Fantasy Garden — approach this glowing bloom and press E to awaken its wish.'}
                    </div>
                  </div>
                  <span className={unlocked ? 'collected-badge' : 'locked-badge'}>
                    {unlocked ? 'Bloomed ✓' : 'Sleeping'}
                  </span>
                </div>
              )
            })}
          </div>
        )}

        {scrapbookTab === 'roses' && (
          <div className="prize-grid">
            {giftRoses.map((gift) => (
              <div key={gift.id} className="prize-card owned">
                <div className="prize-icon" style={{ borderColor: '#ffd59b' }}>
                  🌹
                </div>
                <div className="prize-info">
                  <div className="prize-name">
                    {gift.title} · <small>From Tanmay ({gift.receivedAt})</small>
                  </div>
                  <div className="prize-desc">{gift.message}</div>
                </div>
                <span className="collected-badge">Gifted ♡</span>
              </div>
            ))}
            {COLLECTIBLE_ROSES.map((rose) => {
              const collected = collectedRoseIds.includes(rose.id)
              return (
                <div key={rose.id} className={`prize-card ${collected ? 'owned' : ''}`}>
                  <div
                    className="prize-icon"
                    style={{ borderColor: rose.isGolden ? '#ffd59b' : '#ff96b8' }}
                  >
                    {rose.isGolden ? '✨' : '🌹'}
                  </div>
                  <div className="prize-info">
                    <div className="prize-name">
                      {rose.name} {rose.isGolden ? '(Rare Golden Rose)' : ''}
                    </div>
                    <div className="prize-desc">
                      {collected
                        ? rose.note
                        : `Waiting in ${rose.zoneId.replace('-', ' ')} — walk close to collect!`}
                    </div>
                  </div>
                  <span className={collected ? 'collected-badge' : 'locked-badge'}>
                    {collected ? 'Collected ✓' : 'Wild Bloom'}
                  </span>
                </div>
              )
            })}
          </div>
        )}

        {scrapbookTab === 'notes' && (
          <div className="notes-grid">
            <div className="pause-section">
              <h3>Notes from {BIRTHDAY_CONFIG.senderName}</h3>
              <ul className="notes-list">
                {BIRTHDAY_CONFIG.personalNotes.map((note, idx) => (
                  <li key={idx}>{note}</li>
                ))}
              </ul>
              <div className="finale-teaser-box">
                <div className="eyebrow">SECRET GARDEN FINALE</div>
                <strong>{BIRTHDAY_CONFIG.finaleLetter.title}</strong>
                <p>
                  {finaleCompleted
                    ? `${BIRTHDAY_CONFIG.finaleLetter.salutation} ${BIRTHDAY_CONFIG.finaleLetter.paragraphs[0]}`
                    : secretGardenUnlocked
                      ? 'The Secret Garden Moon Gate is open! Step up to the birthday table inside the gazebo to light the candles.'
                      : 'Collect 4 Starlight Gems and 2 Secret Letters to unlock the Secret Garden Moon Gate and your birthday celebration.'}
                </p>
                {secretGardenUnlocked && (
                  <button
                    type="button"
                    className="primary-btn dialogue-btn"
                    style={{ justifySelf: 'start', marginTop: 6 }}
                    onClick={replayFinale}
                  >
                    {finaleCompleted ? 'Replay Birthday Finale 🎂' : 'Start Birthday Celebration 🎂'}
                  </button>
                )}
              </div>
            </div>

            <div className="pause-section">
              <h3>Favourite Things Edition</h3>
              <div className="fav-list">
                {BIRTHDAY_CONFIG.favouriteThings.map((fav, idx) => (
                  <div key={idx} className="fav-item">
                    <span className="fav-icon">{fav.icon}</span>
                    <div>
                      <div className="prize-name">{fav.label}</div>
                      <div className="prize-desc">{fav.note}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
