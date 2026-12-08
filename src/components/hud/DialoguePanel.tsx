import { useEffect } from 'react'
import { useGameStore } from '../../store/gameStore'

export function DialoguePanel() {
  const activeDialogue = useGameStore((s) => s.activeDialogue)
  const dialogueLineIndex = useGameStore((s) => s.dialogueLineIndex)
  const advanceDialogue = useGameStore((s) => s.advanceDialogue)
  const closeDialogue = useGameStore((s) => s.closeDialogue)

  useEffect(() => {
    if (!activeDialogue) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault()
        advanceDialogue()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [activeDialogue, advanceDialogue])

  if (!activeDialogue) return null

  const line = activeDialogue.lines[dialogueLineIndex]
  if (!line) return null

  const isLast = dialogueLineIndex >= activeDialogue.lines.length - 1
  const isSonakshi = line.speaker === 'Sonakshi'

  return (
    <div className="dialogue-panel" role="dialog" aria-label="Conversation">
      <div className={`dialogue-avatar ${isSonakshi ? 'sonakshi' : 'tanmay'}`}>
        <span>{isSonakshi ? 'S' : 'T'}</span>
      </div>

      <div className="dialogue-content">
        <div className="dialogue-top-row">
          <div className="dialogue-speaker-group">
            <strong>{line.speaker}</strong>
            {line.mood && <span className="dialogue-mood-tag">{line.mood}</span>}
          </div>
          <span className="dialogue-counter">
            {dialogueLineIndex + 1} / {activeDialogue.lines.length}
          </span>
        </div>

        <p className="dialogue-text">{line.text}</p>

        <div className="dialogue-actions">
          <button type="button" className="secondary-btn dialogue-btn" onClick={closeDialogue}>
            Close
          </button>
          <button type="button" className="primary-btn dialogue-btn" onClick={advanceDialogue}>
            {isLast ? 'Finish ♡' : 'Next ▸'}
          </button>
        </div>
      </div>
    </div>
  )
}
