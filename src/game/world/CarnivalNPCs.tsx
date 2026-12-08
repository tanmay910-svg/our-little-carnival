import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { playerPosition } from '../player/playerState'

interface NpcSpec {
  id: string
  role: 'couple' | 'stroller' | 'child' | 'vendor' | 'musician' | 'seated' | 'stargazer'
  center: [number, number, number]
  patrolRadius?: number
  patrolAxis?: 'x' | 'z' | 'circle'
  speed?: number
  yaw?: number
  phase: number
  scale: number
  shirtColor: string
  pantsColor: string
  skinColor: string
  hairColor: string
}

// Shared low-poly stylized geometries created once for performance
const HEAD_GEOM = new THREE.SphereGeometry(0.17, 10, 10)
const TORSO_GEOM = new THREE.CapsuleGeometry(0.14, 0.24, 5, 10)
const LEG_GEOM = new THREE.CapsuleGeometry(0.055, 0.22, 4, 8)
const ARM_GEOM = new THREE.CapsuleGeometry(0.045, 0.2, 4, 8)

const NPC_ROSTER: NpcSpec[] = [
  // Grand Entrance Guests & Ticket Line
  {
    id: 'npc-ent-1',
    role: 'stroller',
    center: [-3.2, 0, 29.0],
    patrolRadius: 2.8,
    patrolAxis: 'z',
    speed: 0.45,
    phase: 0.2,
    scale: 0.96,
    shirtColor: '#e896c5',
    pantsColor: '#3a2c54',
    skinColor: '#f1c7b8',
    hairColor: '#23162b',
  },
  {
    id: 'npc-ent-2',
    role: 'vendor',
    center: [-6.0, 0, 24.4],
    yaw: 0.45,
    phase: 1.1,
    scale: 1.0,
    shirtColor: '#ffd59b',
    pantsColor: '#4e3566',
    skinColor: '#e6b8a2',
    hairColor: '#362138',
  },

  // Central Plaza Couples & Families
  {
    id: 'npc-plz-c1a',
    role: 'couple',
    center: [-5.5, 0, 2.0],
    patrolRadius: 3.4,
    patrolAxis: 'circle',
    speed: 0.36,
    phase: 0.0,
    scale: 1.0,
    shirtColor: '#9872c4',
    pantsColor: '#29203f',
    skinColor: '#ebbfa9',
    hairColor: '#1f1629',
  },
  {
    id: 'npc-plz-c1b',
    role: 'couple',
    center: [-5.0, 0, 2.4],
    patrolRadius: 3.4,
    patrolAxis: 'circle',
    speed: 0.36,
    phase: 0.14,
    scale: 0.94,
    shirtColor: '#f7b2da',
    pantsColor: '#4c3266',
    skinColor: '#f5cfc1',
    hairColor: '#2b1b35',
  },
  {
    id: 'npc-plz-seated',
    role: 'seated',
    center: [-4.8, 0, 6.8],
    yaw: -Math.PI * 0.25,
    phase: 0.6,
    scale: 0.96,
    shirtColor: '#9ce2d0',
    pantsColor: '#2e2447',
    skinColor: '#f0c5b6',
    hairColor: '#33203d',
  },
  {
    id: 'npc-plz-child',
    role: 'child',
    center: [3.6, 0, 5.2],
    patrolRadius: 2.0,
    patrolAxis: 'circle',
    speed: 0.72,
    phase: 2.2,
    scale: 0.74,
    shirtColor: '#ffe09b',
    pantsColor: '#4e3c78',
    skinColor: '#f3cbbf',
    hairColor: '#24172b',
  },

  // Sky District Stargazers & Photographers watching the Ferris Wheel
  {
    id: 'npc-sky-1',
    role: 'stargazer',
    center: [-2.6, 0, -24.5],
    yaw: Math.PI,
    phase: 0.4,
    scale: 1.0,
    shirtColor: '#c79cf5',
    pantsColor: '#2a2244',
    skinColor: '#eac0ab',
    hairColor: '#1d1426',
  },
  {
    id: 'npc-sky-2',
    role: 'stargazer',
    center: [3.0, 0, -25.0],
    yaw: Math.PI - 0.2,
    phase: 1.8,
    scale: 0.95,
    shirtColor: '#f5a6d7',
    pantsColor: '#392854',
    skinColor: '#f4cebf',
    hairColor: '#291a34',
  },
  {
    id: 'npc-sky-seated',
    role: 'seated',
    center: [-7.5, 0, -28.0],
    yaw: Math.PI * 0.85,
    phase: 1.2,
    scale: 0.98,
    shirtColor: '#8eb8f2',
    pantsColor: '#281f3d',
    skinColor: '#ebc2b0',
    hairColor: '#1c1524',
  },

  // Games Street Midway Crowd & Vendors
  {
    id: 'npc-game-v1',
    role: 'vendor',
    center: [-23.0, 0, -9.2],
    yaw: 0,
    phase: 0.3,
    scale: 1.0,
    shirtColor: '#ff96b8',
    pantsColor: '#3d2a57',
    skinColor: '#edc4b4',
    hairColor: '#24192d',
  },
  {
    id: 'npc-game-v2',
    role: 'vendor',
    center: [-34.0, 0, -9.2],
    yaw: 0,
    phase: 1.4,
    scale: 1.0,
    shirtColor: '#9ce2d0',
    pantsColor: '#34244d',
    skinColor: '#e7baa5',
    hairColor: '#1f1526',
  },
  {
    id: 'npc-game-stroll',
    role: 'stroller',
    center: [-31.0, 0, 1.5],
    patrolRadius: 9.0,
    patrolAxis: 'x',
    speed: 0.35,
    phase: 0.9,
    scale: 0.97,
    shirtColor: '#ffd59b',
    pantsColor: '#2c2246',
    skinColor: '#f2cbc0',
    hairColor: '#2e1e38',
  },
  {
    id: 'npc-game-kid',
    role: 'child',
    center: [-43.5, 0, -5.2],
    patrolRadius: 2.2,
    patrolAxis: 'x',
    speed: 0.65,
    phase: 2.5,
    scale: 0.75,
    shirtColor: '#ffbe8a',
    pantsColor: '#3c2e5e',
    skinColor: '#f0c6b9',
    hairColor: '#211629',
  },

  // Food & Refreshment Avenue Vendors & Cafe Guests
  {
    id: 'npc-food-v1',
    role: 'vendor',
    center: [-22.0, 0, 31.4],
    yaw: Math.PI,
    phase: 0.5,
    scale: 1.0,
    shirtColor: '#f29a78',
    pantsColor: '#3b2852',
    skinColor: '#ecc0ac',
    hairColor: '#261830',
  },
  {
    id: 'npc-food-v2',
    role: 'vendor',
    center: [-33.0, 0, 31.4],
    yaw: Math.PI,
    phase: 1.9,
    scale: 0.96,
    shirtColor: '#c78de0',
    pantsColor: '#2f2347',
    skinColor: '#f3cbbf',
    hairColor: '#291a32',
  },
  {
    id: 'npc-food-guest',
    role: 'stroller',
    center: [-29.0, 0, 27.5],
    patrolRadius: 4.5,
    patrolAxis: 'x',
    speed: 0.32,
    phase: 2.1,
    scale: 0.98,
    shirtColor: '#9ce2d0',
    pantsColor: '#31254a',
    skinColor: '#ebc1af',
    hairColor: '#1f1526',
  },

  // Fantasy Fountain District Families & Spectators
  {
    id: 'npc-fan-1',
    role: 'stargazer',
    center: [16.5, 0, 4.2],
    yaw: Math.PI * 0.45,
    phase: 0.7,
    scale: 0.95,
    shirtColor: '#d8a9e8',
    pantsColor: '#2f2247',
    skinColor: '#f2c9bc',
    hairColor: '#2a1c36',
  },
  {
    id: 'npc-fan-child',
    role: 'child',
    center: [23.0, 0, -2.5],
    patrolRadius: 2.4,
    patrolAxis: 'circle',
    speed: 0.58,
    phase: 1.6,
    scale: 0.72,
    shirtColor: '#f5a6d7',
    pantsColor: '#433063',
    skinColor: '#f5d0c4',
    hairColor: '#2b1b35',
  },

  // Romantic Rose Garden Couples
  {
    id: 'npc-rose-c1a',
    role: 'couple',
    center: [50.0, 0, -2.5],
    patrolRadius: 4.2,
    patrolAxis: 'circle',
    speed: 0.25,
    phase: 0.8,
    scale: 1.0,
    shirtColor: '#f2d6e4',
    pantsColor: '#32264d',
    skinColor: '#ebbfa9',
    hairColor: '#1e1427',
  },
  {
    id: 'npc-rose-c1b',
    role: 'couple',
    center: [50.5, 0, -2.1],
    patrolRadius: 4.2,
    patrolAxis: 'circle',
    speed: 0.25,
    phase: 0.94,
    scale: 0.94,
    shirtColor: '#ff96b8',
    pantsColor: '#482d5e',
    skinColor: '#f4cebf',
    hairColor: '#291a34',
  },

  // Moonlight Walk Musician & Strollers
  {
    id: 'npc-moon-musician',
    role: 'musician',
    center: [28.0, 0, 23.2],
    yaw: -0.4,
    phase: 0.0,
    scale: 1.0,
    shirtColor: '#ffd59b',
    pantsColor: '#241c3b',
    skinColor: '#eec2ae',
    hairColor: '#1d1426',
  },
  {
    id: 'npc-moon-stroll',
    role: 'stroller',
    center: [32.0, 0, 29.5],
    patrolRadius: 3.4,
    patrolAxis: 'z',
    speed: 0.34,
    phase: 1.3,
    scale: 0.96,
    shirtColor: '#9ed6ff',
    pantsColor: '#2d2346',
    skinColor: '#f3ccc0',
    hairColor: '#24172d',
  },
]

