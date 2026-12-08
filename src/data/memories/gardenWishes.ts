import type { GardenWish } from '../../types/game'

export const GARDEN_WISHES: GardenWish[] = [
  {
    id: 'wish-moonpetal',
    flowerName: 'Moonpetal Bloom',
    petalColor: '#f5a6d7',
    position: [19.5, 0, -2.5],
    wishTitle: 'A Wish for Gentle Mornings',
    wishMessage:
      'May your mornings start soft, unhurried, and warmed by something that makes you smile before the day even begins.',
    tanmayReply: 'That pink bloom lit up the moment you touched it ✨',
  },
  {
    id: 'wish-lavender-whisper',
    flowerName: 'Lavender Whisper',
    petalColor: '#c79cf5',
    position: [23.0, 0, -10.5],
    wishTitle: 'A Wish for Fearless Dreams',
    wishMessage:
      'May every big, slightly-scary goal you set this year turn out even brighter than you dared to imagine.',
    tanmayReply: 'And you know I’ll always be cheering in the front row for every single one.',
  },
  {
    id: 'wish-golden-starlily',
    flowerName: 'Golden Starlily',
    petalColor: '#ffd59b',
    position: [30.0, 0, -3.0],
    wishTitle: 'A Wish for Endless Laughter',
    wishMessage:
      'May there always be inside jokes, midnight snack runs, and laughter that makes your cheeks hurt.',
    tanmayReply: 'This golden lily matches the exact sparkle in your laugh ♡',
  },
  {
    id: 'wish-mint-dewdrop',
    flowerName: 'Mint Dewdrop',
    petalColor: '#9ce2d0',
    position: [28.0, 0, 3.0],
    wishTitle: 'A Wish for Quiet Peace',
    wishMessage:
      'Whenever the world moves too fast, may you always find calm shelter and warmth waiting right beside you.',
    tanmayReply: 'Feel how peaceful the fountain district gets around the carousel?',
  },
  {
    id: 'wish-roseheart',
    flowerName: 'Roseheart Blossom',
    petalColor: '#ffb5d8',
    position: [18.5, 0, 11.2],
    wishTitle: 'A Wish for Always',
    wishMessage:
      'May every year ahead bring you deeper joy, kinder surprises, and moments you want to keep forever.',
    tanmayReply: 'All five blooms are glowing for you tonight, Sonakshi ❤️',
  },
]

export const GARDEN_WISH_MAP: Record<string, GardenWish> = GARDEN_WISHES.reduce(
  (acc, w) => {
    acc[w.id] = w
    return acc
  },
  {} as Record<string, GardenWish>,
)
