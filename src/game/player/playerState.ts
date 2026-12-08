import * as THREE from 'three'

/**
 * Mutable 60fps spatial state shared across R3F useFrame loops
 * without triggering React re-renders.
 */
export const playerPosition = new THREE.Vector3(0, 0, 32)
export const playerVelocity = new THREE.Vector3(0, 0, 0)
export const companionPosition = new THREE.Vector3(-1.35, 0, 32.65)

export const characterMotion = {
  playerYaw: Math.PI, // Facing -Z into the Grand Entrance
  companionYaw: Math.PI,
  isMoving: false,
  isRunning: false,
  isGrounded: true,
  verticalVelocity: 0,
}

export const rideRigState = {
  playerSeatPos: new THREE.Vector3(0, 0, 0),
  playerSeatYaw: 0,
  companionSeatPos: new THREE.Vector3(0, 0, 0),
  companionSeatYaw: 0,
  cameraFocus: new THREE.Vector3(0, 2, 0),
  defaultCamYaw: 0,
  defaultCamPitch: 0.2,
  defaultCamDist: 6.5,
}

export const pairedInteractionState = {
  activeBench: null as {
    id: string
    label: string
    playerSeat: [number, number, number]
    companionSeat: [number, number, number]
    yaw: number
  } | null,
  roseGiftTimer: 0,
}

export const cinematicBusState = {
  busX: 44,
  busZ: 40.5,
  targetBusX: 0,
  speed: 0,
  doorsOpen: false,
  visible: false,
  mode: 'idle' as 'idle' | 'opening_approach' | 'opening_cruise' | 'opening_stop' | 'ending_arrive' | 'ending_cruise',
  playerSeatedInBus: false,
  companionSeatedInBus: false,
  playerBusPose: 'sit' as 'sit' | 'sit_lean_shoulder',
  companionBusPose: 'sit' as 'sit' | 'sit_comfort',
  sceneElapsed: 0,
}

export const emoteChannel = {
  playerEmote: 'none' as 'none' | 'wave' | 'celebrate' | 'accept_rose',
  playerEmoteRemaining: 0,
  companionActionSeq: 0,
  companionAction: 'none' as 'none' | 'wave' | 'talk' | 'celebrate' | 'present_rose',
}

export function queuePlayerAndCompanionEmote(
  kind: 'wave' | 'talk' | 'celebrate' | 'present_rose',
): void {
  if (kind === 'wave') {
    emoteChannel.playerEmote = 'wave'
    emoteChannel.playerEmoteRemaining = 1.9
  } else if (kind === 'celebrate') {
    emoteChannel.playerEmote = 'celebrate'
    emoteChannel.playerEmoteRemaining = 2.6
  } else if (kind === 'present_rose') {
    emoteChannel.playerEmote = 'accept_rose'
    emoteChannel.playerEmoteRemaining = 3.2
    pairedInteractionState.roseGiftTimer = 3.2
  }
  emoteChannel.companionAction = kind
  emoteChannel.companionActionSeq += 1
}

export const cameraRigState = {
  /** Azimuth angle around player (0 = camera behind player looking toward -Z) */
  yaw: 0,
  /** Elevation angle above ground */
  pitch: 0.25,
  /** Distance from player look target */
  distance: 9.8,
  resetRequested: false,
}

export function requestCameraReset() {
  cameraRigState.resetRequested = true
}
