import * as THREE from 'three'

export type CharacterAnimName =
  | 'idle'
  | 'walk'
  | 'run'
  | 'jump'
  | 'turn'
  | 'wave'
  | 'talk'
  | 'celebrate'
  | 'hold_hands'
  | 'sit'
  | 'sit_lean_shoulder'
  | 'sit_comfort'
  | 'hug'
  | 'present_rose'
  | 'accept_rose'

export interface CharacterRigRefs {
  rootBody: THREE.Group | null
  torso: THREE.Group | null
  head: THREE.Group | null
  leftArm: THREE.Group | null
  leftForearm: THREE.Group | null
  rightArm: THREE.Group | null
  rightForearm: THREE.Group | null
  leftLeg: THREE.Group | null
  leftShin: THREE.Group | null
  rightLeg: THREE.Group | null
  rightShin: THREE.Group | null
  skirt?: THREE.Group | null
  eyelids?: THREE.Group | null
}

export interface CharacterAnimatorState {
  phase: number
  blinkTimer: number
  isBlinking: boolean
  /** Current smoothed joint values to guarantee jitter-free transitions */
  bodyY: number
  torsoPitch: number
  torsoYaw: number
  torsoRoll: number
  headPitch: number
  headYaw: number
  headRoll: number
  leftArmX: number
  leftArmZ: number
  leftForearmX: number
  rightArmX: number
  rightArmZ: number
  rightForearmX: number
  leftLegX: number
  leftShinX: number
  rightLegX: number
  rightShinX: number
  skirtSwing: number
}

export function createAnimatorState(): CharacterAnimatorState {
  return {
    phase: 0,
    blinkTimer: 2.4,
    isBlinking: false,
    bodyY: 0,
    torsoPitch: 0,
    torsoYaw: 0,
    torsoRoll: 0,
    headPitch: 0,
    headYaw: 0,
    headRoll: 0,
    leftArmX: 0,
    leftArmZ: 0.08,
    leftForearmX: -0.08,
    rightArmX: 0,
    rightArmZ: -0.08,
    rightForearmX: -0.08,
    leftLegX: 0,
    leftShinX: 0,
    rightLegX: 0,
    rightShinX: 0,
    skirtSwing: 0,
  }
}

export interface AnimateCharacterInput {
  anim: CharacterAnimName
  /** True when character is also locomoting (allows upper-body wave/hold_hands while walking) */
  isMoving: boolean
  isRunning: boolean
  /** Signed angular turn velocity for turn lean/head lead */
  turnDelta: number
  /** Which arm is the inner hand-holding arm ('left' for Sonakshi, 'right' for Tanmay) */
  holdHandSide?: 'left' | 'right'
  elapsedTime: number
  delta: number
}

function damp(current: number, target: number, speed: number, delta: number): number {
  return THREE.MathUtils.lerp(current, target, 1 - Math.exp(-speed * delta))
}

/**
 * Computes target joint pose from high-level character state and smoothly blends
 * all articulated limbs without resets or discontinuities.
 */
