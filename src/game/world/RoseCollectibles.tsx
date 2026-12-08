import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { COLLECTIBLE_ROSES } from '../../data/collectibles'
import { useGameStore } from '../../store/gameStore'
import type { RoseColorVariant } from '../../types/game'
import { playerPosition } from '../player/playerState'

const ROSE_HEX: Record<RoseColorVariant, { color: string; emissive: string }> = {
  red: { color: '#ff5286', emissive: '#e02460' },
  pink: { color: '#ff9ec4', emissive: '#eb659d' },
  white: { color: '#fff4f8', emissive: '#e3cfe2' },
  lavender: { color: '#cfa3ff', emissive: '#9b6ae8' },
  golden: { color: '#ffe18c', emissive: '#ffb238' },
}

export function RoseCollectibles() {
  const collectedRoseIds = useGameStore((s) => s.collectedRoseIds)
  const gameMode = useGameStore((s) => s.gameMode)
  const roseRefs = useRef<Array<THREE.Group | null>>([])

  useFrame(({ clock }) => {
    const store = useGameStore.getState()
    if (store.isPaused || store.gameMode !== 'EXPLORING') return

    const t = clock.elapsedTime
    for (let i = 0; i < COLLECTIBLE_ROSES.length; i++) {
      const rose = COLLECTIBLE_ROSES[i]
      if (store.collectedRoseIds.includes(rose.id)) continue

      const mesh = roseRefs.current[i]
      if (mesh) {
        mesh.rotation.y = t * 1.1 + i * 0.7
        mesh.position.y = rose.position[1] + Math.sin(t * 2.4 + i) * 0.14
      }

      const dx = playerPosition.x - rose.position[0]
      const dz = playerPosition.z - rose.position[2]
      if (dx * dx + dz * dz < 1.65 * 1.65) {
        store.collectRose(rose.id)
      }
    }
  })

  if (gameMode === 'RIDE' || gameMode === 'FINALE') return null

  return (
    <group>
      {COLLECTIBLE_ROSES.map((rose, idx) => {
        if (collectedRoseIds.includes(rose.id)) return null
        const palette = ROSE_HEX[rose.variant]
        return (
          <group
            key={rose.id}
            position={rose.position}
            ref={(el) => {
              roseRefs.current[idx] = el
            }}
          >
            {/* Glowing base ring */}
            <mesh position={[0, -rose.position[1] + 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.38, 0.52, 24]} />
              <meshBasicMaterial
                color={palette.color}
                transparent
                opacity={rose.isGolden ? 0.92 : 0.65}
              />
            </mesh>
            {/* Stem & Leaves */}
            <mesh position={[0, -0.18, 0]}>
              <cylinderGeometry args={[0.02, 0.025, 0.36, 6]} />
              <meshStandardMaterial color="#3c7a52" roughness={0.7} />
            </mesh>
            {/* Sculpted Rose Blossom */}
            <mesh position={[0, 0.06, 0]} scale={rose.isGolden ? 1.25 : 1}>
              <dodecahedronGeometry args={[0.16, 1]} />
              <meshStandardMaterial
                color={palette.color}
                emissive={palette.emissive}
                emissiveIntensity={rose.isGolden ? 1.85 : 1.15}
                roughness={0.28}
              />
            </mesh>
            {rose.isGolden && (
              <mesh rotation={[Math.PI / 3, 0.4, 0]}>
                <torusGeometry args={[0.32, 0.022, 6, 20]} />
                <meshBasicMaterial color="#ffe299" transparent opacity={0.85} />
              </mesh>
            )}
          </group>
        )
      })}
    </group>
  )
}
