import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { MarqueeSign, ParkBench } from '../utils/CarnivalProps'
import { FireflyField, OrnamentalLamp, StringLights } from '../lighting/CarnivalLighting'
import { StylizedTree } from '../vegetation/CarnivalVegetation'
import { getGlowTexture } from '../utils/proceduralTextures'

const ROSE_COLORS = ['#ff598a', '#ff9ec2', '#fff1f7', '#d2a3ff']

function RoseCoveredArch({
  position,
  rotationY = 0,
  withSign = false,
}: {
  position: [number, number, number]
  rotationY?: number
  withSign?: boolean
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {[-2.2, 2.2].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 1.8, 0]} castShadow>
            <cylinderGeometry args={[0.16, 0.22, 3.6, 10]} />
            <meshStandardMaterial color="#674878" roughness={0.7} />
          </mesh>
          <mesh position={[0, 3.65, 0]}>
            <sphereGeometry args={[0.2, 10, 10]} />
            <meshStandardMaterial color="#ff9ec2" emissive="#ff6da3" emissiveIntensity={1.4} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 3.55, 0]}>
        <torusGeometry args={[2.2, 0.14, 8, 32, Math.PI]} />
        <meshStandardMaterial color="#3c6e55" roughness={0.8} />
      </mesh>
      {Array.from({ length: 13 }).map((_, i) => {
        const a = (i / 12) * Math.PI
        const color = ROSE_COLORS[i % ROSE_COLORS.length]
        return (
          <mesh key={i} position={[Math.cos(a) * 2.2, 3.55 + Math.sin(a) * 2.2, (i % 2 === 0 ? 1 : -1) * 0.14]}>
            <dodecahedronGeometry args={[0.2, 0]} />
            <meshStandardMaterial
              color={color}
              emissive={color}
              emissiveIntensity={0.65}
              roughness={0.4}
            />
          </mesh>
        )
      })}
      {withSign && (
        <MarqueeSign
          title="ROSE GARDEN"
          subtitle="WALK BENEATH THE PETALS 🌹"
          position={[0, 5.2, 0.15]}
          width={3.1}
          height={0.85}
          accentColor="#ff96b8"
        />
      )}
    </group>
  )
}

