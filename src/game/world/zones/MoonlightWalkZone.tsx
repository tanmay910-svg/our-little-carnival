import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { MarqueeSign, ParkBench } from '../utils/CarnivalProps'
import { OrnamentalLamp, StringLights } from '../lighting/CarnivalLighting'
import { FlowerBed, StylizedTree } from '../vegetation/CarnivalVegetation'

export function MoonlightWalkZone() {
  const boat1Ref = useRef<THREE.Group>(null)
  const boat2Ref = useRef<THREE.Group>(null)

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    if (boat1Ref.current) {
      boat1Ref.current.position.x = 24.5 + Math.sin(t * 0.35) * 2.2
      boat1Ref.current.position.y = 0.08 + Math.sin(t * 2.1) * 0.025
    }
    if (boat2Ref.current) {
      boat2Ref.current.position.x = 42.5 + Math.cos(t * 0.28) * 3.0
      boat2Ref.current.position.y = 0.08 + Math.cos(t * 2.0) * 0.025
    }
  })

  return (
    <group>
      {/* Shimmering Starlit Canal Water */}
      <mesh position={[35.5, 0.03, 29.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[32, 6.4]} />
        <meshStandardMaterial
          color="#3a6fa8"
          emissive="#4a7be0"
          emissiveIntensity={0.48}
          roughness={0.14}
          metalness={0.45}
        />
      </mesh>
      {/* Canal stone edges */}
      {[-3.25, 3.25].map((zOff, idx) => (
        <mesh key={idx} position={[35.5, 0.14, 29.5 + zOff]} receiveShadow>
          <boxGeometry args={[32.4, 0.28, 0.45]} />
          <meshStandardMaterial color="#584775" roughness={0.8} />
        </mesh>
      ))}

      {/* Walkable Arched Lantern Footbridge spanning canal at x = 32 (width 4.4m, open walk corridor!) */}
      <group position={[32, 0, 29.5]}>
        <mesh position={[0, 0.12, 0]} receiveShadow castShadow>
          <boxGeometry args={[4.4, 0.22, 8.2]} />
          <meshStandardMaterial color="#8f5d6b" roughness={0.68} />
        </mesh>
        {/* Bridge side rails */}
        {[-2.15, 2.15].map((x) => (
          <group key={x} position={[x, 0, 0]}>
            <mesh position={[0, 0.68, 0]} castShadow>
              <boxGeometry args={[0.14, 0.85, 8.2]} />
              <meshStandardMaterial color="#b07b82" roughness={0.65} />
            </mesh>
            {[-3.6, 0, 3.6].map((z) => (
              <mesh key={z} position={[0, 1.32, z]}>
                <sphereGeometry args={[0.16, 10, 10]} />
                <meshStandardMaterial color="#ffe5b4" emissive="#ffb666" emissiveIntensity={1.9} />
              </mesh>
            ))}
          </group>
        ))}
        <StringLights start={[-2.15, 1.4, -3.6]} end={[2.15, 1.4, 3.6]} sag={0.35} bulbCount={10} />
      </group>

      {/* Floating Paper Lantern Boats */}
      <group ref={boat1Ref} position={[24.5, 0.08, 29.2]}>
        <mesh>
          <boxGeometry args={[0.55, 0.12, 0.35]} />
          <meshStandardMaterial color="#f5e6ef" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.2, 0]}>
          <sphereGeometry args={[0.12, 8, 8]} />
          <meshStandardMaterial color="#ffe2a8" emissive="#ffb457" emissiveIntensity={2.0} />
        </mesh>
      </group>
      <group ref={boat2Ref} position={[42.5, 0.08, 29.8]}>
        <mesh>
          <boxGeometry args={[0.55, 0.12, 0.35]} />
          <meshStandardMaterial color="#f5e6ef" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.2, 0]}>
          <sphereGeometry args={[0.12, 8, 8]} />
          <meshStandardMaterial color="#ffb4da" emissive="#ff7bb8" emissiveIntensity={1.9} />
        </mesh>
      </group>

      {/* Riverside Lookout Bench facing Sky Wheel vista & Sign */}
      <ParkBench position={[24.0, 0, 21.0]} rotationY={Math.PI} />
      <group position={[28.5, 0, 24.5]} rotation={[0, -0.35, 0]}>
        <mesh position={[0, 0.9, 0]} castShadow>
          <cylinderGeometry args={[0.06, 0.08, 1.8, 8]} />
          <meshStandardMaterial color="#584775" roughness={0.7} />
        </mesh>
        <MarqueeSign
          title="MOONLIGHT WALK"
          subtitle="QUIET WATERS & WHEEL REFLECTIONS 🌙"
          position={[0, 1.55, 0.08]}
          width={2.6}
          height={0.75}
          accentColor="#9ed6ff"
        />
      </group>

      <StylizedTree position={[17.5, 0, 32.0]} scale={1.15} variant="lavender" withFairyStrands />
      <StylizedTree position={[48.5, 0, 23.0]} scale={1.2} variant="blossom" withFairyStrands />
      <FlowerBed position={[21.5, 0, 24.5]} radius={1.1} glowIntensity={0.6} />
      <FlowerBed position={[44.0, 0, 36.0]} radius={1.2} glowIntensity={0.6} />

      <OrnamentalLamp position={[29.2, 0, 23.8]} withPointLight color="#9ed6ff" />
      <OrnamentalLamp position={[34.8, 0, 23.8]} color="#9ed6ff" />
      <OrnamentalLamp position={[29.2, 0, 35.2]} withPointLight color="#ffd89c" />
    </group>
  )
}
