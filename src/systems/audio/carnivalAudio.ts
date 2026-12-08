import { useGameStore } from '../../store/gameStore'
import type { FinalePhase, ZoneId } from '../../types/game'

export type MusicThemeId =
  | 'entrance'
  | 'plaza'
  | 'sky'
  | 'games'
  | 'food'
  | 'fantasy'
  | 'rose'
  | 'moonlight'
  | 'secret'
  | 'finale'
  | 'opening'
  | 'journey_home'
  | 'credits'

interface ThemeRecipe {
  label: string
  bpm: number
  wave: OscillatorType
  chords: number[][]
  melody: number[]
  ambienceType: 'breeze' | 'crowd' | 'water' | 'night'
}

// Original gentle procedural chord progressions & pentatonic/major melodies (Hz)
const THEME_RECIPES: Record<MusicThemeId, ThemeRecipe> = {
  entrance: {
    label: 'Warm Lantern Welcome',
    bpm: 76,
    wave: 'triangle',
    chords: [
      [261.63, 329.63, 392.0], // C
      [220.0, 261.63, 329.63], // Am
      [174.61, 220.0, 261.63], // F
      [196.0, 246.94, 293.66], // G
    ],
    melody: [523.25, 659.25, 783.99, 659.25, 587.33, 523.25, 440.0, 392.0],
    ambienceType: 'crowd',
  },
  plaza: {
    label: 'Starlight Plaza Waltz',
    bpm: 84,
    wave: 'sine',
    chords: [
      [293.66, 369.99, 440.0], // D
      [246.94, 293.66, 369.99], // Bm
      [196.0, 246.94, 293.66], // G
      [220.0, 277.18, 329.63], // A
    ],
    melody: [587.33, 739.99, 880.0, 739.99, 659.25, 587.33, 493.88, 587.33],
    ambienceType: 'water',
  },
  sky: {
    label: 'Above the Ferris Lights',
    bpm: 68,
    wave: 'sine',
    chords: [
      [261.63, 329.63, 493.88], // Cmaj7
      [220.0, 261.63, 392.0], // Am7
      [174.61, 261.63, 329.63], // Fmaj7
      [196.0, 293.66, 392.0], // Gsus4
    ],
    melody: [783.99, 987.77, 1046.5, 783.99, 659.25, 783.99, 587.33, 523.25],
    ambienceType: 'breeze',
  },
  games: {
    label: 'Midway Chimes & Pop',
    bpm: 108,
    wave: 'triangle',
    chords: [
      [261.63, 329.63, 392.0],
      [174.61, 220.0, 261.63],
      [196.0, 246.94, 349.23],
      [261.63, 329.63, 392.0],
    ],
    melody: [523.25, 587.33, 659.25, 783.99, 880.0, 783.99, 659.25, 523.25],
    ambienceType: 'crowd',
  },
  food: {
    label: 'Velvet Crêpe Café',
    bpm: 78,
    wave: 'sine',
    chords: [
      [246.94, 311.13, 369.99],
      [207.65, 246.94, 311.13],
      [164.81, 207.65, 246.94],
      [185.0, 246.94, 277.18],
    ],
    melody: [493.88, 622.25, 739.99, 622.25, 554.37, 493.88, 415.3, 493.88],
    ambienceType: 'crowd',
  },
  fantasy: {
    label: 'Carousel & Wishing Waters',
    bpm: 88,
    wave: 'triangle',
    chords: [
      [233.08, 293.66, 349.23], // Bb
      [196.0, 233.08, 293.66], // Gm
      [155.56, 196.0, 233.08], // Eb
      [174.61, 220.0, 261.63], // F
    ],
    melody: [466.16, 587.33, 698.46, 783.99, 698.46, 587.33, 523.25, 466.16],
    ambienceType: 'water',
  },
  rose: {
    label: 'Under the Rose Arches',
    bpm: 70,
    wave: 'sine',
    chords: [
      [220.0, 277.18, 329.63], // A
      [185.0, 220.0, 277.18], // F#m
      [146.83, 185.0, 220.0], // D
      [164.81, 207.65, 246.94], // E
    ],
    melody: [554.37, 659.25, 880.0, 739.99, 659.25, 554.37, 493.88, 440.0],
    ambienceType: 'night',
  },
  moonlight: {
    label: 'Moonlight Canal Strings',
    bpm: 64,
    wave: 'sine',
    chords: [
      [196.0, 246.94, 293.66], // G
      [164.81, 196.0, 246.94], // Em
      [130.81, 164.81, 196.0], // C
      [146.83, 196.0, 220.0], // Dsus4
    ],
    melody: [587.33, 493.88, 392.0, 493.88, 659.25, 587.33, 493.88, 392.0],
    ambienceType: 'water',
  },
  secret: {
    label: 'Sanctuary of Wishes',
    bpm: 66,
    wave: 'sine',
    chords: [
      [261.63, 329.63, 392.0],
      [246.94, 293.66, 392.0],
      [220.0, 261.63, 329.63],
      [174.61, 220.0, 261.63],
    ],
    melody: [659.25, 783.99, 1046.5, 987.77, 783.99, 659.25, 587.33, 523.25],
    ambienceType: 'night',
  },
  finale: {
    label: 'Happy Birthday Resonance',
    bpm: 82,
    wave: 'triangle',
    chords: [
      [261.63, 329.63, 392.0],
      [174.61, 220.0, 261.63],
      [196.0, 246.94, 293.66],
      [261.63, 329.63, 523.25],
    ],
    melody: [523.25, 659.25, 783.99, 1046.5, 987.77, 880.0, 783.99, 659.25],
    ambienceType: 'night',
  },
  opening: {
    label: 'Night Bus to the Lights',
    bpm: 72,
    wave: 'sine',
    chords: [
      [220.0, 261.63, 329.63], // Am
      [174.61, 220.0, 261.63], // F
      [196.0, 246.94, 293.66], // G
      [261.63, 329.63, 392.0], // C
    ],
    melody: [440.0, 523.25, 659.25, 587.33, 523.25, 440.0, 392.0, 440.0],
    ambienceType: 'breeze',
  },
  journey_home: {
    label: 'Quiet Window Home',
    bpm: 58,
    wave: 'sine',
    chords: [
      [174.61, 220.0, 261.63], // Fmaj7
      [261.63, 329.63, 392.0], // C
      [196.0, 246.94, 293.66], // G6
      [220.0, 261.63, 329.63], // Am7
    ],
    melody: [523.25, 440.0, 392.0, 329.63, 349.23, 392.0, 440.0, 392.0],
    ambienceType: 'night',
  },
  credits: {
    label: 'And The Journey Continues',
    bpm: 64,
    wave: 'sine',
    chords: [
      [261.63, 329.63, 392.0],
      [220.0, 261.63, 329.63],
      [174.61, 220.0, 261.63],
      [261.63, 329.63, 493.88],
    ],
    melody: [659.25, 783.99, 880.0, 783.99, 659.25, 587.33, 523.25, 659.25],
    ambienceType: 'night',
  },
}

