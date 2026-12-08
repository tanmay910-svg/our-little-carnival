import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { BIRTHDAY_CONFIG } from '../../../data/birthdayConfig'
import { getStripedTexture } from '../utils/proceduralTextures'
import { MarqueeSign, ParkBench, PennantGarland } from '../utils/CarnivalProps'
import { OrnamentalLamp, StringLights } from '../lighting/CarnivalLighting'
import { FlowerBed } from '../vegetation/CarnivalVegetation'

function StarlightFountain() {
  const rippleRef = useRef<THREE.Mesh>(null)
  const spoutRef = useRef<THREE.Group>(null)

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    if (rippleRef.current) {
      const s = 0.85 + ((t * 0.45) % 1) * 0.35
      rippleRef.current.scale.set(s, s, 1)
    }
    if (spoutRef.current) {
      spoutRef.current.rotation.y = t * 0.65
      spoutRef.current.position.y = 2.05 + Math.sin(t * 3.2) * 0.08
    }
  })

  return (
    <group position={[0, 0, 2]}>
      {/* Outer sculpted basin */}
      <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[2.65, 2.85, 0.7, 28]} />
        <meshStandardMaterial color="#594070" roughness={0.65} />
      </mesh>
      <mesh position={[0, 0.72, 0]}>
        <torusGeometry args={[2.65, 0.14, 10, 32]} />
        <meshStandardMaterial color="#83639e" roughness={0.5} />
      </mesh>
      {/* Glowing shimmering water surface */}
      <mesh position={[0, 0.65, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[2.5, 32]} />
        <meshStandardMaterial
          color="#72d3ec"
          emissive="#648de8"
          emissiveIntensity={0.65}
          roughness={0.18}
          metalness={0.35}
        />
      </mesh>
      {/* Animated ripple ring */}
      <mesh ref={rippleRef} position={[0, 0.67, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.45, 1.56, 32]} />
        <meshBasicMaterial color="#e5f8ff" transparent opacity={0.42} />
      </mesh>

      {/* Tiered center pedestal */}
      <mesh position={[0, 1.05, 0]} castShadow>
        <cylinderGeometry args={[0.45, 0.62, 1.0, 16]} />
        <meshStandardMaterial color="#7b5c96" roughness={0.6} />
      </mesh>
      <mesh position={[0, 1.52, 0]} castShadow>
        <cylinderGeometry args={[1.15, 0.45, 0.32, 20]} />
        <meshStandardMaterial color="#9674b5" roughness={0.55} />
      </mesh>
      <mesh position={[0, 1.72, 0]} castShadow>
        <cylinderGeometry args={[0.24, 0.35, 0.55, 14]} />
        <meshStandardMaterial color="#b38cd6" roughness={0.5} />
      </mesh>

      {/* Sparkling water star finial */}
      <group ref={spoutRef} position={[0, 2.05, 0]}>
        <mesh>
          <octahedronGeometry args={[0.32]} />
          <meshStandardMaterial
            color="#ffe5b8"
            emissive="#b6e2ff"
            emissiveIntensity={1.6}
          />
        </mesh>
        {Array.from({ length: 6 }).map((_, i) => {
          const a = (i / 6) * Math.PI * 2
          return (
            <mesh key={i} position={[Math.cos(a) * 0.42, -0.18, Math.sin(a) * 0.42]}>
              <sphereGeometry args={[0.06, 8, 8]} />
              <meshStandardMaterial
                color="#c8f0ff"
                emissive="#9be3ff"
                emissiveIntensity={1.8}
              />
            </mesh>
          )
        })}
      </group>

      <pointLight position={[0, 1.8, 0]} color="#9cd8ff" intensity={6} distance={9} />
    </group>
  )
}

