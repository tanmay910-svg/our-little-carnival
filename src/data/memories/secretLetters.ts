import type { SecretLetter } from '../../types/game'

export const SECRET_LETTERS: SecretLetter[] = [
  {
    id: 'letter-entrance',
    numberLabel: 'Letter I',
    title: 'The Ticket for Two',
    zoneId: 'grand-entrance',
    zoneHint: 'Tucked beside the Welcome Ticket Kiosk at the Grand Entrance',
    position: [-7.4, 1.1, 25.0],
    epigraph: '“Every good evening begins before the first lantern.”',
    paragraphs: [
      'Most tickets only get you past a gate. This one was written to slow time down a little—just enough for you to notice the gold trim on the archway, the quiet purple sky, and the fact that tonight has nowhere else to be.',
      'Take as long as you want at every corner. I’m walking right beside you for all of it.',
    ],
    signOff: 'Your guide for the evening, Tanmay',
    accentColor: '#ffd59b',
  },
  {
    id: 'letter-plaza',
    numberLabel: 'Letter II',
    title: 'Coins in the Starlight Fountain',
    zoneId: 'central-plaza',
    zoneHint: 'Resting near the eastern rim of the Starlight Fountain',
    position: [4.1, 1.1, 2.0],
    epigraph: '“Ripples travel farther when two people watch the water.”',
    paragraphs: [
      'People toss coins into fountains for luck, but if I had a pocket full of wishes tonight, I wouldn’t spend a single one on myself.',
      'I’d wish for your days to feel light, your worries to stay small, and for you to always feel as cherished as you deserve to feel on your birthday.',
    ],
    signOff: 'By the fountain lights, Tanmay',
    accentColor: '#d8a9e8',
  },
  {
    id: 'letter-sky',
    numberLabel: 'Letter III',
    title: 'Above the Paper Lanterns',
    zoneId: 'sky-district',
    zoneHint: 'Waiting near the east side of the Sky Wheel boarding deck',
    position: [5.2, 1.1, -29.5],
    epigraph: '“Some views are meant to be shared in silence.”',
    paragraphs: [
      'When the cabin climbs toward the top of the wheel, the little stalls below turn into warm brushstrokes of pink and gold.',
      'If life ever feels crowded or hurried, remember this bird’s-eye calm—and remember you never have to climb alone.',
    ],
    signOff: 'Looking out over the stars, Tanmay',
    accentColor: '#f5a6d7',
  },
  {
    id: 'letter-games',
    numberLabel: 'Letter IV',
    title: 'Even If We Miss Every Bottle',
    zoneId: 'game-street',
    zoneHint: 'Tucked beside the High Striker on Carnival Games Street',
    position: [-18.2, 1.1, 3.8],
    epigraph: '“Scoreboards don’t measure the best part of playing.”',
    paragraphs: [
      'Anyone can cheer for a perfect score, a bullseye dart, or a lucky toss. The real magic is laughing together when a ring bounces straight off the bottle neck and rolls across the counter.',
      'Win or miss, you make every ordinary moment feel like the main prize.',
    ],
    signOff: 'Cheering from the sidelines, Tanmay',
    accentColor: '#9ce2d0',
  },
  {
    id: 'letter-fantasy',
    numberLabel: 'Letter V',
    title: 'Between Two Rose Arches',
    zoneId: 'rose-garden',
    zoneHint: 'Resting by the southern rose trellis inside the Rose Garden',
    position: [43.5, 1.1, -6.5],
    epigraph: '“Whimsical things deserve to be kept forever.”',
    paragraphs: [
      'Growing up tries to convince us to trade carousel music and glowing petals for sensible schedules. Tonight, I vote we reject that completely.',
      'Never lose the part of you that gets excited over blooming gardens, pastel skies, and tiny thoughtful surprises.',
    ],
    signOff: 'Under the rose arches, Tanmay',
    accentColor: '#c79cf5',
  },
  {
    id: 'letter-secret',
    numberLabel: 'Letter VI',
    title: 'The Quietest Corner',
    zoneId: 'secret-garden',
    zoneHint: 'Hidden behind the keepsake gazebo inside the Secret Garden',
    position: [49.0, 1.1, -39.5],
    epigraph: '“At the end of the path, there is a place made only for you.”',
    paragraphs: [
      'If you found this letter, you’ve wandered all the way past the rose gate into the heart of our little carnival.',
      'Thank you for being you, Sonakshi—bright, kind, funny, and endlessly worth celebrating. Happy Birthday.',
    ],
    signOff: 'Always yours to celebrate, Tanmay ♡',
    accentColor: '#ffe0a3',
  },
]

export const SECRET_LETTER_MAP: Record<string, SecretLetter> = SECRET_LETTERS.reduce(
  (acc, letter) => {
    acc[letter.id] = letter
    return acc
  },
  {} as Record<string, SecretLetter>,
)
