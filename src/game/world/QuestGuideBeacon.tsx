import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useGameStore } from '../../store/gameStore'
import type { ActiveMiniGame } from '../../types/game'
import { evaluateMainQuest } from '../../systems/progression/questSystem'

export function QuestGuideBeacon() {
  const visitedZones = useGameStore((s) => s.visitedZones)
  const completedRides = useGameStore((s) => s.completedRides)
  const completedMiniGames = useGameStore((s) => s.completedMiniGames)
  const collectedStarIds = useGameStore((s) => s.collectedStarIds)
  const unlockedLetterIds = useGameStore((s) => s.unlockedLetterIds)
  const secretGardenUnlocked = useGameStore((s) => s.secretGardenUnlocked)
  const finaleCompleted = useGameStore((s) => s.finaleCompleted)
  const gameMode = useGameStore((s) => s.gameMode)

  const beaconRef = useRef<THREE.Group>(null)

  const quest = evaluateMainQuest({
    visitedZones,
    completedRides,
    completedMiniGames: completedMiniGames as ActiveMiniGame[],
    collectedStarIds,
    unlockedLetterIds,
    secretGardenUnlocked,
    finaleCompleted,
  })

  useFrame(({ clock }) => {
    if (!beaconRef.current) return
    const t = clock.elapsedTime
    beaconRef.current.rotation.y = t * 1.15
    beaconRef.current.position.y = 3.2 + Math.sin(t * 2.2) * 0.28
  })

  if (gameMode !== 'EXPLORING' || finaleCompleted) return null

  const [tx, , tz] = quest.current.targetPosition

  return (
    <group position={[tx, 0, tz]}>
      <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.05, 1.32, 32]} />
        <meshBasicMaterial color="#ffd59b" transparent opacity={0.55} />
      </mesh>
      <group ref={beaconRef} position={[0, 3.2, 0]}>
        <mesh rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.26, 0.55, 6]} />
          <meshStandardMaterial
            color="#ffe5a3"
            emissive="#ffb64f"
            emissiveIntensity={1.9}
          />
        </mesh>
      </group>
    </group>
  )
}
