import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useGameStore } from '../../../store/gameStore'
import { rideRigState } from '../../player/playerState'
import { getStripedTexture } from '../utils/proceduralTextures'
import { MarqueeSign, ParkBench } from '../utils/CarnivalProps'
import { OrnamentalLamp, StringLights } from '../lighting/CarnivalLighting'
import { FlowerBed, StylizedTree } from '../vegetation/CarnivalVegetation'

const HORSE_COUNT = 8
const CAROUSEL_CENTER_X = 22
const CAROUSEL_CENTER_Z = 7
const HORSE_ORBIT_R = 2.65

function EnchantedCarousel() {
  const turntableRef = useRef<THREE.Group>(null)
  const horseRefs = useRef<Array<THREE.Group | null>>([])
  const roofTex = useMemo(() => getStripedTexture('#d88ac6', '#ffeecd', 16), [])

  const horses = useMemo(
    () =>
      Array.from({ length: HORSE_COUNT }, (_, i) => {
        const angle = (i / HORSE_COUNT) * Math.PI * 2
        return {
          angle,
          x: Math.cos(angle) * HORSE_ORBIT_R,
          z: Math.sin(angle) * HORSE_ORBIT_R,
          color: i % 3 === 0 ? '#fff2eb' : i % 3 === 1 ? '#f5b8e1' : '#d6b8ff',
          saddleColor: i % 2 === 0 ? '#ffd59b' : '#b268bd',
          phase: i * 0.9,
        }
      }),
    [],
  )

  useFrame(({ clock }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05)
    if (turntableRef.current) {
      turntableRef.current.rotation.y -= delta * 0.35
    }
    const t = clock.elapsedTime
    for (let i = 0; i < HORSE_COUNT; i++) {
      const h = horseRefs.current[i]
      if (h) {
        h.position.y = 1.15 + Math.sin(t * 2.3 + horses[i].phase) * 0.24
      }
    }

    // Sync seated positions on Horse #0 (Sonakshi) and Horse #1 (Tanmay)
    const { activeRide } = useGameStore.getState()
    if (activeRide === 'carousel' && turntableRef.current) {
      const rotY = turntableRef.current.rotation.y

      const getHorseWorld = (idx: number) => {
        const h = horses[idx]
        const localY = 1.15 + Math.sin(t * 2.3 + h.phase) * 0.24
        const cosR = Math.cos(rotY)
        const sinR = Math.sin(rotY)
        const wx = CAROUSEL_CENTER_X + h.x * cosR + h.z * sinR
        const wz = CAROUSEL_CENTER_Z - h.x * sinR + h.z * cosR
        return {
          x: wx,
          y: localY + 0.05,
          z: wz,
          yaw: rotY - h.angle,
        }
      }

      const pSeat = getHorseWorld(0)
      const cSeat = getHorseWorld(1)

      rideRigState.playerSeatPos.set(pSeat.x, pSeat.y, pSeat.z)
      rideRigState.playerSeatYaw = pSeat.yaw
      rideRigState.companionSeatPos.set(cSeat.x, cSeat.y, cSeat.z)
      rideRigState.companionSeatYaw = cSeat.yaw
      rideRigState.cameraFocus.set(
        (pSeat.x + cSeat.x) * 0.5,
        (pSeat.y + cSeat.y) * 0.5 + 1.1,
        (pSeat.z + cSeat.z) * 0.5,
      )
    }
  })

  return (
    <group position={[CAROUSEL_CENTER_X, 0, CAROUSEL_CENTER_Z]}>
      {/* Raised octagonal/circular platform */}
      <mesh position={[0, 0.2, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[4.0, 4.2, 0.4, 32]} />
        <meshStandardMaterial color="#583a6d" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.41, 0]}>
        <cylinderGeometry args={[3.75, 3.75, 0.06, 32]} />
        <meshStandardMaterial color="#875a94" roughness={0.6} />
      </mesh>
      {/* Golden rim */}
      <mesh position={[0, 0.42, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[3.9, 0.07, 8, 40]} />
        <meshStandardMaterial color="#ffd59b" metalness={0.5} roughness={0.35} />
      </mesh>

      {/* Rotating Turntable + Horses + Roof */}
      <group ref={turntableRef}>
        {/* Central mirrored column */}
        <mesh position={[0, 1.9, 0]} castShadow>
          <cylinderGeometry args={[0.55, 0.68, 3.0, 16]} />
          <meshStandardMaterial color="#f5cf96" metalness={0.55} roughness={0.3} />
        </mesh>

        {/* Brass poles & animated horses */}
        {horses.map((h, idx) => (
          <group key={idx}>
            <mesh position={[h.x, 1.95, h.z]}>
              <cylinderGeometry args={[0.04, 0.04, 3.1, 8]} />
              <meshStandardMaterial color="#ffe19e" metalness={0.65} roughness={0.25} />
            </mesh>
            <group
              position={[h.x, 1.15, h.z]}
              rotation={[0, -h.angle, 0]}
              ref={(el) => {
                horseRefs.current[idx] = el
              }}
            >
              {/* Stylized horse body */}
              <mesh castShadow>
                <capsuleGeometry args={[0.19, 0.56, 6, 12]} />
                <meshStandardMaterial color={h.color} roughness={0.55} />
              </mesh>
              {/* Saddle */}
              <mesh position={[0, 0.14, 0]}>
                <boxGeometry args={[0.26, 0.12, 0.36]} />
                <meshStandardMaterial color={h.saddleColor} roughness={0.5} />
              </mesh>
              {/* Neck & head */}
              <mesh position={[0, 0.34, 0.3]} rotation={[-0.45, 0, 0]}>
                <capsuleGeometry args={[0.11, 0.28, 4, 10]} />
                <meshStandardMaterial color={h.color} roughness={0.55} />
              </mesh>
              <mesh position={[0, 0.52, 0.48]} rotation={[0.5, 0, 0]}>
                <capsuleGeometry args={[0.09, 0.16, 4, 8]} />
                <meshStandardMaterial color={h.color} roughness={0.55} />
              </mesh>
            </group>
          </group>
        ))}

        {/* Scalloped Canopy Roof */}
        <mesh position={[0, 3.45, 0]}>
          <cylinderGeometry args={[4.1, 4.1, 0.32, 32]} />
          <meshStandardMaterial color="#9e62ad" roughness={0.55} />
        </mesh>
        <mesh position={[0, 4.55, 0]} castShadow>
          <coneGeometry args={[4.15, 1.95, 32]} />
          <meshStandardMaterial map={roofTex} roughness={0.6} />
        </mesh>
        {/* Finial crown */}
        <mesh position={[0, 5.75, 0]}>
          <octahedronGeometry args={[0.42]} />
          <meshStandardMaterial
            color="#ffe5ad"
            emissive="#ffc26b"
            emissiveIntensity={1.9}
          />
        </mesh>
        {/* Warm canopy edge bulbs */}
        {Array.from({ length: 16 }).map((_, i) => {
          const a = (i / 16) * Math.PI * 2
          return (
            <mesh key={i} position={[Math.cos(a) * 4.08, 3.32, Math.sin(a) * 4.08]}>
              <sphereGeometry args={[0.075, 8, 8]} />
              <meshStandardMaterial
                color="#ffe7ad"
                emissive="#ffbd63"
                emissiveIntensity={2.1}
              />
            </mesh>
          )
        })}
      </group>

      <MarqueeSign
        title="FANTASY CAROUSEL"
        position={[-4.2, 2.2, 0]}
        rotation={[0, -Math.PI / 2, 0]}
        width={2.6}
        height={0.72}
        accentColor="#f5a6d7"
      />
      <pointLight position={[0, 3.0, 0]} color="#ffb7ea" intensity={9} distance={12} />
    </group>
  )
}

