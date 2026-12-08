export type ZoneId =
  | 'grand-entrance'
  | 'central-plaza'
  | 'sky-district'
  | 'game-street'
  | 'food-avenue'
  | 'fantasy-garden'
  | 'rose-garden'
  | 'moonlight-walk'
  | 'hidden-cove'
  | 'secret-garden'

export type CompanionState =
  | 'FOLLOW'
  | 'IDLE'
  | 'APPROACH'
  | 'INTERACT'
  | 'DIALOGUE'
  | 'HOLD_HANDS'
  | 'RIDE_TOGETHER'
  | 'SIT_TOGETHER'
  | 'PRESENT_ROSE'
  | 'CELEBRATION'

export type GameMode =
  | 'EXPLORING'
  | 'PAUSED'
  | 'RIDE'
  | 'MINIGAME'
  | 'DIALOGUE'
  | 'FINALE'
  | 'CINEMATIC'
  | 'CREDITS'

export type CinematicId = 'opening' | 'journey_home'

export type StoryChapterId =
  | 'chapter-1'
  | 'chapter-2'
  | 'chapter-3'
  | 'chapter-4'
  | 'chapter-5'
  | 'chapter-6'

export interface StoryChapterDefinition {
  id: StoryChapterId
  number: number
  title: string
  subtitle: string
  objective: string
  introLine: string
}

export type MovementMode = 'idle' | 'walk' | 'run' | 'jump'

export type ActiveRide = 'ferris-wheel' | 'carousel' | null

export type ActiveMiniGame =
  | 'ring-toss'
  | 'balloon-pop'
  | 'basketball'
  | 'duck-pond'
  | 'whack-a-mole'
  | 'beanbag-toss'
  | null

export type ScrapbookTab = 'letters' | 'promise' | 'wishes' | 'roses' | 'notes'

export type FinalePhase =
  | 'locked'
  | 'unlocked'
  | 'journey_invite'
  | 'guiding'
  | 'in_garden'
  | 'celebrating'
  | 'hugging'
  | 'letter'
  | 'completed'

export type RoseColorVariant = 'red' | 'pink' | 'white' | 'lavender' | 'golden'

export interface CollectibleRose {
  id: string
  name: string
  variant: RoseColorVariant
  isGolden?: boolean
  zoneId: ZoneId
  position: [number, number, number]
  note: string
}

export interface GiftRoseEntry {
  id: string
  title: string
  variant: RoseColorVariant
  message: string
  receivedAt: string
}

export interface InteractableDefinition {
  id: string
  label: string
  actionHint: string
  position: [number, number, number]
  range: number
  kind: 'attraction' | 'minigame' | 'shop' | 'letter' | 'wish' | 'finale' | 'bench' | 'rose-gift'
  accentColor: string
  benchYaw?: number
}

export interface PrizeItem {
  id: string
  name: string
  description: string
  cost: number
  icon: string
  accentColor: string
  isMysteryBox?: boolean
}

export interface MysteryGift {
  id: string
  name: string
  description: string
  icon: string
  accentColor: string
}

export interface KeepsakeItem {
  id: string
  name: string
  description: string
  unlockHint: string
  icon: string
  accentColor: string
}

export interface CollectibleStar {
  id: string
  name: string
  zoneId: ZoneId
  position: [number, number, number]
}

export type DialogueMood = 'warm' | 'playful' | 'romantic' | 'excited'

export interface DialogueLine {
  speaker: string
  text: string
  mood?: DialogueMood
}

export type DialogueCategory =
  | 'greeting'
  | 'zone'
  | 'ferris'
  | 'carousel'
  | 'minigame'
  | 'garden'
  | 'food'
  | 'rose'
  | 'moonlight'
  | 'hidden'
  | 'walking'
  | 'star'
  | 'prize'
  | 'romantic'
  | 'playful'

export interface DialogueSequence {
  id: string
  category: DialogueCategory
  zoneId?: ZoneId
  cooldownSeconds?: number
  companionAnim?: 'talk' | 'wave' | 'celebrate'
  lines: DialogueLine[]
}

export interface SecretLetter {
  id: string
  numberLabel: string
  title: string
  zoneId: ZoneId
  zoneHint: string
  position: [number, number, number]
  epigraph: string
  paragraphs: string[]
  signOff: string
  accentColor: string
}

export interface GardenWish {
  id: string
  flowerName: string
  petalColor: string
  position: [number, number, number]
  wishTitle: string
  wishMessage: string
  tanmayReply: string
}

export interface ZoneDefinition {
  id: ZoneId
  name: string
  subtitle: string
  accentColor: string
  center: [number, number, number]
  /** Priority when multiple zone volumes overlap (higher wins) */
  priority: number
  bounds:
    | { type: 'circle'; x: number; z: number; radius: number }
    | { type: 'box'; minX: number; maxX: number; minZ: number; maxZ: number }
  companionArrivalLine: string
}

export interface CircleCollider {
  type: 'circle'
  id: string
  x: number
  z: number
  radius: number
}

export interface BoxCollider {
  type: 'box'
  id: string
  minX: number
  maxX: number
  minZ: number
  maxZ: number
}

export type WorldCollider = CircleCollider | BoxCollider
