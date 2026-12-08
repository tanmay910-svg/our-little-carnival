import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useGameStore } from '../../store/gameStore'
import {
  WORLD_INTERACTABLES,
  findClosestInteractable,
} from '../../systems/interaction/interactionRegistry'
import { playerPosition } from '../player/playerState'

export function InteractableBeacons() {
  const activeInteractableId = useGameStore((s) => s.activeInteractableId)
  const gameMode = useGameStore((s) => s.gameMode)
  const secretGardenUnlocked = useGameStore((s) => s.secretGardenUnlocked)
  const diamondRefs = useRef<Array<THREE.Mesh | null>>([])

  useFrame(({ clock }) => {
    const store = useGameStore.getState()
    if (store.gameMode === 'EXPLORING' && !store.isPaused && !store.prizeBoothOpen && !store.scrapbookOpen) {
      const closest = findClosestInteractable(
        playerPosition.x,
        playerPosition.z,
        store.secretGardenUnlocked,
      )
      store.setActiveInteractableId(closest ? closest.id : null)
    } else if (store.activeInteractableId !== null) {
      store.setActiveInteractableId(null)
    }

    const t = clock.elapsedTime
    for (let i = 0; i < WORLD_INTERACTABLES.length; i++) {
      const mesh = diamondRefs.current[i]
      if (mesh) {
        mesh.rotation.y = t * 1.4 + i
        mesh.position.y = 1.1 + Math.sin(t * 2.4 + i) * 0.14
      }
    }
  })

  if (gameMode === 'RIDE' || gameMode === 'FINALE') return null

  return (
    <group>
      {WORLD_INTERACTABLES.map((item, idx) => {
        if (item.id === 'finale-moon-gate' && secretGardenUnlocked) return null
        if (item.id === 'finale-birthday-cake' && !secretGardenUnlocked) return null

        const isActive = activeInteractableId === item.id
        return (
          <group key={item.id} position={item.position}>
            <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[isActive ? 0.72 : 0.56, isActive ? 0.94 : 0.72, 32]} />
              <meshBasicMaterial
                color={item.accentColor}
                transparent
                opacity={isActive ? 0.9 : 0.45}
              />
            </mesh>
            <mesh position={[0, 0.035, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[isActive ? 0.72 : 0.56, 32]} />
              <meshBasicMaterial
                color={item.accentColor}
                transparent
                opacity={isActive ? 0.24 : 0.09}
              />
            </mesh>
            <mesh
              ref={(el) => {
                diamondRefs.current[idx] = el
              }}
              position={[0, 1.1, 0]}
              scale={isActive ? 1.25 : 0.9}
            >
              <octahedronGeometry args={[0.16]} />
              <meshStandardMaterial
                color={item.accentColor}
                emissive={item.accentColor}
                emissiveIntensity={isActive ? 2.2 : 1.1}
              />
            </mesh>
          </group>
        )
      })}
    </group>
  )
}
