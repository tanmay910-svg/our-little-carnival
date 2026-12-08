import { CARNIVAL_DIALOGUES } from '../../data/dialogue/carnivalDialogues'
import type {
  ActiveRide,
  DialogueCategory,
  DialogueSequence,
  ZoneId,
} from '../../types/game'

const lastPlayedAt = new Map<string, number>()

export function resetDialogueCooldowns(): void {
  lastPlayedAt.clear()
}

export function selectContextualDialogue(params: {
  zoneId: ZoneId
  activeRide: ActiveRide
  preferredCategory?: DialogueCategory
  nowMs?: number
}): DialogueSequence {
  const { zoneId, activeRide, preferredCategory, nowMs = Date.now() } = params

  let candidates: DialogueSequence[] = []

  if (preferredCategory) {
    candidates = CARNIVAL_DIALOGUES.filter((d) => d.category === preferredCategory)
  } else if (activeRide === 'ferris-wheel') {
    candidates = CARNIVAL_DIALOGUES.filter((d) => d.category === 'ferris')
  } else if (activeRide === 'carousel') {
    candidates = CARNIVAL_DIALOGUES.filter((d) => d.category === 'carousel')
  } else {
    // Mix zone-specific conversations + warm/playful general chats
    const zoneMatches = CARNIVAL_DIALOGUES.filter(
      (d) =>
        d.zoneId === zoneId &&
        (d.category === 'zone' ||
          d.category === 'greeting' ||
          d.category === 'garden' ||
          d.category === 'food' ||
          d.category === 'rose' ||
          d.category === 'moonlight' ||
          d.category === 'hidden'),
    )
    const generalMatches = CARNIVAL_DIALOGUES.filter(
      (d) => d.category === 'romantic' || d.category === 'playful' || d.category === 'walking',
    )
    candidates = [...zoneMatches, ...generalMatches]
  }

  if (candidates.length === 0) {
    candidates = CARNIVAL_DIALOGUES
  }

  // Prefer sequences whose cooldown has elapsed
  const ready = candidates.filter((seq) => {
    const prev = lastPlayedAt.get(seq.id)
    if (prev === undefined) return true
    const cooldownMs = (seq.cooldownSeconds ?? 30) * 1000
    return nowMs - prev >= cooldownMs
  })

  const pool = ready.length > 0 ? ready : candidates

  // Pick the least-recently-played sequence in pool
  let chosen = pool[0]
  let oldestTs = lastPlayedAt.get(chosen.id) ?? -1
  for (const seq of pool) {
    const ts = lastPlayedAt.get(seq.id) ?? -1
    if (ts < oldestTs) {
      oldestTs = ts
      chosen = seq
    }
  }

  lastPlayedAt.set(chosen.id, nowMs)
  return chosen
}
