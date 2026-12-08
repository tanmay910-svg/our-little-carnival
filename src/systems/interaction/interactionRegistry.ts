import { GARDEN_WISHES } from '../../data/memories/gardenWishes'
import { SECRET_LETTERS } from '../../data/memories/secretLetters'
import type { InteractableDefinition } from '../../types/game'

const CORE_INTERACTABLES: InteractableDefinition[] = [
  {
    id: 'ride-ferris-wheel',
    label: 'Sky Wheel',
    actionHint: 'Board with Tanmay',
    position: [0, 0, -30.5],
    range: 3.5,
    kind: 'attraction',
    accentColor: '#f5a6d7',
  },
  {
    id: 'ride-carousel',
    label: 'Enchanted Carousel',
    actionHint: 'Ride together',
    position: [17.5, 0, 7],
    range: 3.4,
    kind: 'attraction',
    accentColor: '#d8a9e8',
  },
  {
    id: 'game-ring-toss',
    label: 'Ring Toss Booth',
    actionHint: 'Play for tickets',
    position: [-23, 0, -7.2],
    range: 3.1,
    kind: 'minigame',
    accentColor: '#f5a6d7',
  },
  {
    id: 'game-balloon-pop',
    label: 'Balloon Pop Booth',
    actionHint: 'Play timed dart game',
    position: [-34, 0, -7.2],
    range: 3.1,
    kind: 'minigame',
    accentColor: '#c79cf5',
  },
  {
    id: 'game-basketball',
    label: 'Basketball Challenge',
    actionHint: 'Shoot hoops for tickets',
    position: [-46, 0, -7.2],
    range: 3.1,
    kind: 'minigame',
    accentColor: '#ffb570',
  },
  {
    id: 'game-duck-pond',
    label: 'Lucky Duck Pond',
    actionHint: 'Pick lucky floating ducks',
    position: [-48.5, 0, 0],
    range: 3.2,
    kind: 'minigame',
    accentColor: '#8ee3f5',
  },
  {
    id: 'game-whack-a-mole',
    label: 'Starlight Whack-a-Mole',
    actionHint: 'Play fast mallet challenge',
    position: [-34, 0, 7.2],
    range: 3.1,
    kind: 'minigame',
    accentColor: '#ff96b8',
  },
  {
    id: 'game-beanbag-toss',
    label: 'Beanbag Target Toss',
    actionHint: 'Aim & toss beanbags',
    position: [-46, 0, 7.2],
    range: 3.1,
    kind: 'minigame',
    accentColor: '#ffd59b',
  },
  {
    id: 'shop-prize-booth',
    label: 'Prize Booth',
    actionHint: 'Redeem carnival prizes',
    position: [-23, 0, 7.2],
    range: 3.2,
    kind: 'shop',
    accentColor: '#9ce2d0',
  },
  {
    id: 'rose-gift-gazebo',
    label: 'Tanmay’s Rose Surprise',
    actionHint: 'Receive a rose from Tanmay 🌹',
    position: [46.5, 0, 4.2],
    range: 3.0,
    kind: 'rose-gift',
    accentColor: '#ff8fb3',
  },
]

const BENCH_INTERACTABLES: InteractableDefinition[] = [
  {
    id: 'bench-plaza-view',
    label: 'Plaza Fountain Bench',
    actionHint: 'Sit together with Tanmay',
    position: [4.8, 0, -2.8],
    range: 2.3,
    kind: 'bench',
    accentColor: '#d8a9e8',
    benchYaw: -Math.PI * 0.75,
  },
  {
    id: 'bench-food-cafe',
    label: 'Lantern Café Bench',
    actionHint: 'Rest & chat together',
    position: [-30.0, 0, 25.0],
    range: 2.3,
    kind: 'bench',
    accentColor: '#ffbe8a',
    benchYaw: 0,
  },
  {
    id: 'bench-rose-gazebo',
    label: 'Rose Garden Bench',
    actionHint: 'Sit under the roses',
    position: [52.5, 0, 7.2],
    range: 2.3,
    kind: 'bench',
    accentColor: '#ff96b8',
    benchYaw: -Math.PI * 0.75,
  },
  {
    id: 'bench-moonlight-river',
    label: 'Riverside Lookout Bench',
    actionHint: 'Sit & watch the water lights',
    position: [24.0, 0, 21.0],
    range: 2.3,
    kind: 'bench',
    accentColor: '#9ed6ff',
    benchYaw: Math.PI,
  },
  {
    id: 'bench-whisper-overlook',
    label: 'Starlight Overlook Bench',
    actionHint: 'Gaze at the Ferris Wheel together',
    position: [-30.0, 0, -30.0],
    range: 2.3,
    kind: 'bench',
    accentColor: '#d9b5ff',
    benchYaw: Math.PI * 0.65,
  },
]

const FINALE_INTERACTABLES: InteractableDefinition[] = [
  {
    id: 'finale-moon-gate',
    label: 'Secret Garden Moon Gate',
    actionHint: 'Inspect Starlight Seal',
    position: [46.25, 0, -22.5],
    range: 3.1,
    kind: 'finale',
    accentColor: '#d8a9e8',
  },
  {
    id: 'finale-birthday-cake',
    label: 'Birthday Cake & Candles',
    actionHint: 'Light candles & celebrate 🎂',
    position: [47.6, 0, -34.6],
    range: 3.2,
    kind: 'finale',
    accentColor: '#ffd59b',
  },
]

const LETTER_INTERACTABLES: InteractableDefinition[] = SECRET_LETTERS.map((l) => ({
  id: l.id,
  label: `${l.numberLabel}: ${l.title}`,
  actionHint: 'Unseal & read Secret Letter',
  position: l.position,
  range: 2.35,
  kind: 'letter',
  accentColor: l.accentColor,
}))

const WISH_INTERACTABLES: InteractableDefinition[] = GARDEN_WISHES.map((w) => ({
  id: w.id,
  label: w.flowerName,
  actionHint: 'Awaken Garden Wish',
  position: [w.position[0], 0, w.position[2]],
  range: 2.3,
  kind: 'wish',
  accentColor: w.petalColor,
}))

export const WORLD_INTERACTABLES: InteractableDefinition[] = [
  ...CORE_INTERACTABLES,
  ...BENCH_INTERACTABLES,
  ...FINALE_INTERACTABLES,
  ...LETTER_INTERACTABLES,
  ...WISH_INTERACTABLES,
]

export const INTERACTABLE_MAP: Record<string, InteractableDefinition> =
  WORLD_INTERACTABLES.reduce(
    (acc, item) => {
      acc[item.id] = item
      return acc
    },
    {} as Record<string, InteractableDefinition>,
  )

export function findClosestInteractable(
  x: number,
  z: number,
  secretGardenUnlocked = true,
): InteractableDefinition | null {
  let best: InteractableDefinition | null = null
  let bestDistSq = Infinity

  for (const item of WORLD_INTERACTABLES) {
    if (item.id === 'finale-moon-gate' && secretGardenUnlocked) continue
    if (item.id === 'finale-birthday-cake' && !secretGardenUnlocked) continue

    const dx = x - item.position[0]
    const dz = z - item.position[2]
    const distSq = dx * dx + dz * dz
    if (distSq <= item.range * item.range && distSq < bestDistSq) {
      best = item
      bestDistSq = distSq
    }
  }

  return best
}
