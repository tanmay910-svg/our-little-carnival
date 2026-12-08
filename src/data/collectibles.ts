import type { CollectibleRose, CollectibleStar, GiftRoseEntry } from '../types/game'

export const STAR_COLLECTIBLES: CollectibleStar[] = [
  // Grand Entrance (1)
  { id: 'star-entrance-w', name: 'Ticket Lantern Star', zoneId: 'grand-entrance', position: [-3.8, 1.1, 27.5] },
  // Central Plaza (2)
  { id: 'star-plaza-n', name: 'Fountain Mist Star', zoneId: 'central-plaza', position: [0, 1.1, -2.5] },
  { id: 'star-plaza-se', name: 'Cotton Candy Star', zoneId: 'central-plaza', position: [6.4, 1.1, 8.8] },
  // Sky District (2)
  { id: 'star-sky-w', name: 'Moonlit Deck Star', zoneId: 'sky-district', position: [-6.8, 1.1, -33.5] },
  { id: 'star-sky-e', name: 'Ferris Glow Star', zoneId: 'sky-district', position: [6.8, 1.1, -33.5] },
  // Games Street (2)
  { id: 'star-games-n', name: 'High Striker Star', zoneId: 'game-street', position: [-28.5, 1.1, -1.8] },
  { id: 'star-games-w', name: 'Carnival Midway Star', zoneId: 'game-street', position: [-42.0, 1.1, 0] },
  // Food Avenue (1)
  { id: 'star-entrance-e', name: 'Warm Crêpe Star', zoneId: 'food-avenue', position: [-29.0, 1.1, 26.5] },
  // Fantasy Fountain (1)
  { id: 'star-fantasy-pond', name: 'Wishing Fountain Star', zoneId: 'fantasy-garden', position: [21.5, 1.1, -7.2] },
  // Rose Garden (1)
  { id: 'star-fantasy-willow', name: 'Crimson Trellis Star', zoneId: 'rose-garden', position: [49.0, 1.1, -3.8] },
  // Moonlight Walk & Hidden Whisper Cove (2)
  { id: 'star-secret-gate', name: 'Lantern Bridge Star', zoneId: 'moonlight-walk', position: [32.0, 1.1, 29.0] },
  { id: 'star-secret-gazebo', name: 'Whispering Willow Star', zoneId: 'hidden-cove', position: [-38.0, 1.1, -32.0] },
]

export const COLLECTIBLE_ROSES: CollectibleRose[] = [
  {
    id: 'rose-entrance-pink',
    name: 'Blush Welcome Rose',
    variant: 'pink',
    zoneId: 'grand-entrance',
    position: [4.8, 0.85, 29.0],
    note: 'A soft pink bloom placed beside the entrance lanterns to start your walk.',
  },
  {
    id: 'rose-plaza-white',
    name: 'Moonbeam White Rose',
    variant: 'white',
    zoneId: 'central-plaza',
    position: [-5.4, 0.85, 2.0],
    note: 'Quiet and luminous beneath the Central Plaza fountain mist.',
  },
  {
    id: 'rose-sky-lavender',
    name: 'Skyline Lavender Rose',
    variant: 'lavender',
    zoneId: 'sky-district',
    position: [6.2, 0.85, -24.5],
    note: 'Growing where the Ferris wheel lights turn the air violet-gold.',
  },
  {
    id: 'rose-food-pink',
    name: 'Sugarspun Café Rose',
    variant: 'pink',
    zoneId: 'food-avenue',
    position: [-23.0, 0.85, 29.0],
    note: 'A sweet pastel blossom waiting near the lantern bistro tables.',
  },
  {
    id: 'rose-fantasy-lavender',
    name: 'Carousel Waltz Rose',
    variant: 'lavender',
    zoneId: 'fantasy-garden',
    position: [28.5, 0.85, 1.5],
    note: 'Touched by the gentle music swirling out of the carousel pavilion.',
  },
  {
    id: 'rose-garden-crimson',
    name: 'Velvet Heart Rose',
    variant: 'red',
    zoneId: 'rose-garden',
    position: [42.0, 0.85, 6.2],
    note: 'Deep velvety crimson beneath the first rose-covered arch.',
  },
  {
    id: 'rose-garden-white',
    name: 'Pearl Gazebo Rose',
    variant: 'white',
    zoneId: 'rose-garden',
    position: [55.0, 0.85, -2.5],
    note: 'Opening cleanly beside the heart fountain inside the Rose Garden.',
  },
  {
    id: 'rose-moonlight-red',
    name: 'Riverbank Lantern Rose',
    variant: 'red',
    zoneId: 'moonlight-walk',
    position: [23.5, 0.85, 22.8],
    note: 'Reflecting the warm ripples along the starlit canal walkway.',
  },
  {
    id: 'rose-golden-cove',
    name: 'Golden Overlook Rose',
    variant: 'golden',
    isGolden: true,
    zoneId: 'hidden-cove',
    position: [-41.5, 0.95, -38.5],
    note: 'Rare Golden Rose: hidden beneath the Whisper Grove overlook looking toward the Sky Wheel.',
  },
  {
    id: 'rose-golden-secret',
    name: 'Golden Birthday Rose',
    variant: 'golden',
    isGolden: true,
    zoneId: 'secret-garden',
    position: [49.0, 0.95, -30.5],
    note: 'Rare Golden Rose: blooming only in the heart of Sonakshi’s Secret Garden.',
  },
]

export const GIFT_ROSE_POOL: Omit<GiftRoseEntry, 'receivedAt'>[] = [
  {
    id: 'gift-rose-1',
    title: 'Tanmay’s Crimson Promise Rose',
    variant: 'red',
    message: '“I picked the brightest rose I could find—just an excuse to see you smile mid-walk.”',
  },
  {
    id: 'gift-rose-2',
    title: 'Tanmay’s Blush Lantern Rose',
    variant: 'pink',
    message: '“Pink like the Ferris wheel reflections tonight. Keep this one for luck.”',
  },
  {
    id: 'gift-rose-3',
    title: 'Tanmay’s Lavender Dream Rose',
    variant: 'lavender',
    message: '“Smells like quiet midnight gardens and unhurried walks together.”',
  },
  {
    id: 'gift-rose-4',
    title: 'Tanmay’s Golden Keepsake Rose',
    variant: 'golden',
    message: '“A golden bloom for the birthday star of the whole carnival.”',
  },
]
