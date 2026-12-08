import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { STAR_COLLECTIBLES } from '../../data/collectibles'
import { useGameStore } from '../../store/gameStore'
import { playerPosition } from '../player/playerState'
import { getGlowTexture } from './utils/proceduralTextures'

export function CollectibleStars() {
  const collectedStarIds = useGameStore((s) => s.collectedStarIds)
  const starRefs = useRef<Array<THREE.Group | null>>([])
  const glowTex = useMemo(() => getGlowTexture(), [])

  useFrame(({ clock }) => {
    const store = useGameStore.getState()
    const t = clock.elapsedTime

    for (let i = 0; i < STAR_COLLECTIBLES.length; i++) {
      const star = STAR_COLLECTIBLES[i]
      if (store.collectedStarIds.includes(star.id)) continue

      const grp = starRefs.current[i]
      if (grp) {
        grp.rotation.y = t * 1.8 + i
        grp.position.y = star.position[1] + Math.sin(t * 2.5 + i * 0.8) * 0.16
      }

      if (store.gameMode === 'EXPLORING' && !store.isPaused) {
        const dx = playerPosition.x - star.position[0]
        const dz = playerPosition.z - star.position[2]
        if (dx * dx + dz * dz <= 1.45 * 1.45) {
          store.collectStar(star.id, star.name)
        }
      }
    }
  })

  return (
    <group>
      {STAR_COLLECTIBLES.map((star, idx) => {
        if (collectedStarIds.includes(star.id)) return null
        return (
          <group
            key={star.id}
            position={star.position}
            ref={(el) => {
              starRefs.current[idx] = el
            }}
          >
            {/* Central star crystal */}
            <mesh>
              <octahedronGeometry args={[0.25]} />
              <meshStandardMaterial
                color="#fff0c4"
                emissive="#ffc45c"
                emissiveIntensity={2.1}
                roughness={0.2}
              />
            </mesh>
            {/* Orbiting golden ring */}
            <mesh rotation={[Math.PI / 3, 0, 0]}>
              <torusGeometry args={[0.38, 0.025, 8, 24]} />
              <meshStandardMaterial
                color="#f7b3e0"
                emissive="#f07ac7"
                emissiveIntensity={1.4}
              />
            </mesh>
            {/* Soft additive glow */}
            <sprite scale={[1.4, 1.4, 1]}>
              <spriteMaterial
                map={glowTex}
                color="#ffd991"
                transparent
                opacity={0.75}
                depthWrite={false}
                blending={THREE.AdditiveBlending}
              />
            </sprite>
          </group>
        )
      })}
    </group>
  )
}