function RoseBushCluster({
  position,
  color,
}: {
  position: [number, number, number]
  color: string
}) {
  return (
    <group position={position}>
      <mesh position={[0, 0.24, 0]} castShadow>
        <sphereGeometry args={[0.62, 10, 8]} />
        <meshStandardMaterial color="#2a5743" roughness={0.9} />
      </mesh>
      {[
        [-0.28, 0.52, 0.18],
        [0.24, 0.56, -0.15],
        [0.02, 0.62, 0.25],
        [-0.12, 0.48, -0.26],
      ].map(([rx, ry, rz], i) => (
        <mesh key={i} position={[rx, ry, rz]}>
          <dodecahedronGeometry args={[0.13, 0]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={0.7}
            roughness={0.35}
          />
        </mesh>
      ))}
    </group>
  )
}

function CentralRoseFountain() {
  return (
    <group position={[49, 0, 2]}>
      <mesh position={[0, 0.25, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[2.0, 2.2, 0.5, 24]} />
        <meshStandardMaterial color="#6e4a78" roughness={0.65} />
      </mesh>
      <mesh position={[0, 0.48, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.85, 24]} />
        <meshStandardMaterial color="#f2a2d0" emissive="#d86ba8" emissiveIntensity={0.45} roughness={0.2} />
      </mesh>
      <mesh position={[0, 1.05, 0]} castShadow>
        <cylinderGeometry args={[0.28, 0.4, 1.1, 14]} />
        <meshStandardMaterial color="#f5ddeb" roughness={0.45} />
      </mesh>
      <mesh position={[0, 1.72, 0]}>
        <dodecahedronGeometry args={[0.38, 1]} />
        <meshStandardMaterial color="#ff689b" emissive="#ff477e" emissiveIntensity={1.5} />
      </mesh>
      <pointLight position={[0, 2.2, 0]} color="#ff9ec4" intensity={8} distance={13} />
    </group>
  )
}

function FloatingRosePetals() {
  const geomRef = useRef<THREE.BufferGeometry>(null)
  const glowTex = useMemo(() => getGlowTexture(), [])
  const count = 80

  const base = useMemo(() => {
    const arr = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      arr[i * 3] = 38 + (i % 10) * 2.1
      arr[i * 3 + 1] = 0.6 + (i % 8) * 0.55
      arr[i * 3 + 2] = -7 + Math.floor(i / 10) * 2.1
    }
    return arr
  }, [])

  useFrame(({ clock }) => {
    if (!geomRef.current) return
    const pos = geomRef.current.getAttribute('position') as THREE.BufferAttribute
    const t = clock.elapsedTime
    for (let i = 0; i < count; i++) {
      const i3 = i * 3
      const drift = (t * 0.65 + i * 0.4) % 4.5
      pos.array[i3] = base[i3] + Math.sin(t + i) * 0.45
      pos.array[i3 + 1] = 4.6 - drift
      pos.array[i3 + 2] = base[i3 + 2] + Math.cos(t * 0.9 + i) * 0.45
    }
    pos.needsUpdate = true
  })

  return (
    <points>
      <bufferGeometry ref={geomRef}>
        <bufferAttribute attach="attributes-position" args={[new Float32Array(base), 3]} />
      </bufferGeometry>
      <pointsMaterial
        map={glowTex}
        color="#ff8fb6"
        size={0.34}
        transparent
        opacity={0.78}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}

export function RoseGardenZone() {
  const bushes: Array<{ pos: [number, number, number]; color: string }> = [
    { pos: [40.5, 0, -2.5], color: '#ff598a' },
    { pos: [40.5, 0, 6.5], color: '#ff9ec2' },
    { pos: [45.0, 0, -7.5], color: '#fff1f7' },
    { pos: [45.0, 0, 10.5], color: '#d2a3ff' },
    { pos: [53.5, 0, -7.5], color: '#ff598a' },
    { pos: [53.5, 0, 10.5], color: '#ff9ec2' },
    { pos: [57.5, 0, -2.0], color: '#d2a3ff' },
    { pos: [57.5, 0, 6.0], color: '#fff1f7' },
  ]

  return (
    <group>
      {/* Grand Entrance & Pergola Rose Arches */}
      <RoseCoveredArch position={[36.0, 0, 2.0]} rotationY={Math.PI / 2} withSign />
      <RoseCoveredArch position={[41.5, 0, 2.0]} rotationY={Math.PI / 2} />
      <RoseCoveredArch position={[49.0, 0, -7.0]} rotationY={0} />
      <RoseCoveredArch position={[47.2, 0, -13.5]} rotationY={0} />

      <CentralRoseFountain />

      {/* Tanmay's Rose Gift Pedestal Indicator */}
      <mesh position={[46.5, 0.35, 4.2]} castShadow>
        <cylinderGeometry args={[0.38, 0.46, 0.7, 14]} />
        <meshStandardMaterial color="#f5e6ef" roughness={0.45} />
      </mesh>
      <mesh position={[46.5, 0.85, 4.2]}>
        <dodecahedronGeometry args={[0.16, 1]} />
        <meshStandardMaterial color="#ff5e8e" emissive="#ff477e" emissiveIntensity={1.6} />
      </mesh>

      <ParkBench position={[52.5, 0, 7.2]} rotationY={-Math.PI * 0.75} />

      {bushes.map((b, i) => (
        <RoseBushCluster key={i} position={b.pos} color={b.color} />
      ))}

      <StylizedTree position={[39.0, 0, -10.5]} scale={1.15} variant="blossom" withFairyStrands />
      <StylizedTree position={[58.5, 0, -9.5]} scale={1.2} variant="lavender" withFairyStrands />
      <StylizedTree position={[58.5, 0, 11.5]} scale={1.15} variant="blossom" withFairyStrands />

      <OrnamentalLamp position={[37.8, 0, -1.5]} withPointLight color="#ffb0cf" />
      <OrnamentalLamp position={[37.8, 0, 5.5]} color="#ffb0cf" />
      <OrnamentalLamp position={[54.5, 0, 2.0]} withPointLight color="#ffd7a0" />

      <StringLights start={[37.8, 3.1, -1.5]} end={[49.0, 3.1, -7.0]} sag={0.55} />
      <StringLights start={[37.8, 3.1, 5.5]} end={[54.5, 3.1, 2.0]} sag={0.55} />

      <FloatingRosePetals />
      <FireflyField center={[49, 2.0, 2]} spread={[18, 4.0, 18]} count={70} color="#ffb6d8" />
    </group>
  )
}
