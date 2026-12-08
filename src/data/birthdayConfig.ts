import type { ZoneId } from '../types/game'

export interface BirthdayConfig {
  recipientName: string
  senderName: string
  carnivalTitle: string
  birthdayHeadline: string
  topbarTagline: string
  personalizedSigns: {
    entranceArchTitle: string
    entranceArchSubtitle: string
    welcomeEaselTitle: string
    welcomeEaselSubtitle: string
    plazaDedicationTitle: string
    plazaDedicationSubtitle: string
    secretGateTitle: string
    secretGateSubtitle: string
    secretGazeboNoteTitle: string
    secretGazeboNoteSubtitle: string
  }
  zoneMessages: Record<ZoneId, { title: string; note: string }>
  favouriteThings: Array<{ icon: string; label: string; note: string }>
  personalNotes: string[]
  starPromiseLines: string[]
  finaleLetter: {
    title: string
    salutation: string
    paragraphs: string[]
    closing: string
    signature: string
  }
  finaleInviteLines: Array<{ speaker: string; text: string }>
  finaleCelebrationLines: Array<{ speaker: string; text: string }>
  finaleHugLines: Array<{ speaker: string; text: string }>
}

/**
 * Central personalization configuration for Our Little Carnival.
 * Edit names, notes, signs, Star Promise lines, and the birthday letter here.
 */
