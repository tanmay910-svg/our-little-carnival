import type { KeepsakeItem, MysteryGift, PrizeItem } from '../types/game'

export const PRIZE_CATALOG: PrizeItem[] = [
  {
    id: 'starlight-teddy',
    name: 'Starlight Teddy',
    description:
      'A cozy lavender plush bear wearing a warm golden bow—picked out by Tanmay for late-night carnival strolls.',
    cost: 15,
    icon: '🧸',
    accentColor: '#d8a9e8',
  },
  {
    id: 'pastel-rose-tiara',
    name: 'Pastel Rose Tiara',
    description:
      'Delicate glowing petals woven for Sonakshi—because tonight you officially rule Our Little Carnival.',
    cost: 25,
    icon: '👑',
    accentColor: '#f5a6d7',
  },
  {
    id: 'mystery-starlight-box',
    name: 'Mystery Gift Box',
    description:
      'Wrapped in lilac ribbon with a tiny tag: “For Sonakshi — open to reveal a surprise carnival keepsake!”',
    cost: 30,
    icon: '🎁',
    accentColor: '#ffe0a3',
    isMysteryBox: true,
  },
  {
    id: 'sky-lantern-charm',
    name: 'Sky Lantern Charm',
    description:
      'A miniature floating paper lantern that never dims, carrying a quiet birthday wish inside.',
    cost: 35,
    icon: '🏮',
    accentColor: '#ffd59b',
  },
  {
    id: 'moonlight-musicbox',
    name: 'Moonlight Music Box',
    description:
      'Keeps the gentle carousel waltz tucked safely inside whenever you want to revisit tonight.',
    cost: 45,
    icon: '🎵',
    accentColor: '#9ce2d0',
  },
  {
    id: 'carnival-heart-trophy',
    name: 'Heart of the Carnival',
    description:
      'Top-shelf keepsake crystal & satin ribbon curated by Tanmay—only for the undisputed queen of Game Street.',
    cost: 60,
    icon: '💖',
    accentColor: '#ffb5d8',
  },
]

export const MYSTERY_GIFT_POOL: MysteryGift[] = [
  {
    id: 'mystery-polaroid-frame',
    name: 'Starlight Sketch Frame',
    description:
      'A silver-and-rose pocket frame etched with a tiny crescent moon and “Sonakshi & Tanmay”.',
    icon: '🖼️',
    accentColor: '#f5a6d7',
  },
  {
    id: 'mystery-cotton-candy-pin',
    name: 'Spun-Cloud Enamel Pin',
    description:
      'A pastel cotton candy pin that sparkles slightly whenever fairy lights shine on it.',
    icon: '☁️',
    accentColor: '#d8a9e8',
  },
  {
    id: 'mystery-ticket-stub',
    name: 'Golden Keepsake Ticket',
    description:
      'An embossed VIP pass reading: “Valid Forever · Admit Sonakshi & Tanmay”.',
    icon: '🎫',
    accentColor: '#ffd59b',
  },
]

export const ACTIVITY_KEEPSAKES: KeepsakeItem[] = [
  {
    id: 'keepsake-twin-rides',
    name: 'Golden Sky Pass',
    description: 'Earned by riding both the Sky Wheel and Enchanted Carousel with Tanmay.',
    unlockHint: 'Ride both the Sky Wheel and Enchanted Carousel',
    icon: '🎡',
    accentColor: '#f5a6d7',
  },
  {
    id: 'keepsake-wish-garden',
    name: 'Luminous Wish Crown',
    description: 'Awarded when every glowing flower in the Garden of Wishes blooms for you.',
    unlockHint: 'Awaken all 5 flowers in Fantasy Garden',
    icon: '🌸',
    accentColor: '#c79cf5',
  },
  {
    id: 'keepsake-star-promise',
    name: 'Starlight Promise Locket',
    description: 'Unlocked by gathering all 12 Starlight Gems and completing Tanmay’s Star Promise.',
    unlockHint: 'Collect all 12 Starlight Gems across the carnival',
    icon: '✦',
    accentColor: '#ffe0a3',
  },
]

export const PRIZE_MAP: Record<string, PrizeItem> = PRIZE_CATALOG.reduce(
  (acc, item) => {
    acc[item.id] = item
    return acc
  },
  {} as Record<string, PrizeItem>,
)