function AnimatedNpc({ spec }: { spec: NpcSpec }) {
  const rootRef = useRef<THREE.Group>(null)
  const leftLegRef = useRef<THREE.Mesh>(null)
  const rightLegRef = useRef<THREE.Mesh>(null)
  const leftArmRef = useRef<THREE.Mesh>(null)
  const rightArmRef = useRef<THREE.Mesh>(null)

  const materials = useMemo(
    () => ({
      shirt: new THREE.MeshStandardMaterial({ color: spec.shirtColor, roughness: 0.78 }),
      pants: new THREE.MeshStandardMaterial({ color: spec.pantsColor, roughness: 0.82 }),
      skin: new THREE.MeshStandardMaterial({ color: spec.skinColor, roughness: 0.82 }),
      hair: new THREE.MeshStandardMaterial({ color: spec.hairColor, roughness: 0.85 }),
    }),
    [spec.shirtColor, spec.pantsColor, spec.skinColor, spec.hairColor],
  )

  useFrame(({ clock }) => {
    if (!rootRef.current) return

    // Distance-based LOD throttling to maintain 60fps across the 10 districts
    const dx = playerPosition.x - spec.center[0]
    const dz = playerPosition.z - spec.center[2]
    const distSq = dx * dx + dz * dz
    if (distSq > 68 * 68) return

    const t = clock.elapsedTime + spec.phase

    if (spec.role === 'seated') {
      rootRef.current.position.set(spec.center[0], 0.26, spec.center[2])
      rootRef.current.rotation.y = spec.yaw ?? 0
      if (leftLegRef.current && rightLegRef.current) {
        leftLegRef.current.rotation.x = -1.35
        rightLegRef.current.rotation.x = -1.35
      }
      return
    }

    let isWalking = false
    if (spec.patrolRadius && spec.speed) {
      isWalking = true
      const a = t * spec.speed
      if (spec.patrolAxis === 'x') {
        const px = spec.center[0] + Math.sin(a) * spec.patrolRadius
        rootRef.current.position.set(px, 0, spec.center[2])
        rootRef.current.rotation.y = Math.cos(a) >= 0 ? Math.PI / 2 : -Math.PI / 2
      } else if (spec.patrolAxis === 'z') {
        const pz = spec.center[2] + Math.sin(a) * spec.patrolRadius
        rootRef.current.position.set(spec.center[0], 0, pz)
        rootRef.current.rotation.y = Math.cos(a) >= 0 ? 0 : Math.PI
      } else {
        const px = spec.center[0] + Math.cos(a) * spec.patrolRadius
        const pz = spec.center[2] + Math.sin(a) * spec.patrolRadius
        rootRef.current.position.set(px, 0, pz)
        rootRef.current.rotation.y = Math.atan2(-Math.sin(a), Math.cos(a))
      }
    } else {
      rootRef.current.position.set(spec.center[0], 0, spec.center[2])
      rootRef.current.rotation.y = (spec.yaw ?? 0) + Math.sin(t * 0.6) * 0.14
    }

    // Distance cull joint animation beyond 40m
    if (distSq > 40 * 40) return

    if (isWalking && leftLegRef.current && rightLegRef.current && leftArmRef.current && rightArmRef.current) {
      const swing = Math.sin(t * 5.2) * 0.42
      leftLegRef.current.rotation.x = swing
      rightLegRef.current.rotation.x = -swing
      leftArmRef.current.rotation.x = -swing * 0.7
      rightArmRef.current.rotation.x = swing * 0.7
    } else if (spec.role === 'musician' && leftArmRef.current && rightArmRef.current) {
      leftArmRef.current.rotation.x = -0.65
      rightArmRef.current.rotation.x = -0.75 + Math.sin(t * 6.5) * 0.25
    } else if (leftArmRef.current && rightArmRef.current) {
      const talkGesture = Math.sin(t * 2.8) * 0.16
      rightArmRef.current.rotation.x = -0.25 + talkGesture
      leftArmRef.current.rotation.x = -0.15 - talkGesture * 0.5
    }
  })

  return (
    <group ref={rootRef} scale={spec.scale} position={spec.center}>
      {/* Legs */}
      <mesh ref={leftLegRef} geometry={LEG_GEOM} material={materials.pants} position={[0.09, 0.34, 0]} castShadow />
      <mesh ref={rightLegRef} geometry={LEG_GEOM} material={materials.pants} position={[-0.09, 0.34, 0]} castShadow />
      {/* Torso */}
      <mesh geometry={TORSO_GEOM} material={materials.shirt} position={[0, 0.8, 0]} castShadow />
      {/* Arms */}
      <mesh ref={leftArmRef} geometry={ARM_GEOM} material={materials.shirt} position={[0.21, 0.82, 0]} />
      <mesh ref={rightArmRef} geometry={ARM_GEOM} material={materials.shirt} position={[-0.21, 0.82, 0]} />
      {/* Head + Hair */}
      <mesh geometry={HEAD_GEOM} material={materials.skin} position={[0, 1.15, 0]} castShadow />
      <mesh geometry={HEAD_GEOM} material={materials.hair} position={[0, 1.2, -0.02]} scale={[1.05, 0.85, 1.05]} />
      {/* Acoustic Instrument Prop for Musician */}
      {spec.role === 'musician' && (
        <mesh position={[0, 0.78, 0.22]} rotation={[0, 0, 0.35]}>
          <boxGeometry args={[0.42, 0.22, 0.08]} />
          <meshStandardMaterial color="#b36c4b" roughness={0.5} />
        </mesh>
      )}
    </group>
  )
}

export function CarnivalNPCs() {
  return (
    <group>
      {NPC_ROSTER.map((npc) => (
        <AnimatedNpc key={npc.id} spec={npc} />
      ))}
    </group>
  )
}
