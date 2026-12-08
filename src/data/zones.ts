import type { ZoneDefinition, ZoneId } from '../types/game'

export const CARNIVAL_ZONES: ZoneDefinition[] = [
  {
    id: 'grand-entrance',
    name: 'Grand Entrance',
    subtitle: 'Where our evening begins',
    accentColor: '#f5c77e',
    center: [0, 0, 29],
    priority: 2,
    bounds: { type: 'box', minX: -13.5, maxX: 13.5, minZ: 17, maxZ: 45 },
    companionArrivalLine: 'Welcome to our little carnival, Sonakshi ✨',
  },
  {
    id: 'central-plaza',
    name: 'Central Plaza',
    subtitle: 'Heart of the starlight fair',
    accentColor: '#d8a9e8',
    center: [0, 0, 2],
    priority: 1,
    bounds: { type: 'circle', x: 0, z: 2, radius: 15 },
    companionArrivalLine: 'Look at the fountain lights from here ♡',
  },
  {
    id: 'sky-district',
    name: 'Sky District',
    subtitle: 'Home of the Moonlit Ferris Wheel',
    accentColor: '#f4a6d7',
    center: [0, 0, -34],
    priority: 2,
    bounds: { type: 'box', minX: -16, maxX: 16, minZ: -54, maxZ: -14 },
    companionArrivalLine: 'The Sky Wheel glows bright enough to see across the whole park ✨',
  },
  {
    id: 'game-street',
    name: 'Games Street',
    subtitle: 'Midway booths, hoops & lucky prizes',
    accentColor: '#9ce2d0',
    center: [-32, 0, 0],
    priority: 2,
    bounds: { type: 'box', minX: -60, maxX: -14, minZ: -17, maxZ: 16.5 },
    companionArrivalLine: 'Six carnival booths waiting—ready to win every prize? 🎯',
  },
  {
    id: 'food-avenue',
    name: 'Food Avenue',
    subtitle: 'Warm crêpes, boba & lantern cafés',
    accentColor: '#ffbe8a',
    center: [-29, 0, 29],
    priority: 2,
    bounds: { type: 'box', minX: -58, maxX: -14, minZ: 17, maxZ: 44 },
    companionArrivalLine: 'Smells like warm cinnamon churros and pastel cotton candy ✨',
  },
  {
    id: 'fantasy-garden',
    name: 'Fantasy Fountain',
    subtitle: 'Carousel songs & wishing waters',
    accentColor: '#c39cf7',
    center: [23, 0, 2],
    priority: 2,
    bounds: { type: 'box', minX: 13.5, maxX: 35.5, minZ: -15.5, maxZ: 16.5 },
    companionArrivalLine: 'Hear the carousel? The wishing fountain shines softly beside it.',
  },
  {
    id: 'rose-garden',
    name: 'Rose Garden',
    subtitle: 'Covered rose arches & glowing petals',
    accentColor: '#ff96b8',
    center: [48, 0, 2],
    priority: 2,
    bounds: { type: 'box', minX: 36, maxX: 64, minZ: -18, maxZ: 19 },
    companionArrivalLine: 'Every arch here blooms in pink, lavender, white, and red 🌹',
  },
  {
    id: 'moonlight-walk',
    name: 'Moonlight Walk',
    subtitle: 'Starlit canal, bridge & quiet melodies',
    accentColor: '#9ed6ff',
    center: [30, 0, 28],
    priority: 2,
    bounds: { type: 'box', minX: 14, maxX: 60, minZ: 17.5, maxZ: 44 },
    companionArrivalLine: 'Listen to the water and violin under the lantern bridge 🌙',
  },
  {
    id: 'hidden-cove',
    name: 'Whisper Grove',
    subtitle: 'A secluded starry overlook of the wheel',
    accentColor: '#d9b5ff',
    center: [-36, 0, -35],
    priority: 2,
    bounds: { type: 'box', minX: -58, maxX: -16.5, minZ: -54, maxZ: -17.5 },
    companionArrivalLine: 'Only a few explorers ever find this hidden starry lookout ✦',
  },
  {
    id: 'secret-garden',
    name: 'Secret Garden',
    subtitle: 'Sonakshi’s hidden birthday sanctuary',
    accentColor: '#ffd59b',
    center: [49, 0, -36],
    priority: 3,
    bounds: { type: 'circle', x: 49, z: -36, radius: 14 },
    companionArrivalLine: 'We found the quietest, prettiest heart of the whole park ♡',
  },
]

export const ZONE_MAP: Record<ZoneId, ZoneDefinition> = CARNIVAL_ZONES.reduce(
  (acc, zone) => {
    acc[zone.id] = zone
    return acc
  },
  {} as Record<ZoneId, ZoneDefinition>,
)

export function detectZoneAtPosition(x: number, z: number, fallback: ZoneId): ZoneId {
  let matched: ZoneDefinition | null = null

  for (const zone of CARNIVAL_ZONES) {
    let inside = false
    if (zone.bounds.type === 'circle') {
      const dx = x - zone.bounds.x
      const dz = z - zone.bounds.z
      inside = dx * dx + dz * dz <= zone.bounds.radius * zone.bounds.radius
    } else {
      inside =
        x >= zone.bounds.minX &&
        x <= zone.bounds.maxX &&
        z >= zone.bounds.minZ &&
        z <= zone.bounds.maxZ
    }

    if (inside && (!matched || zone.priority > matched.priority)) {
      matched = zone
    }
  }

  return matched ? matched.id : fallback
}