export function updateCharacterAnimation(
  rig: CharacterRigRefs,
  state: CharacterAnimatorState,
  input: AnimateCharacterInput,
): void {
  const { anim, isMoving, isRunning, turnDelta, holdHandSide, elapsedTime, delta } = input

  // Advance locomotion / gesture phase smoothly
  const cycleSpeed =
    anim === 'run' || isRunning
      ? 11.5
      : anim === 'walk' || isMoving
        ? 7.8
        : anim === 'celebrate'
          ? 8.5
          : anim === 'wave'
            ? 6.4
            : anim === 'talk'
              ? 4.8
              : 2.0
  state.phase += delta * cycleSpeed

  // Blink cycle
  state.blinkTimer -= delta
  if (state.blinkTimer <= 0) {
    state.isBlinking = !state.isBlinking
    state.blinkTimer = state.isBlinking ? 0.13 : 2.6 + (elapsedTime % 2.4)
  }

  // Target values (initialized to relaxed idle)
  let tBodyY = Math.sin(elapsedTime * 2.1) * 0.014
  let tTorsoPitch = 0
  let tTorsoYaw = Math.sin(elapsedTime * 1.1) * 0.025
  let tTorsoRoll = 0
  let tHeadPitch = Math.sin(elapsedTime * 1.4) * 0.02
  let tHeadYaw = THREE.MathUtils.clamp(turnDelta * 0.45, -0.35, 0.35)
  let tHeadRoll = 0

  let tLeftArmX = Math.sin(elapsedTime * 2.0) * 0.03
  let tLeftArmZ = 0.1
  let tLeftForearmX = -0.12
  let tRightArmX = -Math.sin(elapsedTime * 2.0) * 0.03
  let tRightArmZ = -0.1
  let tRightForearmX = -0.12

  let tLeftLegX = 0
  let tLeftShinX = 0
  let tRightLegX = 0
  let tRightShinX = 0
  let tSkirtSwing = Math.sin(elapsedTime * 1.6) * 0.02

  // Lower-body locomotion layer (walk / run / jump / turn / sit)
  if (anim === 'sit' || anim === 'sit_lean_shoulder' || anim === 'sit_comfort') {
    tBodyY = -0.22 + Math.sin(elapsedTime * 1.8) * 0.01
    tTorsoPitch = -0.05
    tLeftLegX = -1.35
    tLeftShinX = 1.35
    tRightLegX = -1.35
    tRightShinX = 1.35
    tLeftArmX = -0.35
    tLeftArmZ = 0.16
    tLeftForearmX = -0.55
    tRightArmX = -0.35
    tRightArmZ = -0.16
    tRightForearmX = -0.55
    tHeadPitch = Math.sin(elapsedTime * 0.9) * 0.03

    if (anim === 'sit_lean_shoulder') {
      // Lean smoothly left (+X local) toward Tanmay's right shoulder
      tTorsoPitch = 0.02
      tTorsoRoll = -0.24
      tHeadPitch = 0.05
      tHeadRoll = -0.32
      tHeadYaw = 0.18
      tLeftArmX = -0.42
      tLeftArmZ = 0.24
      tRightArmX = -0.4
      tRightForearmX = -0.68
    } else if (anim === 'sit_comfort') {
      // Steady comforting posture tilting affectionately toward Sonakshi
      tTorsoPitch = -0.02
      tTorsoRoll = 0.05
      tHeadRoll = 0.12
      tHeadYaw = -0.16
      tRightArmX = -0.28
      tRightArmZ = -0.22
      tRightForearmX = -0.48
    }
  } else if (anim === 'jump') {
    tBodyY = 0.04
    tTorsoPitch = 0.06
    tLeftLegX = -0.42
    tLeftShinX = 0.65
    tRightLegX = -0.26
    tRightShinX = 0.45
    tLeftArmX = -0.55
    tLeftArmZ = 0.34
    tRightArmX = -0.55
    tRightArmZ = -0.34
    tLeftForearmX = -0.35
    tRightForearmX = -0.35
  } else if (isMoving || anim === 'walk' || anim === 'run') {
    const stride = isRunning ? 0.72 : 0.48
    const s = Math.sin(state.phase)
    const c = Math.cos(state.phase)

    tBodyY = Math.abs(s) * (isRunning ? 0.068 : 0.036)
    tTorsoPitch = isRunning ? 0.11 : 0.045
    tTorsoYaw = -s * (isRunning ? 0.1 : 0.06)
    tTorsoRoll = THREE.MathUtils.clamp(-turnDelta * 0.28, -0.14, 0.14)

    tLeftLegX = s * stride
    tRightLegX = -s * stride
    tLeftShinX = Math.max(0, -c) * (isRunning ? 0.78 : 0.44)
    tRightShinX = Math.max(0, c) * (isRunning ? 0.78 : 0.44)

    tLeftArmX = -s * stride * 0.78
    tRightArmX = s * stride * 0.78
    tLeftForearmX = isRunning ? -0.68 : -0.26 - Math.max(0, s) * 0.18
    tRightForearmX = isRunning ? -0.68 : -0.26 - Math.max(0, -s) * 0.18
    tSkirtSwing = s * (isRunning ? 0.14 : 0.08)
  } else if (anim === 'turn') {
    const step = Math.sin(state.phase * 1.8) * 0.16
    tTorsoYaw = THREE.MathUtils.clamp(turnDelta * 0.35, -0.25, 0.25)
    tLeftLegX = step
    tRightLegX = -step
    tLeftShinX = Math.max(0, -step) * 0.45
    tRightShinX = Math.max(0, step) * 0.45
  }

  // Upper-body expressive layers (wave / talk / celebrate / hold_hands)
  if (anim === 'wave') {
    tHeadRoll = 0.09
    tHeadPitch = -0.04
    tRightArmX = -0.45
    tRightArmZ = -2.35 + Math.sin(state.phase) * 0.24
    tRightForearmX = -0.65 + Math.sin(state.phase) * 0.35
  } else if (anim === 'talk') {
    const g = Math.sin(state.phase)
    tHeadPitch = Math.sin(state.phase * 0.8) * 0.07
    tHeadRoll = Math.cos(state.phase * 0.5) * 0.06
    tRightArmX = -0.48 - Math.max(0, g) * 0.22
    tRightArmZ = -0.22
    tRightForearmX = -0.62 - g * 0.2
    tLeftArmX = -0.32 - Math.max(0, -g) * 0.18
    tLeftArmZ = 0.2
    tLeftForearmX = -0.52 + g * 0.16
  } else if (anim === 'celebrate') {
    const bounce = Math.abs(Math.sin(state.phase))
    tBodyY = bounce * 0.12
    tHeadPitch = -0.1
    tHeadRoll = Math.sin(state.phase * 0.5) * 0.08
    tLeftArmX = -0.35
    tLeftArmZ = 2.45 + Math.sin(state.phase) * 0.15
    tLeftForearmX = -0.25
    tRightArmX = -0.35
    tRightArmZ = -2.45 - Math.sin(state.phase) * 0.15
    tRightForearmX = -0.25
    if (!isMoving) {
      tLeftLegX = -bounce * 0.16
      tLeftShinX = bounce * 0.32
      tRightLegX = -bounce * 0.1
      tRightShinX = bounce * 0.22
    }
  } else if (anim === 'hold_hands') {
    const handLift = isMoving ? -0.34 + Math.sin(state.phase) * 0.08 : -0.26
    if (holdHandSide === 'left') {
      tLeftArmX = handLift
      tLeftArmZ = 0.28
      tLeftForearmX = -0.22
    } else if (holdHandSide === 'right') {
      tRightArmX = handLift
      tRightArmZ = -0.28
      tRightForearmX = -0.22
    }
  } else if (anim === 'present_rose') {
    const breathe = Math.sin(elapsedTime * 2.2) * 0.03
    tTorsoPitch = 0.07
    tHeadPitch = 0.05
    tHeadRoll = 0.07
    tRightArmX = -0.98 + breathe
    tRightArmZ = -0.14
    tRightForearmX = -0.34
    tLeftArmX = -0.18
    tLeftArmZ = 0.14
    tLeftForearmX = -0.22
  } else if (anim === 'accept_rose') {
    const sway = Math.sin(elapsedTime * 2.5) * 0.04
    tTorsoPitch = -0.02
    tHeadRoll = -0.09 + sway * 0.5
    tHeadPitch = -0.04
    tRightArmX = -0.68
    tRightArmZ = -0.2
    tRightForearmX = -0.74
    tLeftArmX = -0.56
    tLeftArmZ = 0.22
    tLeftForearmX = -0.68
  } else if (anim === 'hug') {
    const breathe = Math.sin(elapsedTime * 2.1) * 0.025
    const tiltDir = holdHandSide === 'right' ? 1 : -1
    tBodyY = 0
    tTorsoPitch = 0.075 + breathe * 0.35
    tTorsoYaw = tiltDir * 0.06
    tHeadPitch = 0.05
    tHeadYaw = -tiltDir * 0.24
    tHeadRoll = tiltDir * 0.14
    tLeftArmX = -1.26 + breathe
    tLeftArmZ = 0.38
    tLeftForearmX = -0.84
    tRightArmX = -1.16 + breathe
    tRightArmZ = -0.38
    tRightForearmX = -0.82
    tLeftLegX = 0.04
    tRightLegX = -0.04
  }

  // Smoothly blend all joints (higher speed on legs for crisp footwork, smooth upper-body)
  const blend = 11.5
  state.bodyY = damp(state.bodyY, tBodyY, blend, delta)
  state.torsoPitch = damp(state.torsoPitch, tTorsoPitch, blend, delta)
  state.torsoYaw = damp(state.torsoYaw, tTorsoYaw, blend, delta)
  state.torsoRoll = damp(state.torsoRoll, tTorsoRoll, blend, delta)
  state.headPitch = damp(state.headPitch, tHeadPitch, 9.5, delta)
  state.headYaw = damp(state.headYaw, tHeadYaw, 10, delta)
  state.headRoll = damp(state.headRoll, tHeadRoll, 9.5, delta)

  state.leftArmX = damp(state.leftArmX, tLeftArmX, blend, delta)
  state.leftArmZ = damp(state.leftArmZ, tLeftArmZ, blend, delta)
  state.leftForearmX = damp(state.leftForearmX, tLeftForearmX, blend, delta)
  state.rightArmX = damp(state.rightArmX, tRightArmX, blend, delta)
  state.rightArmZ = damp(state.rightArmZ, tRightArmZ, blend, delta)
  state.rightForearmX = damp(state.rightForearmX, tRightForearmX, blend, delta)

  state.leftLegX = damp(state.leftLegX, tLeftLegX, 14, delta)
  state.leftShinX = damp(state.leftShinX, tLeftShinX, 14, delta)
  state.rightLegX = damp(state.rightLegX, tRightLegX, 14, delta)
  state.rightShinX = damp(state.rightShinX, tRightShinX, 14, delta)
  state.skirtSwing = damp(state.skirtSwing, tSkirtSwing, 10, delta)

  // Apply to Three.js joint hierarchy
  if (rig.rootBody) {
    rig.rootBody.position.y = state.bodyY
  }
  if (rig.torso) {
    rig.torso.rotation.set(state.torsoPitch, state.torsoYaw, state.torsoRoll)
  }
  if (rig.head) {
    rig.head.rotation.set(state.headPitch, state.headYaw, state.headRoll)
  }
  if (rig.leftArm) {
    rig.leftArm.rotation.set(state.leftArmX, 0, state.leftArmZ)
  }
  if (rig.leftForearm) {
    rig.leftForearm.rotation.x = state.leftForearmX
  }
  if (rig.rightArm) {
    rig.rightArm.rotation.set(state.rightArmX, 0, state.rightArmZ)
  }
  if (rig.rightForearm) {
    rig.rightForearm.rotation.x = state.rightForearmX
  }
  if (rig.leftLeg) {
    rig.leftLeg.rotation.x = state.leftLegX
  }
  if (rig.leftShin) {
    rig.leftShin.rotation.x = state.leftShinX
  }
  if (rig.rightLeg) {
    rig.rightLeg.rotation.x = state.rightLegX
  }
  if (rig.rightShin) {
    rig.rightShin.rotation.x = state.rightShinX
  }
  if (rig.skirt) {
    rig.skirt.rotation.x = state.skirtSwing
  }
  if (rig.eyelids) {
    rig.eyelids.scale.y = state.isBlinking ? 0.15 : 1
  }
}
