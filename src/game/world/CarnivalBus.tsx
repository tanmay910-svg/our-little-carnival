import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useGameStore } from '../../store/gameStore'
import { playSfx } from '../../systems/audio/sfx'
import {
  characterMotion,
  cinematicBusState,
  companionPosition,
  playerPosition,
} from '../player/playerState'

export function CarnivalBus() {
  const busRef = useRef<THREE.Group>(null)
  const doorLeftRef = useRef<THREE.Mesh>(null)
  const doorRightRef = useRef<THREE.Mesh>(null)
  const wheelRefs = useRef<Array<THREE.Mesh | null>>([])
  const passingLampRef = useRef<THREE.Group>(null)
  const doorLatch = useRef(false)
  const brakeLatch = useRef(false)

  const streetLamps = useMemo(
    () => Array.from({ length: 10 }, (_, i) => -36 + i * 9),
    [],
  )

  useFrame(({ clock }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05)
    const { gameMode, cinematicId, cinematicStep } = useGameStore.getState()

    if (gameMode !== 'CINEMATIC' || !cinematicId) {
      if (busRef.current) {
        busRef.current.position.set(42, 0, 40.5)
        busRef.current.visible = false
      }
      if (passingLampRef.current) passingLampRef.current.visible = false
      doorLatch.current = false
      brakeLatch.current = false
      return
    }

    cinematicBusState.sceneElapsed += delta
    const t = clock.elapsedTime

    // Determine bus motion & seat states from current cinematic + step
    let showBus = true
    let movingSpeed = 0
    let targetDoors = false
    let seated = false
    let busPose: 'sit' | 'sit_lean_shoulder' = 'sit'

    if (cinematicId === 'opening') {
      if (cinematicStep === 0) {
        // Scene A: Approach from East toward entrance
        cinematicBusState.busX = THREE.MathUtils.lerp(cinematicBusState.busX, 22, delta * 0.65)
        movingSpeed = 6.5
      } else if (cinematicStep >= 1 && cinematicStep <= 3) {
        // Scene B: Steady cozy cruise past streetlights
        cinematicBusState.busX = THREE.MathUtils.lerp(cinematicBusState.busX, 9, delta * 0.4)
        movingSpeed = 8.0
        seated = true
      } else {
        // Scene C: Slow down cleanly to bus stop [0, 0, 40.5] and open doors
        const distLeft = Math.abs(cinematicBusState.busX - 0)
        cinematicBusState.busX = THREE.MathUtils.lerp(cinematicBusState.busX, 0, 1 - Math.exp(-2.8 * delta))
        movingSpeed = distLeft > 0.35 ? 2.5 : 0
        if (distLeft < 0.8 && !brakeLatch.current) {
          brakeLatch.current = true
          playSfx('busBrake')
        }
        targetDoors = distLeft < 0.75
        if (targetDoors && !doorLatch.current) {
          doorLatch.current = true
          playSfx('busDoor')
        }
        seated = false
      }
    } else if (cinematicId === 'journey_home') {
      if (cinematicStep === 0) {
        // Scene A: Leaving garden/entrance before bus arrives
        showBus = false
        cinematicBusState.busX = 28
        seated = false
      } else if (cinematicStep === 1) {
        // Scene B: Bus pulls in from East to [0, 0, 40.5] & opens doors
        const distLeft = Math.abs(cinematicBusState.busX - 0)
        cinematicBusState.busX = THREE.MathUtils.lerp(cinematicBusState.busX, 0, 1 - Math.exp(-2.4 * delta))
        movingSpeed = distLeft > 0.35 ? 3.2 : 0
        if (distLeft < 0.9 && !brakeLatch.current) {
          brakeLatch.current = true
          playSfx('busBrake')
        }
        targetDoors = distLeft < 0.65
        if (targetDoors && !doorLatch.current) {
          doorLatch.current = true
          playSfx('busDoor')
        }
        seated = false
      } else {
        // Scene C, D, E: Driving home peacefully toward West
        cinematicBusState.busX = THREE.MathUtils.lerp(cinematicBusState.busX, -36, delta * 0.16)
        movingSpeed = 7.2
        seated = true
        busPose = cinematicStep >= 3 ? 'sit_lean_shoulder' : 'sit'
      }
    }

    cinematicBusState.visible = showBus
    cinematicBusState.doorsOpen = targetDoors
    cinematicBusState.playerSeatedInBus = seated
    cinematicBusState.companionSeatedInBus = seated
    cinematicBusState.playerBusPose = busPose
    cinematicBusState.companionBusPose = busPose === 'sit_lean_shoulder' ? 'sit_comfort' : 'sit'

    // Update seated character transforms inside the bus (bus facing -X: yaw = -Math.PI/2)
    if (seated) {
      const bx = cinematicBusState.busX
      const bz = cinematicBusState.busZ
      // Side-by-side double seat facing -X; Sonakshi sits slightly north (-Z), Tanmay sits on her left (+Z)
      playerPosition.set(bx + 0.62, 0.48, bz - 0.31)
      companionPosition.set(bx + 0.62, 0.48, bz + 0.31)
      characterMotion.playerYaw = -Math.PI / 2
      characterMotion.companionYaw = -Math.PI / 2
    }

    if (busRef.current) {
      busRef.current.visible = showBus
      const bounceY = movingSpeed > 0.1 ? Math.sin(t * 9.5) * 0.008 : 0
      busRef.current.position.set(cinematicBusState.busX, bounceY, cinematicBusState.busZ)
    }

    // Animate bus passenger doors sliding cleanly open/shut
    const targetDoorShift = targetDoors ? 0.72 : 0
    if (doorLeftRef.current && doorRightRef.current) {
      doorLeftRef.current.position.x = THREE.MathUtils.lerp(
        doorLeftRef.current.position.x,
        -2.25 - targetDoorShift,
        1 - Math.exp(-7 * delta),
      )
      doorRightRef.current.position.x = THREE.MathUtils.lerp(
        doorRightRef.current.position.x,
        -1.55 + targetDoorShift,
        1 - Math.exp(-7 * delta),
      )
    }

    // Rotate wheels proportionally to bus movement speed
    if (movingSpeed > 0.05) {
      for (const w of wheelRefs.current) {
        if (w) w.rotation.z += delta * movingSpeed * 1.4
      }
    }

    // Loop roadside lamps past window during moving scenes for crisp motion cue
    if (passingLampRef.current) {
      passingLampRef.current.visible = showBus && movingSpeed > 3.5
      if (passingLampRef.current.visible) {
        passingLampRef.current.position.x =
          cinematicBusState.busX + (((t * movingSpeed) % 9) - 4.5)
      }
    }
  })

  return (
    <group>
      {/* Permanent Roadside Night Bus Stop Shelter outside Grand Entrance */}
      <group position={[5.8, 0, 38.0]}>
        <mesh position={[0, 1.25, 0]} castShadow>
          <boxGeometry args={[3.4, 0.14, 1.3]} />
          <meshStandardMaterial color="#593a6e" roughness={0.6} />
        </mesh>
        {[-1.4, 1.4].map((x) => (
          <mesh key={x} position={[x, 1.2, 0.45]} castShadow>
            <cylinderGeometry args={[0.06, 0.07, 2.4, 8]} />
            <meshStandardMaterial color="#ffd59b" metalness={0.45} />
          </mesh>
        ))}
        <mesh position={[0, 2.45, 0.05]} castShadow>
          <boxGeometry args={[3.6, 0.14, 1.5]} />
          <meshStandardMaterial color="#875a94" roughness={0.5} />
        </mesh>
        <mesh position={[-1.95, 1.6, 0]}>
          <cylinderGeometry args={[0.05, 0.06, 3.2, 8]} />
          <meshStandardMaterial color="#3d2750" metalness={0.5} />
        </mesh>
        <mesh position={[-1.95, 3.2, 0]}>
          <sphereGeometry args={[0.24, 12, 12]} />
          <meshStandardMaterial color="#ffe2a8" emissive="#ffbc63" emissiveIntensity={1.8} />
        </mesh>
      </group>

      {/* Passing roadside streetlights synchronized during driving shots */}
      <group ref={passingLampRef} position={[0, 0, 44.2]} visible={false}>
        {streetLamps.map((lx, idx) => (
          <group key={idx} position={[lx, 0, 0]}>
            <mesh position={[0, 2.0, 0]}>
              <cylinderGeometry args={[0.06, 0.08, 4.0, 6]} />
              <meshStandardMaterial color="#3b264e" />
            </mesh>
            <mesh position={[0, 4.1, 0]}>
              <sphereGeometry args={[0.25, 8, 8]} />
              <meshStandardMaterial color="#ffe5aa" emissive="#ffbd66" emissiveIntensity={2.2} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Real 3D Stylized Pastel Night Bus (nose points -X) */}
      <group ref={busRef} position={[44, 0, 40.5]} visible={false}>
        {/* Chassis Floor */}
        <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
          <boxGeometry args={[8.6, 0.24, 2.45]} />
          <meshStandardMaterial color="#3b264f" roughness={0.75} />
        </mesh>

        {/* Lower Side Panels (North side has doorway opening) */}
        <mesh position={[1.4, 0.95, -1.16]} castShadow>
          <boxGeometry args={[5.5, 0.92, 0.14]} />
          <meshStandardMaterial color="#8c5da8" roughness={0.55} />
        </mesh>
        <mesh position={[-3.4, 0.95, -1.16]} castShadow>
          <boxGeometry args={[1.6, 0.92, 0.14]} />
          <meshStandardMaterial color="#8c5da8" roughness={0.55} />
        </mesh>
        {/* South solid lower wall */}
        <mesh position={[0, 0.95, 1.16]} castShadow>
          <boxGeometry args={[8.5, 0.92, 0.14]} />
          <meshStandardMaterial color="#8c5da8" roughness={0.55} />
        </mesh>
        {/* Golden trim belt */}
        <mesh position={[0, 1.25, 1.22]}>
          <boxGeometry args={[8.55, 0.1, 0.06]} />
          <meshStandardMaterial color="#ffd59b" metalness={0.4} />
        </mesh>

        {/* Sliding Glass Passenger Doors (North/carnival facing side) */}
        <mesh ref={doorLeftRef} position={[-2.25, 1.48, -1.14]}>
          <boxGeometry args={[0.68, 1.9, 0.08]} />
          <meshStandardMaterial color="#b4dcff" transparent opacity={0.45} roughness={0.15} />
        </mesh>
        <mesh ref={doorRightRef} position={[-1.55, 1.48, -1.14]}>
          <boxGeometry args={[0.68, 1.9, 0.08]} />
          <meshStandardMaterial color="#b4dcff" transparent opacity={0.45} roughness={0.15} />
        </mesh>

        {/* Window Pillars & Transparent Panoramic Side Windows */}
        {[-4.1, -1.0, 1.6, 4.1].map((wx) => (
          <group key={wx}>
            <mesh position={[wx, 2.0, -1.16]}>
              <boxGeometry args={[0.24, 1.25, 0.14]} />
              <meshStandardMaterial color="#583a70" roughness={0.65} />
            </mesh>
            <mesh position={[wx, 2.0, 1.16]}>
              <boxGeometry args={[0.24, 1.25, 0.14]} />
              <meshStandardMaterial color="#583a70" roughness={0.65} />
            </mesh>
          </group>
        ))}
        <mesh position={[0, 2.0, 1.14]}>
          <boxGeometry args={[8.2, 1.12, 0.05]} />
          <meshStandardMaterial color="#a6d4ff" transparent opacity={0.22} roughness={0.1} />
        </mesh>
        <mesh position={[1.4, 2.0, -1.14]}>
          <boxGeometry args={[5.2, 1.12, 0.05]} />
          <meshStandardMaterial color="#a6d4ff" transparent opacity={0.22} roughness={0.1} />
        </mesh>

        {/* Front & Rear End Caps */}
        <mesh position={[-4.22, 1.55, 0]} castShadow>
          <boxGeometry args={[0.18, 2.1, 2.4]} />
          <meshStandardMaterial color="#70488a" roughness={0.6} />
        </mesh>
        <mesh position={[4.22, 1.55, 0]} castShadow>
          <boxGeometry args={[0.18, 2.1, 2.4]} />
          <meshStandardMaterial color="#70488a" roughness={0.6} />
        </mesh>

        {/* Pastel Cream Bus Roof */}
        <mesh position={[0, 2.7, 0]} castShadow>
          <boxGeometry args={[8.65, 0.24, 2.48]} />
          <meshStandardMaterial color="#f6e5eb" roughness={0.5} />
        </mesh>

        {/* Interior Rows of Double Pastel Seats + Character Row */}
        {[-1.85, 0.72, 2.35].map((sx, idx) => (
          <group key={idx} position={[sx, 0.56, 0.02]}>
            {/* Seat cushion */}
            <mesh position={[0, 0.14, 0]}>
              <boxGeometry args={[0.52, 0.16, 1.32]} />
              <meshStandardMaterial color="#d48ec6" roughness={0.78} />
            </mesh>
            {/* Seat backrest */}
            <mesh position={[0.24, 0.5, 0]}>
              <boxGeometry args={[0.12, 0.68, 1.32]} />
              <meshStandardMaterial color="#b46da6" roughness={0.78} />
            </mesh>
          </group>
        ))}

        {/* Front Headlights & Rear Taillights */}
        {[-0.85, 0.85].map((lz) => (
          <group key={lz}>
            <mesh position={[-4.34, 0.82, lz]}>
              <sphereGeometry args={[0.16, 10, 10]} />
              <meshStandardMaterial color="#fff3c4" emissive="#ffd27d" emissiveIntensity={2.5} />
            </mesh>
            <mesh position={[4.34, 0.88, lz]}>
              <sphereGeometry args={[0.14, 10, 10]} />
              <meshStandardMaterial color="#ff5e78" emissive="#e82a4e" emissiveIntensity={2.0} />
            </mesh>
          </group>
        ))}

        {/* 4 Rolling Wheels */}
        {[
          [-2.6, 1.18],
          [2.5, 1.18],
          [-2.6, -1.18],
          [2.5, -1.18],
        ].map(([wx, wz], idx) => (
          <mesh
            key={idx}
            ref={(el) => {
              wheelRefs.current[idx] = el
            }}
            position={[wx, 0.36, wz]}
            rotation={[Math.PI / 2, 0, 0]}
            castShadow
          >
            <cylinderGeometry args={[0.38, 0.38, 0.24, 16]} />
            <meshStandardMaterial color="#1f172b" roughness={0.8} />
          </mesh>
        ))}

        {/* Warm Interior Ceiling Dome Light & Headlight Pool */}
        <pointLight position={[0.4, 2.35, 0]} color="#ffdba1" intensity={6.5} distance={7.5} />
        <pointLight position={[-6.8, 1.2, 0]} color="#ffe5a3" intensity={9} distance={14} />
      </group>
    </group>
  )
}
