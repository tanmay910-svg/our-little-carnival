import * as THREE from 'three'
import type { CharacterAnimName } from '../../systems/animation/characterAnimator'
import type { CompanionState } from '../../types/game'
import { WORLD_COLLIDERS, resolveWorldCollision } from '../world/worldColliders'

export interface CompanionAIContext {
  state: CompanionState
  stateElapsed: number
  actionRemaining: number
  playerStoppedElapsed: number
  isMoving: boolean
  isRunning: boolean
}

export interface CompanionStepInput {
  companionPos: THREE.Vector3
  companionYaw: number
  playerPos: THREE.Vector3
  playerYaw: number
  playerMoving: boolean
  playerRunning: boolean
  holdingHands: boolean
  secretGardenLocked?: boolean
  requestedAction: 'none' | 'wave' | 'talk' | 'celebrate' | 'present_rose'
  delta: number
}

export interface CompanionStepOutput {
  nextState: CompanionState
  anim: CharacterAnimName
  isMoving: boolean
  isRunning: boolean
  targetYaw: number
  turnDelta: number
}

const _targetPos = new THREE.Vector3()
const _toTarget = new THREE.Vector3()
const _steerDir = new THREE.Vector3()
const _toPlayer = new THREE.Vector3()
const _probe = new THREE.Vector3()

export function createCompanionAIContext(): CompanionAIContext {
  return {
    state: 'FOLLOW',
    stateElapsed: 0,
    actionRemaining: 0,
    playerStoppedElapsed: 0,
    isMoving: false,
    isRunning: false,
  }
}

function shortestAngleDiff(from: number, to: number): number {
  let diff = ((to - from + Math.PI) % (Math.PI * 2)) - Math.PI
  if (diff < -Math.PI) diff += Math.PI * 2
  return diff
}

/**
 * Adds tangential steering around world obstacles ahead of Tanmay
 * so he smoothly walks around fountains, benches, booths, and pillars.
 */
function steerAroundObstacles(
  pos: THREE.Vector3,
  desiredDir: THREE.Vector3,
  outDir: THREE.Vector3,
): void {
  outDir.copy(desiredDir)
  _probe.copy(pos).addScaledVector(desiredDir, 1.35)

  for (const col of WORLD_COLLIDERS) {
    let cx: number
    let cz: number
    let avoidRadius: number

    if (col.type === 'circle') {
      cx = col.x
      cz = col.z
      avoidRadius = col.radius + 0.72
    } else {
      cx = (col.minX + col.maxX) * 0.5
      cz = (col.minZ + col.maxZ) * 0.5
      const halfW = (col.maxX - col.minX) * 0.5
      const halfD = (col.maxZ - col.minZ) * 0.5
      avoidRadius = Math.hypot(halfW, halfD) + 0.55
    }

    const dx = _probe.x - cx
    const dz = _probe.z - cz
    const distSq = dx * dx + dz * dz
    if (distSq < avoidRadius * avoidRadius) {
      const dist = Math.max(0.001, Math.sqrt(distSq))
      // Perpendicular tangent choosing the clearer side
      const perpX = -desiredDir.z
      const perpZ = desiredDir.x
      const side = dx * perpX + dz * perpZ >= 0 ? 1 : -1
      const weight = ((avoidRadius - dist) / avoidRadius) * 1.45
      outDir.x += perpX * side * weight
      outDir.z += perpZ * side * weight
    }
  }

  if (outDir.lengthSq() > 0.0001) {
    outDir.normalize()
  } else {
    outDir.copy(desiredDir)
  }
}

