import { ZONE_MAP } from '../../data/zones'
import type { ActiveMiniGame, ZoneId } from '../../types/game'
import { getSecretGardenProgress } from './finaleProgression'

export interface QuestStepInfo {
  id: string
  stepNumber: number
  totalSteps: number
  title: string
  hint: string
  targetZoneId: ZoneId
  targetPosition: [number, number, number]
  targetLabel: string
  completed: boolean
}

export interface QuestStateInput {
  visitedZones: ZoneId[]
  completedRides: string[]
  completedMiniGames: ActiveMiniGame[]
  collectedStarIds: string[]
  unlockedLetterIds: string[]
  secretGardenUnlocked: boolean
  finaleCompleted: boolean
}

export function evaluateMainQuest(input: QuestStateInput): {
  current: QuestStepInfo
  steps: QuestStepInfo[]
  completedCount: number
} {
  const {
    visitedZones,
    completedRides,
    completedMiniGames,
    collectedStarIds,
    unlockedLetterIds,
    secretGardenUnlocked,
    finaleCompleted,
  } = input

  const gardenProg = getSecretGardenProgress(collectedStarIds, unlockedLetterIds)

  const rawSteps: Array<Omit<QuestStepInfo, 'stepNumber' | 'totalSteps'>> = [
    {
      id: 'quest-plaza',
      title: 'Explore Main Carnival Plaza',
      hint: 'Walk north through the Welcome Arch into Central Plaza’s Starlight Fountain.',
      targetZoneId: 'central-plaza',
      targetPosition: ZONE_MAP['central-plaza'].center,
      targetLabel: 'Central Plaza',
      completed: visitedZones.includes('central-plaza'),
    },
    {
      id: 'quest-sky',
      title: 'Visit the Ferris Wheel District',
      hint: 'Follow the northern avenue to the glowing Sky Wheel (ride together if you like!).',
      targetZoneId: 'sky-district',
      targetPosition: [0, 0, -30.5],
      targetLabel: 'Sky Wheel',
      completed:
        visitedZones.includes('sky-district') || completedRides.includes('ferris-wheel'),
    },
    {
      id: 'quest-games',
      title: 'Play Carnival Games Street',
      hint: 'Head west to Games Street and play any booth (Ring Toss, Hoops, Duck Pond & more).',
      targetZoneId: 'game-street',
      targetPosition: [-23, 0, -7.2],
      targetLabel: 'Games Street',
      completed: completedMiniGames.length >= 1,
    },
    {
      id: 'quest-fountain',
      title: 'Explore Fantasy Fountain District',
      hint: 'Stroll east of Central Plaza to see the Enchanted Carousel & Wishing Fountain.',
      targetZoneId: 'fantasy-garden',
      targetPosition: ZONE_MAP['fantasy-garden'].center,
      targetLabel: 'Fantasy Fountain',
      completed: visitedZones.includes('fantasy-garden'),
    },
    {
      id: 'quest-roses',
      title: 'Discover the Romantic Rose Garden',
      hint: 'Pass beneath the blooming rose archways east of Fantasy Fountain.',
      targetZoneId: 'rose-garden',
      targetPosition: [46.5, 0, 4.2],
      targetLabel: 'Rose Garden',
      completed: visitedZones.includes('rose-garden'),
    },
    {
      id: 'quest-unlock',
      title: 'Unlock the Secret Garden',
      hint: `Collect Stars & Secret Letters (${gardenProg.summaryLabel}) to open the Moon Gate.`,
      targetZoneId: 'rose-garden',
      targetPosition: [46.25, 0, -22.5],
      targetLabel: gardenProg.isReady ? 'Secret Moon Gate' : 'Stars & Letters',
      completed: secretGardenUnlocked,
    },
    {
      id: 'quest-finale',
      title: 'Celebrate Sonakshi’s Birthday Finale',
      hint: 'Step through the Secret Garden Moon Gate and light the birthday candles together.',
      targetZoneId: 'secret-garden',
      targetPosition: [47.6, 0, -34.6],
      targetLabel: 'Birthday Cake',
      completed: finaleCompleted,
    },
  ]

  const steps: QuestStepInfo[] = rawSteps.map((s, idx) => ({
    ...s,
    stepNumber: idx + 1,
    totalSteps: rawSteps.length,
  }))

  const active = steps.find((s) => !s.completed) ?? steps[steps.length - 1]
  const completedCount = steps.filter((s) => s.completed).length

  return { current: active, steps, completedCount }
}
