import type { CinematicId } from '../types/game'

export interface CinematicStepSpec {
  id: string
  sceneTitle: string
  speaker: string
  text: string
  /** Relative camera offset when relativeToBus is true, or world coords otherwise */
  relativeToBus?: boolean
  camPos: [number, number, number]
  lookAt: [number, number, number]
  busPose?: 'sit' | 'sit_lean_shoulder'
  doorsOpen?: boolean
}

export const CINEMATIC_STEPS: Record<CinematicId, CinematicStepSpec[]> = {
  opening: [
    {
      id: 'open-a',
      sceneTitle: 'SCENE I · THE NIGHT BUS',
      speaker: 'Narrator',
      text: 'Out past the quiet hills, the lights of Our Little Carnival shimmer into view against the purple sky.',
      camPos: [16, 7.5, 55],
      lookAt: [2, 3.2, 24],
      doorsOpen: false,
    },
    {
      id: 'open-b1',
      sceneTitle: 'SCENE II · WINDOW SEATS',
      speaker: 'Tanmay',
      text: 'Look past the lantern trees up ahead—I think we’re finally here.',
      relativeToBus: true,
      camPos: [-1.35, 1.62, -0.78],
      lookAt: [0.62, 1.28, 0.05],
      busPose: 'sit',
      doorsOpen: false,
    },
    {
      id: 'open-b2',
      sceneTitle: 'SCENE II · WINDOW SEATS',
      speaker: 'Sonakshi',
      text: 'Whoa… you weren’t kidding about the Sky Wheel lights! Everything looks glowing!',
      relativeToBus: true,
      camPos: [-1.28, 1.58, -0.75],
      lookAt: [0.62, 1.3, 0.02],
      busPose: 'sit',
      doorsOpen: false,
    },
    {
      id: 'open-b3',
      sceneTitle: 'SCENE II · WINDOW SEATS',
      speaker: 'Tanmay',
      text: 'No queues, warm cotton candy air, and the whole night ahead of us. Let’s make tonight special.',
      relativeToBus: true,
      camPos: [-1.32, 1.58, 0.72],
      lookAt: [0.62, 1.28, -0.02],
      busPose: 'sit',
      doorsOpen: false,
    },
    {
      id: 'open-c',
      sceneTitle: 'SCENE III · CARNIVAL ARRIVAL',
      speaker: 'Tanmay',
      text: 'Right on time. Welcome to Our Little Carnival, Sonakshi ✨ Shall we step through the archway?',
      camPos: [-5.6, 2.3, 37.8],
      lookAt: [0, 1.8, 25],
      doorsOpen: true,
    },
  ],

  journey_home: [
    {
      id: 'home-a',
      sceneTitle: 'EPILOGUE · LEAVING THE LIGHTS',
      speaker: 'Sonakshi',
      text: 'I don’t think I’m ever going to forget tonight—the games, the rose garden, the fireworks… all of it.',
      camPos: [4.8, 2.2, 37.5],
      lookAt: [-0.4, 1.4, 29.0],
      doorsOpen: false,
    },
    {
      id: 'home-b',
      sceneTitle: 'EPILOGUE · THE LAST BUS',
      speaker: 'Tanmay',
      text: 'Looks like our ride back just pulled up. Ready to grab our quiet window seats?',
      camPos: [-6.4, 2.5, 34.5],
      lookAt: [0.5, 1.5, 40.0],
      doorsOpen: true,
    },
    {
      id: 'home-c',
      sceneTitle: 'THE JOURNEY HOME · QUIET ROAD',
      speaker: 'Tanmay',
      text: 'Tired after walking the whole park and winning every plushie?',
      relativeToBus: true,
      camPos: [-1.35, 1.6, -0.72],
      lookAt: [0.62, 1.28, 0.0],
      busPose: 'sit',
      doorsOpen: false,
    },
    {
      id: 'home-d',
      sceneTitle: 'THE JOURNEY HOME · HEAD ON HIS SHOULDER',
      speaker: 'Sonakshi',
      text: 'Just a happy kind of tired. Thank you for giving me the best birthday, Tanmay.',
      relativeToBus: true,
      camPos: [-1.32, 1.56, -0.64],
      lookAt: [0.62, 1.26, 0.02],
      busPose: 'sit_lean_shoulder',
      doorsOpen: false,
    },
    {
      id: 'home-e',
      sceneTitle: 'THE JOURNEY HOME · DISTANT HORIZON',
      speaker: 'Tanmay',
      text: 'Rest for a bit, birthday girl. The whole way back is quiet under the stars. ❤️',
      relativeToBus: true,
      camPos: [-0.45, 1.65, -0.82],
      lookAt: [2.2, 1.85, -8.5],
      busPose: 'sit_lean_shoulder',
      doorsOpen: false,
    },
  ],
}