function CottonCandyCart() {
  const umbrellaTex = useMemo(() => getStripedTexture('#f4a6d7', '#fff2df', 10), [])

  return (
    <group position={[8.2, 0, 7.8]} rotation={[0, -0.75, 0]}>
      {/* Cart body */}
      <mesh position={[0, 0.65, 0]} castShadow>
        <boxGeometry args={[1.7, 0.9, 1.1]} />
        <meshStandardMaterial color="#945a9e" roughness={0.7} />
      </mesh>
      {/* Wheels */}
      {[-0.65, 0.65].map((x) => (
        <mesh key={x} position={[x, 0.25, 0.58]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.25, 0.25, 0.08, 14]} />
          <meshStandardMaterial color="#ffd59b" metalness={0.45} />
        </mesh>
      ))}
      {/* Cotton candy puffs */}
      <mesh position={[-0.4, 1.32, 0.1]}>
        <sphereGeometry args={[0.24, 12, 12]} />
        <meshStandardMaterial color="#ffb6df" emissive="#f58ec9" emissiveIntensity={0.3} />
      </mesh>
      <mesh position={[0.05, 1.34, 0.15]}>
        <sphereGeometry args={[0.22, 12, 12]} />
        <meshStandardMaterial color="#d2b6ff" emissive="#b38df5" emissiveIntensity={0.3} />
      </mesh>
      <mesh position={[0.45, 1.28, -0.05]}>
        <cylinderGeometry args={[0.18, 0.15, 0.34, 10]} />
        <meshStandardMaterial color="#ffe4a1" emissive="#ffc46b" emissiveIntensity={0.35} />
      </mesh>
      {/* Umbrella pole & canopy */}
      <mesh position={[0, 1.75, -0.25]}>
        <cylinderGeometry args={[0.04, 0.04, 2.1, 8]} />
        <meshStandardMaterial color="#ffd59b" metalness={0.5} />
      </mesh>
      <mesh position={[0, 2.75, -0.25]} castShadow>
        <coneGeometry args={[1.35, 0.62, 12]} />
        <meshStandardMaterial map={umbrellaTex} roughness={0.65} />
      </mesh>
      <MarqueeSign
        title="SWEET CLOUDS"
        position={[0, 0.72, 0.58]}
        width={1.35}
        height={0.4}
        accentColor="#f5a6d7"
      />
    </group>
  )
}

export function CentralPlazaZone() {
  return (
    <group>
      <StarlightFountain />
      <CottonCandyCart />

      {/* 4 Curved benches around the plaza */}
      <ParkBench position={[4.8, 0, -2.8]} rotationY={-Math.PI * 0.75} />
      <ParkBench position={[-4.8, 0, -2.8]} rotationY={Math.PI * 0.75} />
      <ParkBench position={[4.8, 0, 6.8]} rotationY={-Math.PI * 0.25} />
      <ParkBench position={[-4.8, 0, 6.8]} rotationY={Math.PI * 0.25} />

      {/* Plaza Flower Beds */}
      <FlowerBed position={[-7.8, 0, -4.8]} radius={1.2} />
      <FlowerBed position={[7.8, 0, -4.8]} radius={1.2} />
      <FlowerBed position={[-7.8, 0, 8.8]} radius={1.2} />

      {/* Plaza Corner Lamps */}
      <OrnamentalLamp position={[-6.8, 0, -4.8]} withPointLight />
      <OrnamentalLamp position={[6.8, 0, -4.8]} withPointLight />
      <OrnamentalLamp position={[-6.8, 0, 8.8]} />
      <OrnamentalLamp position={[6.8, 0, 8.8]} />

      {/* Overhead festive string lights & bunting framing plaza spokes */}
      <StringLights start={[-6.8, 3.1, -4.8]} end={[6.8, 3.1, -4.8]} sag={0.8} bulbCount={13} />
      <StringLights start={[-6.8, 3.1, 8.8]} end={[6.8, 3.1, 8.8]} sag={0.8} bulbCount={13} />
      <PennantGarland start={[-6.8, 3.0, -4.8]} end={[-6.8, 3.0, 8.8]} sag={0.75} flagCount={12} />
      <PennantGarland start={[6.8, 3.0, -4.8]} end={[6.8, 3.0, 8.8]} sag={0.75} flagCount={12} />

      {/* Personalized Plaza Dedication Plaque */}
      <group position={[-6.6, 0, 9.6]} rotation={[0, 0.4, 0]}>
        <mesh position={[0, 0.95, 0]} castShadow>
          <cylinderGeometry args={[0.07, 0.09, 1.9, 8]} />
          <meshStandardMaterial color="#583a6e" roughness={0.7} />
        </mesh>
        <MarqueeSign
          title={BIRTHDAY_CONFIG.personalizedSigns.plazaDedicationTitle}
          subtitle={BIRTHDAY_CONFIG.personalizedSigns.plazaDedicationSubtitle}
          position={[0, 1.58, 0.08]}
          width={2.15}
          height={0.72}
          accentColor="#d8a9e8"
        />
      </group>
    </group>
  )
}