function GrandFantasyFountain() {
  const lotusColors = ['#f7addb', '#e2b6ff', '#ffe6b4']

  return (
    <group position={[26, 0, -6.5]}>
      {/* Outer sculpted basin */}
      <mesh position={[0, 0.28, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[2.55, 2.75, 0.56, 28]} />
        <meshStandardMaterial color="#594773" roughness={0.75} />
      </mesh>
      <mesh position={[0, 0.56, 0]}>
        <torusGeometry args={[2.55, 0.12, 10, 32]} />
        <meshStandardMaterial color="#8f72b3" roughness={0.48} />
      </mesh>
      {/* Glowing serene water */}
      <mesh position={[0, 0.5, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[2.42, 28]} />
        <meshStandardMaterial
          color="#67bce6"
          emissive="#587be0"
          emissiveIntensity={0.65}
          roughness={0.18}
          metalness={0.35}
        />
      </mesh>
      {/* Three-tier fountain pedestal */}
      <mesh position={[0, 1.05, 0]} castShadow>
        <cylinderGeometry args={[0.38, 0.55, 1.1, 16]} />
        <meshStandardMaterial color="#8565a8" roughness={0.55} />
      </mesh>
      <mesh position={[0, 1.58, 0]} castShadow>
        <cylinderGeometry args={[1.15, 0.4, 0.28, 22]} />
        <meshStandardMaterial color="#a684cc" roughness={0.5} />
      </mesh>
      <mesh position={[0, 2.05, 0]} castShadow>
        <cylinderGeometry args={[0.24, 0.34, 0.72, 14]} />
        <meshStandardMaterial color="#bd9be3" roughness={0.48} />
      </mesh>
      <mesh position={[0, 2.55, 0]}>
        <octahedronGeometry args={[0.3]} />
        <meshStandardMaterial color="#ffe5b8" emissive="#9ee5ff" emissiveIntensity={1.8} />
      </mesh>
      {/* Floating lotus blooms */}
      {[
        [-1.35, 0.7],
        [1.35, -0.7],
        [0.75, 1.35],
        [-0.95, -1.3],
      ].map(([lx, lz], idx) => (
        <group key={idx} position={[lx, 0.52, lz]}>
          <mesh rotation={[-Math.PI / 2, 0, idx]}>
            <circleGeometry args={[0.3, 12]} />
            <meshStandardMaterial color="#427a66" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.08, 0]}>
            <dodecahedronGeometry args={[0.13, 0]} />
            <meshStandardMaterial
              color={lotusColors[idx % lotusColors.length]}
              emissive={lotusColors[idx % lotusColors.length]}
              emissiveIntensity={1.1}
            />
          </mesh>
        </group>
      ))}
      <pointLight position={[0, 2.3, 0]} color="#9fdcff" intensity={7} distance={11} />
    </group>
  )
}

