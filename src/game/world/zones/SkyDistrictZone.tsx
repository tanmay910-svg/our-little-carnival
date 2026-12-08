import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useGameStore } from '../../../store/gameStore'
import { rideRigState } from '../../player/playerState'
import { MarqueeSign, ParkBench } from '../utils/CarnivalProps'
import { OrnamentalLamp, StringLights } from '../lighting/CarnivalLighting'
import { FlowerBed } from '../vegetation/CarnivalVegetation'

const WHEEL_RADIUS = 8.4
const HUB_HEIGHT = 11.4
const HUB_Z = -37
const GONDOLA_COUNT = 12

export function SkyDistrictZone() {
  const wheelRef = useRef<THREE.Group>(null)
  const gondolaRefs = useRef<Array<THREE.Group | null>>([])
  const boardedIndex = useRef<number | null>(null)

  const gondolas = useMemo(
    () =>
      Array.from({ length: GONDOLA_COUNT }, (_, i) => {
        const angle = (i / GONDOLA_COUNT) * Math.PI * 2
        return {
          angle,
          x: Math.cos(angle) * WHEEL_RADIUS,
          y: Math.sin(angle) * WHEEL_RADIUS,
          color: i % 3 === 0 ? '#f4a6d7' : i % 3 === 1 ? '#ffd59b' : '#c69cf5',
        }
      }),
    [],
  )

  const spokes = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => (i / 12) * Math.PI * 2),
    [],
  )

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05)
    if (!wheelRef.current) return
    wheelRef.current.rotation.z += delta * 0.16
    const currentAngle = wheelRef.current.rotation.z

    // Counter-rotate gondolas so passenger cabins always hang upright
    for (let i = 0; i < GONDOLA_COUNT; i++) {
      const g = gondolaRefs.current[i]
      if (g) {
        g.rotation.z = -currentAngle
      }
    }

    // Sync seated positions when riding the Sky Wheel
    const { activeRide } = useGameStore.getState()
    if (activeRide === 'ferris-wheel') {
      if (boardedIndex.current === null) {
        // Pick the gondola currently closest to the bottom boarding platform
        let lowestY = Infinity
        let lowestIdx = 0
        for (let i = 0; i < GONDOLA_COUNT; i++) {
          const wy = HUB_HEIGHT + Math.sin(gondolas[i].angle + currentAngle) * WHEEL_RADIUS
          if (wy < lowestY) {
            lowestY = wy
            lowestIdx = i
          }
        }
        boardedIndex.current = lowestIdx
      }

      const gData = gondolas[boardedIndex.current]
      const worldAngle = gData.angle + currentAngle
      const gx = Math.cos(worldAngle) * WHEEL_RADIUS
      const gy = HUB_HEIGHT + Math.sin(worldAngle) * WHEEL_RADIUS
      const seatBaseY = gy - 1.02

      rideRigState.playerSeatPos.set(gx + 0.24, seatBaseY, HUB_Z)
      rideRigState.playerSeatYaw = 0
      rideRigState.companionSeatPos.set(gx - 0.26, seatBaseY, HUB_Z)
      rideRigState.companionSeatYaw = 0
      rideRigState.cameraFocus.set(gx, gy - 0.55, HUB_Z)
    } else {
      boardedIndex.current = null
    }
  })

  return (
    <group position={[0, 0, HUB_Z]}>
      {/* Raised boarding deck */}
      <mesh position={[0, 0.25, 2.2]} receiveShadow castShadow>
        <boxGeometry args={[10.2, 0.5, 6.2]} />
        <meshStandardMaterial color="#4e3565" roughness={0.78} />
      </mesh>
      {/* Front boarding steps */}
      <mesh position={[0, 0.12, 5.65]} receiveShadow>
        <boxGeometry args={[4.4, 0.24, 0.9]} />
        <meshStandardMaterial color="#674882" roughness={0.75} />
      </mesh>

      {/* Deck railings */}
      {[-4.8, 4.8].map((x) => (
        <mesh key={x} position={[x, 0.9, 2.2]} castShadow>
          <boxGeometry args={[0.12, 0.85, 5.8]} />
          <meshStandardMaterial color="#d8a2d4" metalness={0.4} roughness={0.45} />
        </mesh>
      ))}

      {/* Towering A-frame lattice support towers */}
      {[-3.45, 3.45].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 5.7, 1.45]} rotation={[0.24, 0, 0]} castShadow>
            <boxGeometry args={[0.38, 11.9, 0.38]} />
            <meshStandardMaterial color="#b47fc4" metalness={0.55} roughness={0.38} />
          </mesh>
          <mesh position={[0, 5.7, -1.45]} rotation={[-0.24, 0, 0]} castShadow>
            <boxGeometry args={[0.38, 11.9, 0.38]} />
            <meshStandardMaterial color="#b47fc4" metalness={0.55} roughness={0.38} />
          </mesh>
          <mesh position={[0, 5.0, 0]} castShadow>
            <boxGeometry args={[0.25, 0.25, 3.2]} />
            <meshStandardMaterial color="#e8b878" metalness={0.5} />
          </mesh>
          <mesh position={[0, 0.45, 0]} castShadow>
            <boxGeometry args={[1.4, 0.9, 3.8]} />
            <meshStandardMaterial color="#3c2650" roughness={0.7} />
          </mesh>
        </group>
      ))}

      {/* Central Axle */}
      <mesh position={[0, HUB_HEIGHT, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.45, 0.45, 7.6, 16]} />
        <meshStandardMaterial color="#ffd59b" metalness={0.65} roughness={0.3} />
      </mesh>

      {/* Rotating Ferris Wheel Assembly */}
      <group ref={wheelRef} position={[0, HUB_HEIGHT, 0]}>
        {[-0.85, 0.85].map((zOff) => (
          <mesh key={zOff} position={[0, 0, zOff]}>
            <torusGeometry args={[WHEEL_RADIUS, 0.14, 10, 64]} />
            <meshStandardMaterial
              color="#f5b7e8"
              emissive="#c459b8"
              emissiveIntensity={1.25}
              metalness={0.4}
            />
          </mesh>
        ))}

        {[-0.75, 0.75].map((zOff) => (
          <mesh key={zOff} position={[0, 0, zOff]}>
            <torusGeometry args={[WHEEL_RADIUS * 0.62, 0.08, 8, 48]} />
            <meshStandardMaterial
              color="#ffd59b"
              emissive="#ffae57"
              emissiveIntensity={0.9}
            />
          </mesh>
        ))}

        {spokes.map((angle, i) => (
          <group key={i} rotation={[0, 0, angle]}>
            {[-0.82, 0.82].map((zOff) => (
              <mesh key={zOff} position={[WHEEL_RADIUS * 0.5, 0, zOff]}>
                <boxGeometry args={[WHEEL_RADIUS, 0.075, 0.075]} />
                <meshStandardMaterial
                  color="#f0c7ec"
                  emissive="#d279c9"
                  emissiveIntensity={0.55}
                />
              </mesh>
            ))}
            <mesh position={[WHEEL_RADIUS, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.07, 0.07, 1.75, 8]} />
              <meshStandardMaterial color="#ffd59b" metalness={0.5} />
            </mesh>
          </group>
        ))}

        {[1.0, -1.0].map((zOff) => (
          <mesh key={zOff} position={[0, 0, zOff]}>
            <octahedronGeometry args={[1.05]} />
            <meshStandardMaterial
              color="#ffe2ad"
              emissive="#ffc16e"
              emissiveIntensity={1.6}
            />
          </mesh>
        ))}

        {gondolas.map((g, i) => (
          <group
            key={i}
            position={[g.x, g.y, 0]}
            ref={(el) => {
              gondolaRefs.current[i] = el
            }}
          >
            <mesh position={[0, -0.38, 0.42]}>
              <cylinderGeometry args={[0.03, 0.03, 0.76, 6]} />
              <meshStandardMaterial color="#e8c8f0" metalness={0.5} />
            </mesh>
            <mesh position={[0, -0.38, -0.42]}>
              <cylinderGeometry args={[0.03, 0.03, 0.76, 6]} />
              <meshStandardMaterial color="#e8c8f0" metalness={0.5} />
            </mesh>
            <mesh position={[0, -0.74, 0]}>
              <cylinderGeometry args={[0.62, 0.72, 0.22, 8]} />
              <meshStandardMaterial
                color={g.color}
                emissive={g.color}
                emissiveIntensity={0.45}
              />
            </mesh>
            <mesh position={[0, -1.24, 0]} castShadow>
              <boxGeometry args={[1.1, 0.56, 0.96]} />
              <meshStandardMaterial color="#67427a" roughness={0.65} />
            </mesh>
            <mesh position={[0, -0.96, 0]}>
              <sphereGeometry args={[0.14, 10, 10]} />
              <meshStandardMaterial
                color="#ffe5b4"
                emissive="#ffbd66"
                emissiveIntensity={2.0}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* Boarding Kiosk & Marquee Sign */}
      <group position={[-4.5, 0, 6.0]}>
        <mesh position={[0, 1.1, 0]} castShadow>
          <boxGeometry args={[2.2, 2.2, 1.8]} />
          <meshStandardMaterial color="#573970" roughness={0.75} />
        </mesh>
        <mesh position={[0, 2.68, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[1.75, 0.9, 4]} />
          <meshStandardMaterial color="#d882c2" roughness={0.65} />
        </mesh>
        <MarqueeSign
          title="SKY WHEEL"
          subtitle="PRESS E TO BOARD"
          position={[0, 1.85, 0.98]}
          width={2.0}
          height={0.62}
          accentColor="#f5a6d7"
        />
      </group>

      {/* Scenic Sky Viewing Benches */}
      <ParkBench position={[-7.5, 0, 9.0]} rotationY={Math.PI * 0.85} />
      <ParkBench position={[7.5, 0, 9.0]} rotationY={-Math.PI * 0.85} />

      {/* Approach lamps & flowers */}
      <OrnamentalLamp position={[-3.8, 0, 9.5]} withPointLight color="#f7b6e3" />
      <OrnamentalLamp position={[3.8, 0, 9.5]} withPointLight color="#f7b6e3" />
      <FlowerBed position={[-6.8, 0, 12.2]} radius={1.25} />
      <FlowerBed position={[6.8, 0, 12.2]} radius={1.25} />
      <StringLights start={[-3.8, 3.1, 9.5]} end={[3.8, 3.1, 9.5]} sag={0.45} />
    </group>
  )
}
