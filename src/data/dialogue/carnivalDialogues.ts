import type { DialogueSequence } from '../../types/game'

export const CARNIVAL_DIALOGUES: DialogueSequence[] = [
  // Greetings & Grand Entrance
  {
    id: 'greeting-welcome',
    category: 'greeting',
    zoneId: 'grand-entrance',
    cooldownSeconds: 45,
    companionAnim: 'wave',
    lines: [
      {
        speaker: 'Tanmay',
        text: 'Happy Birthday, Sonakshi! Welcome to our very own little carnival.',
        mood: 'excited',
      },
      {
        speaker: 'Sonakshi',
        text: 'You really built a whole nighttime park with fairy lights?!',
        mood: 'playful',
      },
      {
        speaker: 'Tanmay',
        text: 'Every single lantern. Zero queues, unlimited cotton candy vibes, and I’m your official tour guide tonight.',
        mood: 'romantic',
      },
    ],
  },
  {
    id: 'plaza-fountain-chat',
    category: 'zone',
    zoneId: 'central-plaza',
    cooldownSeconds: 40,
    companionAnim: 'talk',
    lines: [
      {
        speaker: 'Tanmay',
        text: 'I put the Starlight Fountain right in the middle so you can always find your way back.',
        mood: 'warm',
      },
      {
        speaker: 'Tanmay',
        text: 'Also, full disclosure: I checked the cotton candy cart three times just to make sure it matched the sky.',
        mood: 'playful',
      },
    ],
  },
  {
    id: 'sky-district-arrival',
    category: 'zone',
    zoneId: 'sky-district',
    cooldownSeconds: 40,
    companionAnim: 'talk',
    lines: [
      {
        speaker: 'Tanmay',
        text: 'The Sky Wheel looks even taller up close, doesn’t it?',
        mood: 'warm',
      },
      {
        speaker: 'Tanmay',
        text: 'Step onto the glowing ring by the stairs whenever you want to take a ride together.',
        mood: 'romantic',
      },
    ],
  },
  {
    id: 'game-street-banter',
    category: 'zone',
    zoneId: 'game-street',
    cooldownSeconds: 40,
    companionAnim: 'talk',
    lines: [
      {
        speaker: 'Tanmay',
        text: 'Okay, serious carnival strategy time: at Ring Toss, the golden back-row bottles are worth 50 points.',
        mood: 'playful',
      },
      {
        speaker: 'Sonakshi',
        text: 'And if I miss all eight rings?',
        mood: 'playful',
      },
      {
        speaker: 'Tanmay',
        text: 'Then the booth still gives you tickets because I rigged the rules in your favour. Fair’s fair.',
        mood: 'warm',
      },
    ],
  },
  {
    id: 'fantasy-garden-story',
    category: 'garden',
    zoneId: 'fantasy-garden',
    cooldownSeconds: 35,
    companionAnim: 'talk',
    lines: [
      {
        speaker: 'Tanmay',
        text: 'Do you see those five glowing flowers scattered near the pond and carousel?',
        mood: 'warm',
      },
      {
        speaker: 'Tanmay',
        text: 'That’s the Garden of Wishes. Walk up to any bloom and press E to awaken its birthday wish.',
        mood: 'romantic',
      },
    ],
  },
  {
    id: 'secret-garden-arrival',
    category: 'zone',
    zoneId: 'secret-garden',
    cooldownSeconds: 40,
    companionAnim: 'talk',
    lines: [
      {
        speaker: 'Tanmay',
        text: 'Past the rose gate, the noise of the booths fades right away.',
        mood: 'romantic',
      },
      {
        speaker: 'Tanmay',
        text: 'Whenever you’re ready to read the final birthday letter here, this sanctuary isn’t going anywhere.',
        mood: 'warm',
      },
    ],
  },

  // Special Ferris Wheel Conversations (triggered while riding!)
  {
    id: 'ferris-ride-stars',
    category: 'ferris',
    cooldownSeconds: 25,
    companionAnim: 'talk',
    lines: [
      {
        speaker: 'Tanmay',
        text: 'Look down there—you can see the fountain, Game Street, and the carousel roof all at once.',
        mood: 'excited',
      },
      {
        speaker: 'Sonakshi',
        text: 'Everything looks tiny and golden from up here.',
        mood: 'warm',
      },
      {
        speaker: 'Tanmay',
        text: 'I think my favourite part of Ferris wheels is that nobody tries to hurry them. You just get to sit and breathe.',
        mood: 'romantic',
      },
    ],
  },
  {
    id: 'ferris-ride-birthday',
    category: 'ferris',
    cooldownSeconds: 25,
    companionAnim: 'talk',
    lines: [
      {
        speaker: 'Tanmay',
        text: 'If you could freeze one view from tonight in a snowglobe, which would you pick?',
        mood: 'romantic',
      },
      {
        speaker: 'Sonakshi',
        text: 'Probably right here—halfway to the moon with the whole park glowing below.',
        mood: 'warm',
      },
      {
        speaker: 'Tanmay',
        text: 'Good choice. Happy Birthday, Sonakshi. Here’s to a year that feels just this bright.',
        mood: 'romantic',
      },
    ],
  },

  // Special Carousel Conversations (triggered while riding!)
  {
    id: 'carousel-ride-waltz',
    category: 'carousel',
    cooldownSeconds: 25,
    companionAnim: 'talk',
    lines: [
      {
        speaker: 'Tanmay',
        text: 'I chose the lavender-and-gold horses on purpose. Very royal birthday energy.',
        mood: 'playful',
      },
      {
        speaker: 'Sonakshi',
        text: 'We are definitely the most dignified riders on this carousel.',
        mood: 'playful',
      },
      {
        speaker: 'Tanmay',
        text: 'Honestly, just watching you smile under these warm bulbs beats any ride in the world.',
        mood: 'romantic',
      },
    ],
  },

  // Post-MiniGame Playful Reactions
  {
    id: 'post-ring-toss',
    category: 'minigame',
    cooldownSeconds: 20,
    companionAnim: 'celebrate',
    lines: [
      {
        speaker: 'Tanmay',
        text: 'Look at that wrist flick! Official Ring Toss legend in my book.',
        mood: 'excited',
      },
      {
        speaker: 'Tanmay',
        text: 'Don’t forget to check the Prize Booth across the street when you’ve stacked up some tickets!',
        mood: 'warm',
      },
    ],
  },
  {
    id: 'post-balloon-pop',
    category: 'minigame',
    cooldownSeconds: 20,
    companionAnim: 'celebrate',
    lines: [
      {
        speaker: 'Tanmay',
        text: 'Confetti everywhere—that dart board didn’t stand a chance against you!',
        mood: 'playful',
      },
      {
        speaker: 'Tanmay',
        text: 'Those golden star balloons never stood a chance.',
        mood: 'warm',
      },
    ],
  },

  // Starlight & Prize Contextual Reactions
  {
    id: 'star-promise-hint',
    category: 'star',
    cooldownSeconds: 30,
    companionAnim: 'talk',
    lines: [
      {
        speaker: 'Tanmay',
        text: 'Every Starlight Gem you pick up unlocks another line of the Star Promise in your Story Scrapbook.',
        mood: 'warm',
      },
      {
        speaker: 'Tanmay',
        text: 'Open the Scrapbook anytime from the top bar to read how far the poem has grown!',
        mood: 'romantic',
      },
    ],
  },
  {
    id: 'prize-celebration',
    category: 'prize',
    cooldownSeconds: 25,
    companionAnim: 'celebrate',
    lines: [
      {
        speaker: 'Tanmay',
        text: 'A brand-new keepsake for your bag! I knew you’d pick something wonderful.',
        mood: 'excited',
      },
    ],
  },

  // General Playful & Romantic Chats (cycle without repeating)
  {
    id: 'chat-cotton-candy',
    category: 'playful',
    cooldownSeconds: 35,
    companionAnim: 'talk',
    lines: [
      {
        speaker: 'Sonakshi',
        text: 'How many fairy lights did you hang up in here?',
        mood: 'playful',
      },
      {
        speaker: 'Tanmay',
        text: 'Enough to make sure you can never walk through a dark corner—even if you wander off chasing stars.',
        mood: 'romantic',
      },
    ],
  },
  {
    id: 'chat-holding-hands',
    category: 'romantic',
    cooldownSeconds: 35,
    companionAnim: 'talk',
    lines: [
      {
        speaker: 'Tanmay',
        text: 'You know, my favourite game in this entire carnival isn’t even on Game Street.',
        mood: 'romantic',
      },
      {
        speaker: 'Tanmay',
        text: 'It’s just walking slowly beside you while the music plays.',
        mood: 'romantic',
      },
    ],
  },

  // Expanded Districts: Food Avenue, Rose Garden, Moonlight Walk & Whisper Grove
  {
    id: 'food-avenue-stroll',
    category: 'food',
    zoneId: 'food-avenue',
    cooldownSeconds: 38,
    companionAnim: 'talk',
    lines: [
      {
        speaker: 'Tanmay',
        text: 'Sweet boba tea, warm cinnamon churros, or cotton candy first?',
        mood: 'playful',
      },
      {
        speaker: 'Sonakshi',
        text: 'Honestly? Let’s get whatever matches the sky lights.',
        mood: 'excited',
      },
      {
        speaker: 'Tanmay',
        text: 'Lavender gelato and warm crêpes it is—my treat for the birthday VIP.',
        mood: 'romantic',
      },
    ],
  },
  {
    id: 'rose-garden-arches',
    category: 'rose',
    zoneId: 'rose-garden',
    cooldownSeconds: 36,
    companionAnim: 'talk',
    lines: [
      {
        speaker: 'Sonakshi',
        text: 'All these rose arches smell like they belong in a storybook.',
        mood: 'warm',
      },
      {
        speaker: 'Tanmay',
        text: 'Red, pink, white, lavender—and if you look closely near the gazebo, you can even let me hand you one.',
        mood: 'romantic',
      },
    ],
  },
  {
    id: 'moonlight-canal-bridge',
    category: 'moonlight',
    zoneId: 'moonlight-walk',
    cooldownSeconds: 38,
    companionAnim: 'talk',
    lines: [
      {
        speaker: 'Tanmay',
        text: 'Pause right here on the lantern bridge—look how the Sky Wheel shimmers in the canal.',
        mood: 'romantic',
      },
      {
        speaker: 'Sonakshi',
        text: 'Wait… even the paper boats are glowing along the water!',
        mood: 'excited',
      },
    ],
  },
  {
    id: 'whisper-grove-overlook',
    category: 'hidden',
    zoneId: 'hidden-cove',
    cooldownSeconds: 40,
    companionAnim: 'talk',
    lines: [
      {
        speaker: 'Tanmay',
        text: 'You actually found the secret overlook trail! Hardly anyone looks past the northern lanterns.',
        mood: 'excited',
      },
      {
        speaker: 'Tanmay',
        text: 'From here you can see the whole carnival humming below us—and word has it a Golden Rose blooms under this willow.',
        mood: 'warm',
      },
    ],
  },

  // Walking Conversations while Exploring Together
  {
    id: 'walk-chat-competition',
    category: 'walking',
    cooldownSeconds: 28,
    companionAnim: 'talk',
    lines: [
      {
        speaker: 'Tanmay',
        text: 'Be honest—on Games Street, are you secretly keeping track of who has the higher score?',
        mood: 'playful',
      },
      {
        speaker: 'Sonakshi',
        text: 'Wait… you aren’t? Because I’m definitely winning Duck Pond.',
        mood: 'playful',
      },
      {
        speaker: 'Tanmay',
        text: 'Zero chance. I bow before the undisputed Duck Pond champion.',
        mood: 'warm',
      },
    ],
  },
  {
    id: 'walk-chat-lanterns',
    category: 'walking',
    cooldownSeconds: 28,
    companionAnim: 'talk',
    lines: [
      {
        speaker: 'Sonakshi',
        text: 'My favourite part of tonight might be just wandering with no rush at all.',
        mood: 'warm',
      },
      {
        speaker: 'Tanmay',
        text: 'Same. Every turn brings a new little view, and I get to watch you notice all the details.',
        mood: 'romantic',
      },
    ],
  },
  {
    id: 'walk-chat-compliment',
    category: 'walking',
    cooldownSeconds: 30,
    companionAnim: 'talk',
    lines: [
      {
        speaker: 'Tanmay',
        text: 'Quick observation: you somehow look brighter than every lantern in this district.',
        mood: 'romantic',
      },
      {
        speaker: 'Sonakshi',
        text: 'Smooth, Tanmay. Very smooth.',
        mood: 'playful',
      },
    ],
  },
  {
    id: 'walk-chat-next-stop',
    category: 'walking',
    cooldownSeconds: 28,
    companionAnim: 'talk',
    lines: [
      {
        speaker: 'Tanmay',
        text: 'Where are we drifting next—another game booth, the riverside bridge, or the Rose Garden?',
        mood: 'warm',
      },
      {
        speaker: 'Tanmay',
        text: 'Wherever you pick, lead the way.',
        mood: 'romantic',
      },
    ],
  },
]
