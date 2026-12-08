import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { SECRET_LETTERS } from '../../data/memories/secretLetters'
import { useGameStore } from '../../store/gameStore'
import { getGlowTexture } from './utils/proceduralTextures'

export function SecretLetterNodes() {
  const unlockedLetterIds = useGameStore((s) => s.unlockedLetterIds)
  const letterRefs = useRef<Array<THREE.Group | null>>([])
  const glowTex = useMemo(() => getGlowTexture(), [])

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    for (let i = 0; i < SECRET_LETTERS.length; i++) {
      const grp = letterRefs.current[i]
      if (grp) {
        grp.rotation.y = t * 1.1 + i * 0.8
        grp.position.y = SECRET_LETTERS[i].position[1] + Math.sin(t * 2.1 + i) * 0.14
      }
    }
  })

  return (
    <group>
      {SECRET_LETTERS.map((letter, idx) => {
        const unlocked = unlockedLetterIds.includes(letter.id)
        return (
          <group
            key={letter.id}
            position={letter.position}
            ref={(el) => {
              letterRefs.current[idx] = el
            }}
          >
            {/* Envelope body */}
            <mesh castShadow>
              <boxGeometry args={[0.46, 0.3, 0.06]} />
              <meshStandardMaterial
                color={unlocked ? '#ffe9cc' : '#fff5f8'}
                emissive={letter.accentColor}
                emissiveIntensity={unlocked ? 0.3 : 0.75}
                roughness={0.45}
              />
            </mesh>
            {/* Wax seal */}
            <mesh position={[0, 0, 0.04]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.075, 0.075, 0.025, 12]} />
              <meshStandardMaterial
                color={unlocked ? '#9ce2d0' : '#f472b6'}
                emissive={unlocked ? '#6cd4b8' : '#e04899'}
                emissiveIntensity={1.2}
              />
            </mesh>
            <sprite scale={[1.3, 1.3, 1]}>
              <spriteMaterial
                map={glowTex}
                color={letter.accentColor}
                transparent
                opacity={unlocked ? 0.35 : 0.7}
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
