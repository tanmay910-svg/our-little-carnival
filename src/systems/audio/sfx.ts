import { useGameStore } from '../../store/gameStore'

export type SfxType =
  | 'collect'
  | 'pop'
  | 'toss'
  | 'ringScore'
  | 'reward'
  | 'board'
  | 'error'
  | 'celebration'
  | 'firework'
  | 'rose'
  | 'splash'
  | 'whack'
  | 'swish'
  | 'busBrake'
  | 'busDoor'

let audioCtx: AudioContext | null = null

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctx) return null
  if (!audioCtx) {
    audioCtx = new Ctx()
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {})
  }
  return audioCtx
}

function playTone(
  ctx: AudioContext,
  freq: number,
  duration: number,
  delay: number,
  volume: number,
  type: OscillatorType = 'sine',
  endFreq?: number,
) {
  const now = ctx.currentTime + delay
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, now)
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration)
  }

  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.linearRampToValueAtTime(volume, now + 0.015)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)

  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(now)
  osc.stop(now + duration + 0.02)
}

export function playSfx(kind: SfxType): void {
  const { audioMuted, audioVolume } = useGameStore.getState()
  if (audioMuted || audioVolume <= 0.01) return

  const ctx = getAudioContext()
  if (!ctx) return

  const v = Math.min(0.28, audioVolume * 0.22)

  switch (kind) {
    case 'collect':
      playTone(ctx, 587.33, 0.16, 0, v, 'triangle')
      playTone(ctx, 783.99, 0.18, 0.07, v, 'triangle')
      playTone(ctx, 1046.5, 0.28, 0.14, v, 'sine')
      break
    case 'pop':
      playTone(ctx, 420, 0.09, 0, v * 1.15, 'triangle', 120)
      playTone(ctx, 880, 0.06, 0.02, v * 0.6, 'sine', 1320)
      break
    case 'toss':
      playTone(ctx, 260, 0.14, 0, v * 0.75, 'sine', 460)
      break
    case 'ringScore':
      playTone(ctx, 659.25, 0.14, 0, v, 'triangle')
      playTone(ctx, 987.77, 0.24, 0.06, v, 'sine')
      break
    case 'reward':
      playTone(ctx, 523.25, 0.16, 0, v, 'triangle')
      playTone(ctx, 659.25, 0.16, 0.08, v, 'triangle')
      playTone(ctx, 783.99, 0.18, 0.16, v, 'triangle')
      playTone(ctx, 1046.5, 0.34, 0.24, v, 'sine')
      break
    case 'board':
      playTone(ctx, 440, 0.18, 0, v * 0.9, 'sine')
      playTone(ctx, 659.25, 0.26, 0.09, v * 0.9, 'sine')
      break
    case 'error':
      playTone(ctx, 220, 0.12, 0, v * 0.8, 'triangle', 165)
      break
    case 'celebration':
      playTone(ctx, 523.25, 0.22, 0, v, 'triangle')
      playTone(ctx, 659.25, 0.22, 0.1, v, 'triangle')
      playTone(ctx, 783.99, 0.24, 0.2, v, 'triangle')
      playTone(ctx, 1046.5, 0.42, 0.32, v * 1.1, 'sine')
      playTone(ctx, 1318.5, 0.5, 0.44, v, 'sine')
      break
    case 'firework':
      playTone(ctx, 320, 0.22, 0, v * 0.6, 'sine', 960)
      playTone(ctx, 880, 0.18, 0.22, v * 0.75, 'triangle', 220)
      break
    case 'rose':
      playTone(ctx, 659.25, 0.2, 0, v * 0.95, 'sine')
      playTone(ctx, 880.0, 0.22, 0.08, v * 0.9, 'sine')
      playTone(ctx, 1174.66, 0.36, 0.16, v, 'triangle')
      break
    case 'splash':
      playTone(ctx, 480, 0.12, 0, v * 0.75, 'sine', 240)
      playTone(ctx, 720, 0.18, 0.06, v * 0.8, 'sine', 540)
      break
    case 'whack':
      playTone(ctx, 210, 0.08, 0, v * 1.1, 'triangle', 95)
      playTone(ctx, 680, 0.12, 0.04, v * 0.8, 'sine')
      break
    case 'swish':
      playTone(ctx, 540, 0.12, 0, v * 0.8, 'sine', 920)
      playTone(ctx, 1046.5, 0.22, 0.09, v, 'triangle')
      break
    case 'busBrake':
      playTone(ctx, 175, 0.45, 0, v * 0.65, 'sine', 95)
      playTone(ctx, 640, 0.3, 0.08, v * 0.25, 'triangle', 420)
      break
    case 'busDoor':
      playTone(ctx, 290, 0.24, 0, v * 0.55, 'triangle', 460)
      playTone(ctx, 520, 0.16, 0.16, v * 0.45, 'sine')
      break
  }
}