export function FantasyGardenZone() {
  return (
    <group>
      <EnchantedCarousel />
      <GrandFantasyFountain />

      {/* Garden bench overlooking fountain & carousel */}
      <ParkBench position={[17, 0, -5.0]} rotationY={Math.PI * 0.38} />

      {/* Luminous Willow & Blossom Trees */}
      <StylizedTree position={[16.2, 0, 12.2]} scale={1.15} variant="blossom" withFairyStrands />
      <StylizedTree position={[28.5, 0, 12.0]} scale={1.2} variant="lavender" withFairyStrands />
      <StylizedTree position={[32.0, 0, -1.5]} scale={1.15} variant="blossom" withFairyStrands />
      <StylizedTree position={[20.5, 0, -12.5]} scale={1.1} variant="lavender" withFairyStrands />

      {/* Flower Beds */}
      <FlowerBed position={[15.5, 0, 7.2]} radius={1.25} glowIntensity={0.65} />
      <FlowerBed position={[28.8, 0, 6.2]} radius={1.3} glowIntensity={0.65} />
      <FlowerBed position={[21.5, 0, -8.5]} radius={1.2} glowIntensity={0.65} />

      {/* Lamps & Fairy String Lights */}
      <OrnamentalLamp position={[15.0, 0, -1.5]} withPointLight color="#dfbdff" />
      <OrnamentalLamp position={[15.0, 0, 4.5]} color="#dfbdff" />
      <OrnamentalLamp position={[29.5, 0, -9.8]} color="#ffd79e" />
      <StringLights start={[15.0, 3.1, -1.5]} end={[15.0, 3.1, 4.5]} sag={0.45} />
    </group>
  )
}
