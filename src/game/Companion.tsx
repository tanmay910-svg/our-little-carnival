import { useCallback, useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useGameStore } from '../store/gameStore'
import {
  type CharacterRigRefs,
  createAnimatorState,
  updateCharacterAnimation,
} from '../systems/animation/characterAnimator'
import {
  createCompanionAIContext,
  stepCompanionAI,
} from './companion/companionAI'
import { TanmayModel } from './companion/TanmayModel'
import {
  characterMotion,
  cinematicBusState,
  companionPosition,
  emoteChannel,
  pairedInteractionState,
  playerPosition,
  rideRigState,
} from './player/playerState'

function lerpAngle(from: number, to: number, t: number): number {
  let diff = ((to - from + Math.PI) % (Math.PI * 2)) - Math.PI
  if (diff < -Math.PI) diff += Math.PI * 2
  return from + diff * t
}

export function Companion({
  holdingHands,
  onNear,
}: {
  holdingHands: boolean
  onNear?: () => void
}) {
  const group = useRef<THREE.Group>(null)
  const handGlowRef = useRef<THREE.Mesh>(null)
  const rosePropRef = useRef<THREE.Group>(null)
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
    eyelids: null,
  })
  const animatorState = useRef(createAnimatorState())
  const aiContext = useRef(createCompanionAIContext())
  const lastActionSeq = useRef(0)
  const lastMessage = useRef(0)

  const setRigRef = useCallback(
    <K extends keyof CharacterRigRefs>(key: K) =>
      (el: CharacterRigRefs[K]) => {
        rigRefs.current[key] = el
      },
    [],
  )

  useEffect(() => {
    if (group.current) {
      group.current.position.copy(companionPosition)
      group.current.rotation.y = characterMotion.companionYaw
    }
  }, [])

  useFrame((state, rawDelta) => {
    if (!group.current) return
    const delta = Math.min(rawDelta, 0.05)
    const store = useGameStore.getState()
    if (store.isPaused) return

    if (pairedInteractionState.roseGiftTimer > 0) {
      pairedInteractionState.roseGiftTimer = Math.max(0, pairedInteractionState.roseGiftTimer - delta)
    }
    if (rosePropRef.current) {
      const showRose = pairedInteractionState.roseGiftTimer > 0 && store.gameMode === 'EXPLORING'
      rosePropRef.current.visible = showRose
      if (showRose) {
        rosePropRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 3.2) * 0.08
      }
    }

    if (store.gameMode === 'RIDE' && store.activeRide) {
      group.current.position.copy(rideRigState.companionSeatPos)
      group.current.rotation.y = rideRigState.companionSeatYaw
      companionPosition.copy(rideRigState.companionSeatPos)
      characterMotion.companionYaw = rideRigState.companionSeatYaw
      if (handGlowRef.current) handGlowRef.current.visible = false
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
      group.current.position.copy(companionPosition)
      group.current.rotation.y = characterMotion.companionYaw
      if (handGlowRef.current) {
        handGlowRef.current.visible = store.finalePhase !== 'hugging'
        const pulse = 0.9 + Math.sin(state.clock.elapsedTime * 4.2) * 0.22
        handGlowRef.current.scale.setScalar(pulse)
      }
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
        holdHandSide: 'right',
        elapsedTime: state.clock.elapsedTime,
        delta,
      })
      return
    }

    if (store.gameMode === 'CINEMATIC' || store.gameMode === 'CREDITS') {
      let anim: 'idle' | 'walk' | 'wave' | 'sit' | 'sit_comfort' = 'idle'
      if (cinematicBusState.companionSeatedInBus) {
        anim = cinematicBusState.companionBusPose
      } else if (store.cinematicId === 'journey_home' && store.cinematicStep === 0) {
        if (companionPosition.z < 36.4) {
          companionPosition.z = Math.min(36.4, companionPosition.z + delta * 1.45)
          characterMotion.companionYaw = 0
          anim = 'walk'
        }
      } else if (store.cinematicId === 'opening' && store.cinematicStep === 4) {
        anim = 'wave'
      }
      if (handGlowRef.current) handGlowRef.current.visible = false
      if (rosePropRef.current) rosePropRef.current.visible = false
      group.current.position.copy(companionPosition)
      group.current.rotation.y = characterMotion.companionYaw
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
      const seat = pairedInteractionState.activeBench.companionSeat
      group.current.position.set(seat[0], seat[1], seat[2])
      group.current.rotation.y = pairedInteractionState.activeBench.yaw
      companionPosition.set(seat[0], seat[1], seat[2])
      characterMotion.companionYaw = pairedInteractionState.activeBench.yaw
      if (handGlowRef.current) handGlowRef.current.visible = false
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

    if (group.current.position.distanceToSquared(companionPosition) > 0.25) {
      group.current.position.copy(companionPosition)
    }

    let requestedAction: 'none' | 'wave' | 'talk' | 'celebrate' | 'present_rose' = 'none'
    if (emoteChannel.companionActionSeq !== lastActionSeq.current) {
      lastActionSeq.current = emoteChannel.companionActionSeq
      requestedAction = emoteChannel.companionAction
    }

    const stepResult = stepCompanionAI(aiContext.current, {
      companionPos: group.current.position,
      companionYaw: characterMotion.companionYaw,
      playerPos: playerPosition,
      playerYaw: characterMotion.playerYaw,
      playerMoving: characterMotion.isMoving,
      playerRunning: characterMotion.isRunning,
      holdingHands,
      secretGardenLocked: !store.secretGardenUnlocked,
      requestedAction,
      delta,
    })

    // Smooth yaw turn
    const turnSpeed = stepResult.isMoving ? 10.5 : 6.5
    characterMotion.companionYaw = lerpAngle(
      characterMotion.companionYaw,
      stepResult.targetYaw,
      1 - Math.exp(-turnSpeed * delta),
    )

    group.current.rotation.y = characterMotion.companionYaw
    companionPosition.copy(group.current.position)

    store.setCompanionState(stepResult.nextState)

    const distToPlayer = group.current.position.distanceTo(playerPosition)
    if (
      distToPlayer < 2.2 &&
      !stepResult.isMoving &&
      stepResult.nextState === 'IDLE' &&
      state.clock.elapsedTime - lastMessage.current > 24
    ) {
      lastMessage.current = state.clock.elapsedTime
      if (onNear) onNear()
    }

    updateCharacterAnimation(rigRefs.current, animatorState.current, {
      anim: stepResult.anim,
      isMoving: stepResult.isMoving,
      isRunning: stepResult.isRunning,
      turnDelta: stepResult.turnDelta,
      holdHandSide: 'right',
      elapsedTime: state.clock.elapsedTime,
      delta,
    })

    if (handGlowRef.current) {
      const showClasp = holdingHands && distToPlayer < 1.15
      handGlowRef.current.visible = showClasp
      if (showClasp) {
        const pulse = 0.85 + Math.sin(state.clock.elapsedTime * 4.0) * 0.2
        handGlowRef.current.scale.setScalar(pulse)
      }
    }
  })

  return (
    <group ref={group}>
      <TanmayModel setRef={setRigRef} />

      {/* Presented Rose 3D prop held forward toward Sonakshi during present_rose */}
      <group ref={rosePropRef} position={[-0.22, 1.05, 0.56]} rotation={[0.55, 0, 0]} visible={false}>
        <mesh position={[0, 0, 0]}>
          <cylinderGeometry args={[0.015, 0.015, 0.42, 6]} />
          <meshStandardMaterial color="#3c7a52" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.23, 0]}>
          <dodecahedronGeometry args={[0.095, 1]} />
          <meshStandardMaterial
            color="#ff5e8e"
            emissive="#ff477e"
            emissiveIntensity={1.2}
            roughness={0.35}
          />
        </mesh>
      </group>

      {/* Hand-holding clasp accent on Tanmay's right/inner side */}
      <mesh ref={handGlowRef} position={[-0.36, 0.86, 0.14]} visible={false}>
        <sphereGeometry args={[0.065, 10, 10]} />
        <meshBasicMaterial color="#ffd5a6" transparent opacity={0.72} />
      </mesh>
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.55, 32]} />
        <meshBasicMaterial color="#b89cff" transparent opacity={0.13} />
      </mesh>
    </group>
  )
}
