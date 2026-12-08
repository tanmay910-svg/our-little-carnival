import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { GARDEN_WISHES } from '../../data/memories/gardenWishes'
import { useGameStore } from '../../store/gameStore'
import { getGlowTexture } from './utils/proceduralTextures'

export function GardenWishesNodes() {
  const unlockedWishIds = useGameStore((s) => s.unlockedWishIds)
  const bloomRefs = useRef<Array<THREE.Group | null>>([])
  const glowTex = useMemo(() => getGlowTexture(), [])

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    for (let i = 0; i < GARDEN_WISHES.length; i++) {
      const grp = bloomRefs.current[i]
      if (grp) {
        grp.rotation.y = t * 0.75 + i
        grp.position.y = 0.65 + Math.sin(t * 2.0 + i * 1.1) * 0.08
      }
    }
  })

  return (
    <group>
      {GARDEN_WISHES.map((wish, idx) => {
        const bloomed = unlockedWishIds.includes(wish.id)
        return (
          <group key={wish.id} position={wish.position}>
            {/* Stone planter ring */}
            <mesh position={[0, 0.1, 0]} receiveShadow>
              <cylinderGeometry args={[0.45, 0.55, 0.2, 14]} />
              <meshStandardMaterial color="#584273" roughness={0.8} />
            </mesh>
            {/* Stem */}
            <mesh position={[0, 0.38, 0]}>
              <cylinderGeometry args={[0.035, 0.05, 0.52, 8]} />
              <meshStandardMaterial color="#4c8462" roughness={0.85} />
            </mesh>
            {/* Crystal Wish Blossom */}
            <group
              position={[0, 0.65, 0]}
              scale={bloomed ? 1.25 : 0.95}
              ref={(el) => {
                bloomRefs.current[idx] = el
              }}
            >
              <mesh>
                <dodecahedronGeometry args={[0.24, 0]} />
                <meshStandardMaterial
                  color={wish.petalColor}
                  emissive={wish.petalColor}
                  emissiveIntensity={bloomed ? 1.8 : 0.9}
                  roughness={0.3}
                />
              </mesh>
              <mesh position={[0, 0.16, 0]}>
                <octahedronGeometry args={[0.11]} />
                <meshStandardMaterial
                  color="#ffe9b0"
                  emissive="#ffc463"
                  emissiveIntensity={bloomed ? 2.2 : 1.2}
                />
              </mesh>
              <sprite scale={[bloomed ? 1.85 : 1.25, bloomed ? 1.85 : 1.25, 1]}>
                <spriteMaterial
                  map={glowTex}
                  color={wish.petalColor}
                  transparent
                  opacity={bloomed ? 0.78 : 0.45}
                  depthWrite={false}
                  blending={THREE.AdditiveBlending}
                />
              </sprite>
            </group>
          </group>
        )
      })}
    </group>
  )
}
