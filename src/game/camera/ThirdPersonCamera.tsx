import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { CINEMATIC_STEPS } from '../../data/cinematics'
import { useGameStore } from '../../store/gameStore'
import { carnivalAudio } from '../../systems/audio/carnivalAudio'
import {
  cameraRigState,
  characterMotion,
  cinematicBusState,
  companionPosition,
  playerPosition,
  rideRigState,
} from '../player/playerState'

const _lookTarget = new THREE.Vector3()
const _desiredCamPos = new THREE.Vector3()
const _currentCamPos = new THREE.Vector3()
const _busLocalOffset = new THREE.Vector3()

/**
 * Smooth orbital third-person follow camera.
 * Supports mouse drag orbit, wheel zoom, sensitivity scaling, and ground clamping.
 */
export function ThirdPersonCamera() {
  const { camera, gl } = useThree()
  const isDragging = useRef(false)
  const lastPointer = useRef({ x: 0, y: 0 })
  const initialized = useRef(false)
  const wasRelativeBus = useRef(false)

  useEffect(() => {
    const dom = gl.domElement

    const onPointerDown = (e: PointerEvent) => {
      carnivalAudio.unlockAndStart()
      // Allow left-click or right-click drag anywhere on the 3D canvas
      if (e.button === 0 || e.button === 2) {
        isDragging.current = true
        lastPointer.current = { x: e.clientX, y: e.clientY }
      }
    }

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging.current) return
      const { isPaused, cameraSensitivity } = useGameStore.getState()
      if (isPaused) return

      const dx = e.clientX - lastPointer.current.x
      const dy = e.clientY - lastPointer.current.y
      lastPointer.current = { x: e.clientX, y: e.clientY }

      const sens = 0.0055 * cameraSensitivity
      cameraRigState.yaw -= dx * sens
      cameraRigState.pitch = THREE.MathUtils.clamp(
        cameraRigState.pitch + dy * sens * 0.85,
        0.04,
        1.05,
      )
    }

    const onPointerUp = () => {
      isDragging.current = false
    }

    const onWheel = (e: WheelEvent) => {
      if (useGameStore.getState().isPaused) return
      e.preventDefault()
      cameraRigState.distance = THREE.MathUtils.clamp(
        cameraRigState.distance + e.deltaY * 0.006,
        4.2,
        16.5,
      )
    }

    const onContextMenu = (e: MouseEvent) => {
      e.preventDefault()
    }

    dom.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('pointercancel', onPointerUp)
    dom.addEventListener('wheel', onWheel, { passive: false })
    dom.addEventListener('contextmenu', onContextMenu)

    return () => {
      dom.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('pointercancel', onPointerUp)
      dom.removeEventListener('wheel', onWheel)
      dom.removeEventListener('contextmenu', onContextMenu)
    }
  }, [gl])

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05)

    if (cameraRigState.resetRequested) {
      const targetYaw = characterMotion.playerYaw - Math.PI
      let diff = ((targetYaw - cameraRigState.yaw + Math.PI) % (Math.PI * 2)) - Math.PI
      if (diff < -Math.PI) diff += Math.PI * 2
      cameraRigState.yaw += diff * (1 - Math.exp(-8 * delta))
      cameraRigState.pitch = THREE.MathUtils.lerp(cameraRigState.pitch, 0.25, 1 - Math.exp(-8 * delta))
      cameraRigState.distance = THREE.MathUtils.lerp(cameraRigState.distance, 9.8, 1 - Math.exp(-8 * delta))
      if (Math.abs(diff) < 0.015) {
        cameraRigState.resetRequested = false
      }
    }

    const horizDist = Math.cos(cameraRigState.pitch) * cameraRigState.distance
    const vertOffset = Math.sin(cameraRigState.pitch) * cameraRigState.distance

    const {
      companionState,
      holdingHands,
      gameMode,
      activeRide,
      finalePhase,
      cinematicId,
      cinematicStep,
    } = useGameStore.getState()

    let overrideSmooth: number | null = null
    let lockToBus = false

    if (gameMode === 'CINEMATIC' && cinematicId) {
      const steps = CINEMATIC_STEPS[cinematicId]
      const shot = steps[cinematicStep] ?? steps[0]
      if (shot.relativeToBus) {
        if (!wasRelativeBus.current) {
          _busLocalOffset.set(...shot.camPos)
          wasRelativeBus.current = true
        } else {
          _desiredCamPos.set(...shot.camPos)
          _busLocalOffset.lerp(_desiredCamPos, 1 - Math.exp(-6.5 * delta))
        }
        _desiredCamPos.set(
          cinematicBusState.busX + _busLocalOffset.x,
          _busLocalOffset.y,
          cinematicBusState.busZ + _busLocalOffset.z,
        )
        _lookTarget.set(
          cinematicBusState.busX + shot.lookAt[0],
          shot.lookAt[1],
          cinematicBusState.busZ + shot.lookAt[2],
        )
        lockToBus = true
      } else {
        wasRelativeBus.current = false
        _desiredCamPos.set(...shot.camPos)
        _lookTarget.set(...shot.lookAt)
        overrideSmooth = 4.2
      }
    } else if (gameMode === 'CREDITS') {
      wasRelativeBus.current = false
      _desiredCamPos.set(-14, 11.5, 48)
      _lookTarget.set(2, 6.5, -18)
      overrideSmooth = 1.6
    } else if (gameMode === 'RIDE' && activeRide) {
      wasRelativeBus.current = false
      _lookTarget.copy(rideRigState.cameraFocus)
      _desiredCamPos.set(
        _lookTarget.x + Math.sin(cameraRigState.yaw) * horizDist,
        Math.max(1.2, _lookTarget.y + vertOffset),
        _lookTarget.z + Math.cos(cameraRigState.yaw) * horizDist,
      )
    } else if (gameMode === 'FINALE') {
      wasRelativeBus.current = false
      if (finalePhase === 'hugging') {
        _lookTarget.set(
          (playerPosition.x + companionPosition.x) * 0.5,
          1.25,
          (playerPosition.z + companionPosition.z) * 0.5,
        )
      } else {
        _lookTarget.set(48.3, 1.55, -35.2)
      }
      _desiredCamPos.set(
        _lookTarget.x + Math.sin(cameraRigState.yaw) * horizDist,
        Math.max(1.2, _lookTarget.y + vertOffset),
        _lookTarget.z + Math.cos(cameraRigState.yaw) * horizDist,
      )
    } else {
      wasRelativeBus.current = false
      const distToCompanion = playerPosition.distanceTo(companionPosition)
      const shouldFramePair =
        distToCompanion < 3.2 &&
        (holdingHands ||
          companionState === 'DIALOGUE' ||
          companionState === 'INTERACT' ||
          companionState === 'PRESENT_ROSE' ||
          companionState === 'SIT_TOGETHER' ||
          companionState === 'CELEBRATION')
      const pairBias = shouldFramePair ? 0.2 : 0.0

      _lookTarget.set(
        THREE.MathUtils.lerp(playerPosition.x, companionPosition.x, pairBias),
        playerPosition.y + 1.55,
        THREE.MathUtils.lerp(playerPosition.z, companionPosition.z, pairBias),
      )

      _desiredCamPos.set(
        _lookTarget.x + Math.sin(cameraRigState.yaw) * horizDist,
        Math.max(1.05, playerPosition.y + 1.15 + vertOffset),
        _lookTarget.z + Math.cos(cameraRigState.yaw) * horizDist,
      )
    }

    // Keep camera inside expanded sky dome / outer carnival grounds
    _desiredCamPos.x = THREE.MathUtils.clamp(_desiredCamPos.x, -70, 74)
    _desiredCamPos.z = THREE.MathUtils.clamp(_desiredCamPos.z, -64, 60)

    if (!initialized.current || lockToBus) {
      _currentCamPos.copy(_desiredCamPos)
      camera.position.copy(_currentCamPos)
      camera.lookAt(_lookTarget)
      initialized.current = true
      return
    }

    const smoothFactor = 1 - Math.exp(-(overrideSmooth ?? 9.5) * delta)
    _currentCamPos.lerp(_desiredCamPos, smoothFactor)
    camera.position.copy(_currentCamPos)
    camera.lookAt(_lookTarget)
  })

  return null
}