export const BIRTHDAY_CONFIG: BirthdayConfig = {
  recipientName: 'Sonakshi',
  senderName: 'Tanmay',
  carnivalTitle: 'Our Little Carnival',
  birthdayHeadline: 'Happy Birthday, Sonakshi ✨',
  topbarTagline: 'Built for Sonakshi, with love ♡',

  personalizedSigns: {
    entranceArchTitle: 'OUR LITTLE CARNIVAL',
    entranceArchSubtitle: 'HAPPY BIRTHDAY SONAKSHI ✨',
    welcomeEaselTitle: 'WELCOME SONAKSHI',
    welcomeEaselSubtitle: 'TONIGHT IS MADE FOR YOU ♡',
    plazaDedicationTitle: 'STARLIGHT PLAZA',
    plazaDedicationSubtitle: 'FOR SONAKSHI & TANMAY',
    secretGateTitle: 'SECRET GARDEN',
    secretGateSubtitle: 'SONAKSHI’S SANCTUARY ♡',
    secretGazeboNoteTitle: 'HAPPY BIRTHDAY',
    secretGazeboNoteSubtitle: 'MAKE A WISH, SONAKSHI ✨',
  },

  zoneMessages: {
    'grand-entrance': {
      title: 'A Ticket for Two',
      note: 'No crowds, no schedules—just warm lanterns and an evening that moves at your pace.',
    },
    'central-plaza': {
      title: 'Under the Fountain Lights',
      note: 'Every pathway in this little park leads somewhere bright, and I’m glad to walk all of them with you.',
    },
    'sky-district': {
      title: 'Above the Paper Lanterns',
      note: 'Up on the Sky Wheel, the whole carnival looks like a constellation we get to share.',
    },
    'game-street': {
      title: 'No Rules on Game Street',
      note: 'Score a hundred points or miss every bottle—I’m still cheering louder than anyone else here.',
    },
    'food-avenue': {
      title: 'Late-Night Crêpes & Tea',
      note: 'Warm pastry lights, sweet starlight boba, and little umbrella tables meant for unhurried pauses.',
    },
    'fantasy-garden': {
      title: 'The Fountain & Carousel',
      note: 'Touch the glowing blooms beside the wishing fountain; each flower holds a birthday wish for you.',
    },
    'rose-garden': {
      title: 'Under the Rose Arches',
      note: 'Red, pink, white, and lavender petals glowing softly along the trellises—never hurry through flowers.',
    },
    'moonlight-walk': {
      title: 'Over the Lantern Bridge',
      note: 'Quiet water reflections, acoustic strings drifting across the canal, and the Sky Wheel shining in the distance.',
    },
    'hidden-cove': {
      title: 'The Whispering Overlook',
      note: 'An out-of-the-way starry corner with a clear view of the glowing wheel and a hidden golden rose.',
    },
    'secret-garden': {
      title: 'The Quietest Corner',
      note: 'Behind the rose moon-gate sits the heart of tonight—your birthday sanctuary under the stars.',
    },
  },

  favouriteThings: [
    {
      icon: '🎡',
      label: 'Slow Sky Wheel Views',
      note: 'Watching all the warm fairy lights shimmer from the top cabin.',
    },
    {
      icon: '☁️',
      label: 'Pastel Cotton Candy',
      note: 'Sweet lavender clouds spun just for midnight strolls.',
    },
    {
      icon: '🌸',
      label: 'Glowing Garden Blooms',
      note: 'Quiet corners where flowers glow softly under the moon.',
    },
    {
      icon: '🧸',
      label: 'Ridiculously Cute Plushies',
      note: 'Especially the ones won by pure determination at Ring Toss.',
    },
    {
      icon: '✨',
      label: 'Unfinished Midnight Talks',
      note: 'The kind of conversations where nobody checks the clock.',
    },
  ],

  personalNotes: [
    'Rule #1 of Our Little Carnival: you never have to hurry past a pretty view.',
    'If you spot a sealed floating letter, press E—I tucked six of them around the park.',
    'Every Starlight Gem you gather reveals one more line of a promise written just for your birthday.',
  ],

  starPromiseLines: [
    '1. That even on ordinary Tuesdays, we still find small reasons to celebrate.',
    '2. That whenever life feels loud, you always have a quiet corner where you can breathe.',
    '3. That I will always cheer for you—whether you land the ringer or miss by a mile.',
    '4. That I will keep noticing the little details that make you smile.',
    '5. That we never grow too serious to ride the carousel or chase fairy lights.',
    '6. That your laughter stays my favourite soundtrack in any room.',
    '7. That on rainy days, I’ll bring the warmth—and probably too many snacks.',
    '8. That your dreams always have someone standing right in the front row.',
    '9. That no matter how busy the year gets, we make time to wander together.',
    '10. That you never have to carry heavy days alone.',
    '11. That every birthday ahead feels softer, brighter, and kinder than the last.',
    '12. And above all: wherever you explore next, my hand is always right beside yours. ♡',
  ],

  finaleLetter: {
    title: 'For Sonakshi, on Your Birthday',
    salutation: 'Dear Sonakshi,',
    paragraphs: [
      'I wanted to give you more than a card that sits on a shelf—I wanted to build a tiny night-time world where every lantern, song, and quiet pathway was placed just to see you smile.',
      'From the welcome arch to Game Street, from the high cabin of the Sky Wheel to the glowing blooms in the Garden of Wishes, every little surprise tonight was one piece of the same birthday wish for you.',
      'Thank you for bringing warmth, grace, laughter, and unmistakable light into everything around you. You have a way of making simple moments feel worth remembering.',
      'May this new year bring you gentle mornings, bold adventures, peace when you need rest, and more joy than you ever thought to wish for.',
    ],
    closing: 'Happy Birthday, always.',
    signature: '— Tanmay ❤️',
  },

  finaleInviteLines: [
    {
      speaker: 'Tanmay',
      text: 'Sonakshi—look north past the Romantic Rose Garden! ✨',
    },
    {
      speaker: 'Tanmay',
      text: 'Every lantern, Starlight Gem, and hidden letter you found tonight helped wake up the Secret Garden.',
    },
    {
      speaker: 'Sonakshi',
      text: 'Wait—the whole carnival was leading there?',
    },
    {
      speaker: 'Tanmay',
      text: 'Every single step. Follow the golden lanterns through the Rose Garden Moon Gate—I have one final birthday surprise waiting inside. ♡',
    },
  ],

  finaleCelebrationLines: [
    {
      speaker: 'Tanmay',
      text: 'Make a wish, Sonakshi—happy birthday! 🎂✨',
    },
    {
      speaker: 'Sonakshi',
      text: 'Look at the candles and the fireworks over the trees… thank you for building all of this.',
    },
    {
      speaker: 'Tanmay',
      text: 'The archways, the Sky Wheel, the booths on Games Street, the Rose Arches—every piece was my way of wrapping a whole evening around your smile.',
    },
  ],

  finaleHugLines: [
    {
      speaker: 'Tanmay',
      text: 'Happy birthday, Sonakshi. I hope you never forget how special you are.',
    },
    {
      speaker: 'Tanmay',
      text: 'I hope life gives you countless reasons to smile, beautiful places to discover, and little moments that make everything feel magical.',
    },
    {
      speaker: 'Tanmay',
      text: 'And if there’s one thing I wish for tonight, it’s that you always find happiness in the smallest things. You deserve all the magic in the world.',
    },
    {
      speaker: 'Tanmay',
      text: 'When you’re ready after reading your letter, we can wander a little longer—or catch the quiet night bus home together. ❤️🌹',
    },
  ],
}