export function resolveMusicTheme(zoneId: ZoneId, finalePhase: FinalePhase): MusicThemeId {
  if (finalePhase === 'celebrating' || finalePhase === 'hugging' || finalePhase === 'letter') {
    return 'finale'
  }
  switch (zoneId) {
    case 'grand-entrance':
      return 'entrance'
    case 'central-plaza':
      return 'plaza'
    case 'sky-district':
      return 'sky'
    case 'game-street':
      return 'games'
    case 'food-avenue':
      return 'food'
    case 'fantasy-garden':
      return 'fantasy'
    case 'rose-garden':
      return 'rose'
    case 'moonlight-walk':
    case 'hidden-cove':
      return 'moonlight'
    case 'secret-garden':
      return 'secret'
  }
}

class CarnivalAudioController {
  private ctx: AudioContext | null = null
  private musicMaster: GainNode | null = null
  private ambienceMaster: GainNode | null = null
  private activeTheme: MusicThemeId = 'entrance'
  private pendingTheme: MusicThemeId | null = null
  private stepIndex = 0
  private schedulerId: number | null = null
  private debounceId: number | null = null
  private started = false
  private noiseSource: AudioBufferSourceNode | null = null
  private noiseFilter: BiquadFilterNode | null = null

  public unlockAndStart(): void {
    if (typeof window === 'undefined') return
    if (!this.ctx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!Ctx) return
      this.ctx = new Ctx()

      this.musicMaster = this.ctx.createGain()
      this.ambienceMaster = this.ctx.createGain()
      this.musicMaster.gain.value = 0.0001
      this.ambienceMaster.gain.value = 0.0001
      this.musicMaster.connect(this.ctx.destination)
      this.ambienceMaster.connect(this.ctx.destination)

      this.initAmbienceBed()
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {})
    }

    if (!this.started) {
      this.started = true
      this.schedulerId = window.setInterval(() => this.tickNote(), 520)
    }
    this.syncVolumes()
  }

  private initAmbienceBed(): void {
    if (!this.ctx || !this.ambienceMaster) return
    const bufferSize = this.ctx.sampleRate * 2
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate)
    const data = buffer.getChannelData(0)
    let lastOut = 0
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1
      data[i] = (lastOut + 0.025 * white) / 1.025
      lastOut = data[i]
      data[i] *= 1.4
    }

    const src = this.ctx.createBufferSource()
    src.buffer = buffer
    src.loop = true

    const filter = this.ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 420

    src.connect(filter)
    filter.connect(this.ambienceMaster)
    src.start()

    this.noiseSource = src
    this.noiseFilter = filter
  }

  public syncVolumes(): void {
    if (!this.ctx || !this.musicMaster || !this.ambienceMaster) return
    const { audioMuted, musicVolume, ambienceVolume } = useGameStore.getState()
    const now = this.ctx.currentTime
    const mVol = audioMuted ? 0.0001 : Math.max(0.0001, musicVolume * 0.14)
    const aVol = audioMuted ? 0.0001 : Math.max(0.0001, ambienceVolume * 0.055)
    this.musicMaster.gain.setTargetAtTime(mVol, now, 0.25)
    this.ambienceMaster.gain.setTargetAtTime(aVol, now, 0.35)
  }

  public requestTheme(theme: MusicThemeId, immediate = false): void {
    if (theme === this.activeTheme) {
      this.pendingTheme = null
      if (this.debounceId !== null) {
        globalThis.clearTimeout(this.debounceId)
        this.debounceId = null
      }
      return
    }
    if (!immediate && this.pendingTheme === theme) return

    if (this.debounceId !== null) {
      globalThis.clearTimeout(this.debounceId)
      this.debounceId = null
    }
    if (immediate) {
      this.pendingTheme = null
      this.activeTheme = theme
      this.updateAmbienceFilter()
      return
    }
    this.pendingTheme = theme
    const isCinematic =
      theme === 'finale' ||
      theme === 'opening' ||
      theme === 'journey_home' ||
      theme === 'credits'
    const delayMs = isCinematic ? 120 : 950
    this.debounceId = globalThis.setTimeout(() => {
      this.debounceId = null
      if (!this.pendingTheme) return
      this.activeTheme = this.pendingTheme
      this.pendingTheme = null
      this.updateAmbienceFilter()
    }, delayMs) as unknown as number
  }

  private updateAmbienceFilter(): void {
    if (!this.ctx || !this.noiseFilter) return
    const recipe = THEME_RECIPES[this.activeTheme]
    const targetFreq =
      recipe.ambienceType === 'water'
        ? 680
        : recipe.ambienceType === 'crowd'
          ? 340
          : recipe.ambienceType === 'night'
            ? 240
            : 460
    this.noiseFilter.frequency.setTargetAtTime(targetFreq, this.ctx.currentTime, 0.8)
  }

  private tickNote(): void {
    if (!this.ctx || !this.musicMaster) return
    if (this.ctx.state !== 'running') return
    const { audioMuted, musicVolume, isPaused } = useGameStore.getState()
    if (audioMuted || musicVolume <= 0.01 || isPaused) return

    const recipe = THEME_RECIPES[this.activeTheme]
    const now = this.ctx.currentTime
    const step = this.stepIndex % recipe.melody.length
    this.stepIndex += 1

    // Soft chord pad on bar boundaries
    if (step % 4 === 0) {
      const chordIdx = Math.floor(this.stepIndex / 4) % recipe.chords.length
      const chord = recipe.chords[chordIdx]
      for (const freq of chord) {
        const osc = this.ctx.createOscillator()
        const g = this.ctx.createGain()
        osc.type = 'sine'
        osc.frequency.setValueAtTime(freq * 0.5, now)
        g.gain.setValueAtTime(0.0001, now)
        g.gain.linearRampToValueAtTime(0.18, now + 0.35)
        g.gain.exponentialRampToValueAtTime(0.0001, now + 2.05)
        osc.connect(g)
        g.connect(this.musicMaster)
        osc.start(now)
        osc.stop(now + 2.15)
      }
    }

    // Gentle lead note every beat (leave brief breathing rests on step 6)
    if (step !== 6) {
      const freq = recipe.melody[step]
      const osc = this.ctx.createOscillator()
      const g = this.ctx.createGain()
      osc.type = recipe.wave
      osc.frequency.setValueAtTime(freq, now)
      g.gain.setValueAtTime(0.0001, now)
      g.gain.linearRampToValueAtTime(0.14, now + 0.04)
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.65)
      osc.connect(g)
      g.connect(this.musicMaster)
      osc.start(now)
      osc.stop(now + 0.72)
    }

    // Subtle night sparkle / water chime in gardens & moonlight walk
    if ((recipe.ambienceType === 'water' || recipe.ambienceType === 'night') && step % 3 === 1) {
      const sparkleFreq = recipe.melody[(step + 2) % recipe.melody.length] * 2
      const osc = this.ctx.createOscillator()
      const g = this.ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(sparkleFreq, now + 0.14)
      g.gain.setValueAtTime(0.0001, now + 0.14)
      g.gain.linearRampToValueAtTime(0.04, now + 0.18)
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.55)
      osc.connect(g)
      g.connect(this.musicMaster)
      osc.start(now + 0.14)
      osc.stop(now + 0.6)
    }
  }

  public getCurrentThemeLabel(): string {
    return THEME_RECIPES[this.activeTheme].label
  }

  public dispose(): void {
    if (this.schedulerId !== null) window.clearInterval(this.schedulerId)
    if (this.debounceId !== null) window.clearTimeout(this.debounceId)
    try {
      this.noiseSource?.stop()
    } catch {
      // ignore
    }
    this.ctx?.close().catch(() => {})
    this.ctx = null
    this.started = false
  }
}

export const carnivalAudio = new CarnivalAudioController()