export function stepCompanionAI(
  ctx: CompanionAIContext,
  input: CompanionStepInput,
): CompanionStepOutput {
  const {
    companionPos,
    companionYaw,
    playerPos,
    playerYaw,
    playerMoving,
    playerRunning,
    holdingHands,
    requestedAction,
    delta,
  } = input

  ctx.stateElapsed += delta
  if (playerMoving) {
    ctx.playerStoppedElapsed = 0
  } else {
    ctx.playerStoppedElapsed += delta
  }

  // Handle explicit interaction / celebration / dialogue requests
  if (requestedAction === 'celebrate') {
    ctx.state = 'CELEBRATION'
    ctx.stateElapsed = 0
    ctx.actionRemaining = 2.8
  } else if (requestedAction === 'present_rose') {
    ctx.state = 'PRESENT_ROSE'
    ctx.stateElapsed = 0
    ctx.actionRemaining = 3.2
  } else if (requestedAction === 'wave') {
    ctx.state = 'INTERACT'
    ctx.stateElapsed = 0
    ctx.actionRemaining = 2.1
  } else if (requestedAction === 'talk') {
    ctx.state = 'DIALOGUE'
    ctx.stateElapsed = 0
    ctx.actionRemaining = 3.4
  }

  // Compute desired anchor beside or slightly behind Sonakshi
  // Local +X rotated by playerYaw points to Sonakshi's LEFT side
  const leftX = Math.cos(playerYaw)
  const leftZ = -Math.sin(playerYaw)
  const fwdX = Math.sin(playerYaw)
  const fwdZ = Math.cos(playerYaw)

  const sideOffset = holdingHands ? 0.68 : 1.38
  const backOffset = holdingHands ? 0.0 : -0.78

  _targetPos.set(
    playerPos.x + leftX * sideOffset + fwdX * backOffset,
    0,
    playerPos.z + leftZ * sideOffset + fwdZ * backOffset,
  )

  _toTarget.subVectors(_targetPos, companionPos)
  _toTarget.y = 0
  const distToTarget = _toTarget.length()

  _toPlayer.subVectors(playerPos, companionPos)
  _toPlayer.y = 0
  const distToPlayer = _toPlayer.length()

  // Update timed states (DIALOGUE, INTERACT, CELEBRATION, PRESENT_ROSE)
  if (
    ctx.state === 'DIALOGUE' ||
    ctx.state === 'INTERACT' ||
    ctx.state === 'CELEBRATION' ||
    ctx.state === 'PRESENT_ROSE'
  ) {
    ctx.actionRemaining -= delta
    // Break out early if player sprints far away
    if (ctx.actionRemaining <= 0 || distToPlayer > 5.2 || holdingHands) {
      ctx.state = holdingHands ? 'HOLD_HANDS' : distToTarget > 1.0 ? 'FOLLOW' : 'IDLE'
      ctx.stateElapsed = 0
    }
  } else if (holdingHands) {
    if (ctx.state !== 'HOLD_HANDS') {
      ctx.state = 'HOLD_HANDS'
      ctx.stateElapsed = 0
    }
  } else {
    // Autonomous state transitions with hysteresis to avoid jitter
    if (distToTarget > 4.6) {
      if (ctx.state !== 'APPROACH') {
        ctx.state = 'APPROACH'
        ctx.stateElapsed = 0
      }
    } else if (ctx.state === 'APPROACH') {
      if (distToTarget < 1.85) {
        ctx.state = distToTarget < 0.32 && ctx.playerStoppedElapsed > 0.2 ? 'IDLE' : 'FOLLOW'
        ctx.stateElapsed = 0
      }
    } else if (ctx.state === 'IDLE') {
      if (distToTarget > 0.85 || (playerMoving && distToTarget > 0.35)) {
        ctx.state = 'FOLLOW'
        ctx.stateElapsed = 0
      }
    } else {
      // FOLLOW -> IDLE only once arrived and Sonakshi has settled
      if (distToTarget < 0.25 && ctx.playerStoppedElapsed > 0.22) {
        ctx.state = 'IDLE'
        ctx.stateElapsed = 0
      }
    }
  }

  // Fallback warp if separated across huge distance (e.g., stuck behind geometry)
  if (distToPlayer > 18) {
    companionPos.set(_targetPos.x, 0, _targetPos.z)
    resolveWorldCollision(companionPos, 0.42)
  }

  // Movement execution
  const allowMoveInState =
    ctx.state === 'FOLLOW' || ctx.state === 'APPROACH' || ctx.state === 'HOLD_HANDS'

  const stopThreshold = holdingHands ? 0.08 : 0.2
  const shouldMove = allowMoveInState && distToTarget > stopThreshold
  let isRunning = false

  if (shouldMove) {
    const dir = _toTarget.clone().normalize()
    steerAroundObstacles(companionPos, dir, _steerDir)

    isRunning = ctx.state === 'APPROACH' || (holdingHands && playerRunning) || distToTarget > 3.6
    const baseSpeed = holdingHands
      ? playerRunning
        ? 8.9
        : 5.4
      : ctx.state === 'APPROACH'
        ? 8.4
        : 5.1
    const speed = distToTarget > 6 ? 9.4 : baseSpeed
    const step = Math.min(distToTarget, speed * delta)

    companionPos.addScaledVector(_steerDir, step)
  }

  // Keep comfortable personal space from Sonakshi (avoid overlapping)
  const minSeparation = holdingHands ? 0.64 : 0.92
  _toPlayer.subVectors(companionPos, playerPos)
  _toPlayer.y = 0
  const postDist = _toPlayer.length()
  if (postDist < minSeparation) {
    if (postDist > 0.001) {
      _toPlayer.normalize()
    } else {
      _toPlayer.set(leftX, 0, leftZ)
    }
    const push = (minSeparation - postDist) * (holdingHands ? 0.65 : 1.0)
    companionPos.addScaledVector(_toPlayer, push)
  }

  // Resolve static world obstacles (and Moon Gate seal if locked)
  resolveWorldCollision(companionPos, 0.42, Boolean(input.secretGardenLocked))

  // Determine facing direction
  let desiredYaw: number
  if (shouldMove) {
    desiredYaw = holdingHands && distToTarget < 0.35
      ? playerYaw
      : Math.atan2(_steerDir.x, _steerDir.z)
  } else if (holdingHands) {
    desiredYaw = playerYaw
  } else if (
    ctx.state === 'DIALOGUE' ||
    ctx.state === 'INTERACT' ||
    ctx.state === 'CELEBRATION' ||
    ctx.state === 'PRESENT_ROSE' ||
    ctx.state === 'IDLE'
  ) {
    // Look naturally toward Sonakshi
    desiredYaw = Math.atan2(
      playerPos.x - companionPos.x,
      playerPos.z - companionPos.z,
    )
  } else {
    desiredYaw = companionYaw
  }

  const turnDelta = shortestAngleDiff(companionYaw, desiredYaw)

  // Determine animation state cleanly from AI + motion
  let anim: CharacterAnimName = 'idle'
  if (ctx.state === 'PRESENT_ROSE') {
    anim = 'present_rose'
  } else if (ctx.state === 'CELEBRATION') {
    anim = 'celebrate'
  } else if (ctx.state === 'INTERACT') {
    anim = 'wave'
  } else if (ctx.state === 'DIALOGUE') {
    anim = 'talk'
  } else if (ctx.state === 'HOLD_HANDS') {
    anim = 'hold_hands'
  } else if (shouldMove) {
    anim = isRunning ? 'run' : 'walk'
  } else if (Math.abs(turnDelta) > 0.22) {
    anim = 'turn'
  }

  ctx.isMoving = shouldMove
  ctx.isRunning = isRunning

  return {
    nextState: ctx.state,
    anim,
    isMoving: shouldMove,
    isRunning,
    targetYaw: desiredYaw,
    turnDelta,
  }
}
