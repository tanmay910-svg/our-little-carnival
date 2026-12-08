import { useCallback, useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { detectZoneAtPosition } from '../data/zones'
import { useGameStore } from '../store/gameStore'
import {
  type CharacterAnimName,
  type CharacterRigRefs,
  createAnimatorState,
  updateCharacterAnimation,
} from '../systems/animation/characterAnimator'
import { SonakshiModel } from './player/SonakshiModel'
import {
  cameraRigState,
  characterMotion,
  cinematicBusState,
  companionPosition,
  emoteChannel,
  pairedInteractionState,
  playerPosition,
  playerVelocity,
  rideRigState,
} from './player/playerState'
import { carnivalAudio } from '../systems/audio/carnivalAudio'
import { resolveWorldCollision } from './world/worldColliders'

export { playerPosition }

function lerpAngle(from: number, to: number, t: number): number {
  let diff = ((to - from + Math.PI) % (Math.PI * 2)) - Math.PI
  if (diff < -Math.PI) diff += Math.PI * 2
  return from + diff * t
}

function shortestAngleDiff(from: number, to: number): number {
  let diff = ((to - from + Math.PI) % (Math.PI * 2)) - Math.PI
  if (diff < -Math.PI) diff += Math.PI * 2
  return diff
}

export function Player() {
  const group = useRef<THREE.Group>(null)
  const rigRefs = useRef<CharacterRigRefs>({
    rootBody: null,
    torso: null,
    head: null,
    leftArm: null,
    leftForearm: null,
    rightArm: null,
    rightForearm: null,
    leftLeg: null,
    leftShin: null,
    rightLeg: null,
    rightShin: null,
    skirt: null,
    eyelids: null,
  })
  const animatorState = useRef(createAnimatorState())

  const setRigRef = useCallback(
    <K extends keyof CharacterRigRefs>(key: K) =>
      (el: CharacterRigRefs[K]) => {
        rigRefs.current[key] = el
      },
    [],
  )

  const keys = useRef<Record<string, boolean>>({})
  const jumpQueued = useRef(false)
  const lastTouchJump = useRef(0)
  const moveInput = useRef(new THREE.Vector2())
  const worldDir = useRef(new THREE.Vector3())
  const sepVec = useRef(new THREE.Vector3())

  useEffect(() => {
    if (group.current) {
      group.current.position.copy(playerPosition)
      group.current.rotation.y = characterMotion.playerYaw
    }
  }, [])

  useEffect(() => {
    const down = (event: KeyboardEvent) => {
      carnivalAudio.unlockAndStart()
      const k = event.key.toLowerCase()
      if (k === 'escape' && !event.repeat) {
        useGameStore.getState().togglePause()
        return
      }
      if (!event.repeat && !useGameStore.getState().isPaused) {
        if (k === ' ') {
          jumpQueued.current = true
        } else if (k === 'e') {
          useGameStore.getState().triggerActiveInteraction()
        } else if (k === '1') {
          useGameStore.getState().triggerWave()
        } else if (k === '2') {
          useGameStore.getState().triggerCelebrate()
        }
      }
      keys.current[k] = true
    }
    const up = (event: KeyboardEvent) => {
      keys.current[event.key.toLowerCase()] = false
    }
    const clearAll = () => {
      keys.current = {}
    }

    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', clearAll)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', clearAll)
    }
  }, [])

  useFrame((state, rawDelta) => {
    if (!group.current) return
    const delta = Math.min(rawDelta, 0.05)
    const store = useGameStore.getState()

    if (store.isPaused) {
      return
    }

    // Seated ride mode (Ferris wheel / Carousel)
    if (store.gameMode === 'RIDE' && store.activeRide) {
      group.current.position.copy(rideRigState.playerSeatPos)
      group.current.rotation.y = rideRigState.playerSeatYaw
      playerPosition.copy(rideRigState.playerSeatPos)
      characterMotion.playerYaw = rideRigState.playerSeatYaw
      characterMotion.isMoving = false
      characterMotion.isRunning = false
      updateCharacterAnimation(rigRefs.current, animatorState.current, {
        anim: 'sit',
        isMoving: false,
        isRunning: false,
        turnDelta: 0,
        elapsedTime: state.clock.elapsedTime,
        delta,
      })
      return
    }

    if (store.gameMode === 'FINALE') {
      group.current.position.copy(playerPosition)
      group.current.rotation.y = characterMotion.playerYaw
      updateCharacterAnimation(rigRefs.current, animatorState.current, {
        anim:
          store.finalePhase === 'celebrating'
            ? 'celebrate'
            : store.finalePhase === 'hugging'
              ? 'hug'
              : 'hold_hands',
        isMoving: false,
        isRunning: false,
        turnDelta: 0,
        holdHandSide: 'left',
        elapsedTime: state.clock.elapsedTime,
        delta,
      })
      return
    }

    if (store.gameMode === 'CINEMATIC' || store.gameMode === 'CREDITS') {
      let anim: CharacterAnimName = 'idle'
      if (cinematicBusState.playerSeatedInBus) {
        anim = cinematicBusState.playerBusPose
      } else if (store.cinematicId === 'journey_home' && store.cinematicStep === 0) {
        // Walk softly south toward the bus stop together
        if (playerPosition.z < 36.2) {
          playerPosition.z = Math.min(36.2, playerPosition.z + delta * 1.45)
          characterMotion.playerYaw = 0
          anim = 'walk'
        }
      } else if (store.cinematicId === 'opening' && store.cinematicStep === 4) {
        anim = 'idle'
      }
      group.current.position.copy(playerPosition)
      group.current.rotation.y = characterMotion.playerYaw
      updateCharacterAnimation(rigRefs.current, animatorState.current, {
        anim,
        isMoving: anim === 'walk',
        isRunning: false,
        turnDelta: 0,
        elapsedTime: state.clock.elapsedTime,
        delta,
      })
      return
    }

    if (store.activeBenchId && pairedInteractionState.activeBench) {
      const movePressed =
        keys.current['w'] ||
        keys.current['s'] ||
        keys.current['a'] ||
        keys.current['d'] ||
        keys.current['arrowup'] ||
        keys.current['arrowdown'] ||
        keys.current['arrowleft'] ||
        keys.current['arrowright'] ||
        Math.abs(store.touchMove.x) > 0.1 ||
        Math.abs(store.touchMove.y) > 0.1
      if (movePressed) {
        store.standUpFromBench()
      } else {
        const seat = pairedInteractionState.activeBench.playerSeat
        group.current.position.set(seat[0], seat[1], seat[2])
        group.current.rotation.y = pairedInteractionState.activeBench.yaw
        playerPosition.set(seat[0], seat[1], seat[2])
        characterMotion.playerYaw = pairedInteractionState.activeBench.yaw
        characterMotion.isMoving = false
        characterMotion.isRunning = false
        updateCharacterAnimation(rigRefs.current, animatorState.current, {
          anim: 'sit',
          isMoving: false,
          isRunning: false,
          turnDelta: 0,
          elapsedTime: state.clock.elapsedTime,
          delta,
        })
        return
      }
    }

    if (store.gameMode !== 'EXPLORING') {
      group.current.position.copy(playerPosition)
      group.current.rotation.y = characterMotion.playerYaw
      updateCharacterAnimation(rigRefs.current, animatorState.current, {
        anim: 'idle',
        isMoving: false,
        isRunning: false,
        turnDelta: 0,
        elapsedTime: state.clock.elapsedTime,
        delta,
      })
      return
    }

    // Sync from external teleport (e.g. exiting ride or fast-travel to garden)
    if (group.current.position.distanceToSquared(playerPosition) > 0.25) {
      group.current.position.copy(playerPosition)
    }

    // Consume touch jump trigger
    if (store.touchJumpCounter !== lastTouchJump.current) {
      lastTouchJump.current = store.touchJumpCounter
      jumpQueued.current = true
    }

    // Combine keyboard + touch input
    let ix = 0
    let iz = 0
    if (keys.current['w'] || keys.current['arrowup']) iz -= 1
    if (keys.current['s'] || keys.current['arrowdown']) iz += 1
    if (keys.current['a'] || keys.current['arrowleft']) ix -= 1
    if (keys.current['d'] || keys.current['arrowright']) ix += 1

    ix += store.touchMove.x
    iz += store.touchMove.y
    moveInput.current.set(ix, iz)
    if (moveInput.current.lengthSq() > 1) {
      moveInput.current.normalize()
    }

    const isMoving = moveInput.current.lengthSq() > 0.01
    const isRunning = isMoving && (Boolean(keys.current['shift']) || store.touchSprint)
    let turnDelta = 0

    // Camera-relative movement on XZ plane
    if (isMoving) {
      const yaw = cameraRigState.yaw
      const forwardX = -Math.sin(yaw)
      const forwardZ = -Math.cos(yaw)
      const rightX = Math.cos(yaw)
      const rightZ = -Math.sin(yaw)

      worldDir.current.set(
        rightX * moveInput.current.x + forwardX * -moveInput.current.y,
        0,
        rightZ * moveInput.current.x + forwardZ * -moveInput.current.y,
      )

      if (worldDir.current.lengthSq() > 0.0001) {
        worldDir.current.normalize()
        const moveSpeed = isRunning ? 8.8 : 5.2
        playerVelocity.copy(worldDir.current).multiplyScalar(moveSpeed)
        group.current.position.addScaledVector(playerVelocity, delta)

        const targetYaw = Math.atan2(worldDir.current.x, worldDir.current.z)
        turnDelta = shortestAngleDiff(characterMotion.playerYaw, targetYaw)
        characterMotion.playerYaw = lerpAngle(
          characterMotion.playerYaw,
          targetYaw,
          1 - Math.exp(-12 * delta),
        )
      }
    } else {
      playerVelocity.set(0, 0, 0)
    }

    // Jump & gravity
    if (jumpQueued.current && characterMotion.isGrounded) {
      characterMotion.verticalVelocity = 5.4
      characterMotion.isGrounded = false
    }
    jumpQueued.current = false

    if (!characterMotion.isGrounded) {
      characterMotion.verticalVelocity -= 16.5 * delta
      group.current.position.y += characterMotion.verticalVelocity * delta
      if (group.current.position.y <= 0) {
        group.current.position.y = 0
        characterMotion.verticalVelocity = 0
        characterMotion.isGrounded = true
      }
    }

    // Soft character-to-character separation so Sonakshi doesn't walk inside Tanmay
    if (!store.holdingHands) {
      sepVec.current.subVectors(group.current.position, companionPosition)
      sepVec.current.y = 0
      const distToCompanion = sepVec.current.length()
      const minCharDist = 0.72
      if (distToCompanion < minCharDist && distToCompanion > 0.001) {
        sepVec.current.normalize()
        group.current.position.addScaledVector(
          sepVec.current,
          (minCharDist - distToCompanion) * 0.5,
        )
      }
    }

    // Slide smoothly along world obstacles (and Moon Gate veil when locked)
    resolveWorldCollision(group.current.position, 0.45, !store.secretGardenUnlocked)

    // Sync shared spatial state
    group.current.rotation.y = characterMotion.playerYaw
    playerPosition.copy(group.current.position)
    characterMotion.isMoving = isMoving
    characterMotion.isRunning = isRunning

    // Update discrete movement mode in store
    const nextMode = !characterMotion.isGrounded
      ? 'jump'
      : isRunning
        ? 'run'
        : isMoving
          ? 'walk'
          : 'idle'
    store.setMovementMode(nextMode)

    // Detect zone transitions
    const detectedZone = detectZoneAtPosition(
      playerPosition.x,
      playerPosition.z,
      store.currentZone,
    )
    if (detectedZone !== store.currentZone) {
      store.setZone(detectedZone)
    }

    // Emote timer decay
    if (emoteChannel.playerEmote !== 'none') {
      emoteChannel.playerEmoteRemaining -= delta
      if (emoteChannel.playerEmoteRemaining <= 0) {
        emoteChannel.playerEmote = 'none'
        emoteChannel.playerEmoteRemaining = 0
      }
    }

    // Resolve active animation state cleanly
    let anim: CharacterAnimName = 'idle'
    if (!characterMotion.isGrounded) {
      anim = 'jump'
    } else if (emoteChannel.playerEmote === 'accept_rose') {
      anim = 'accept_rose'
    } else if (emoteChannel.playerEmote === 'celebrate') {
      anim = 'celebrate'
    } else if (emoteChannel.playerEmote === 'wave') {
      anim = 'wave'
    } else if (store.holdingHands) {
      anim = 'hold_hands'
    } else if (isRunning) {
      anim = 'run'
    } else if (isMoving) {
      anim = 'walk'
    } else if (Math.abs(turnDelta) > 0.2) {
      anim = 'turn'
    }

    updateCharacterAnimation(rigRefs.current, animatorState.current, {
      anim,
      isMoving,
      isRunning,
      turnDelta,
      holdHandSide: 'left',
      elapsedTime: state.clock.elapsedTime,
      delta,
    })
  })

  return (
    <group ref={group}>
      <SonakshiModel setRef={setRigRef} />
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.55, 32]} />
        <meshBasicMaterial color="#e8a9e8" transparent opacity={0.14} />
      </mesh>
    </group>
  )
}
