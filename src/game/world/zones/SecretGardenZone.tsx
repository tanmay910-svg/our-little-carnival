import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { BIRTHDAY_CONFIG } from '../../../data/birthdayConfig'
import { useGameStore } from '../../../store/gameStore'
import { FinaleFireworks } from '../FinaleFireworks'
import {
  FireflyField,
  FloatingSkyLantern,
  OrnamentalLamp,
  StringLights,
} from '../lighting/CarnivalLighting'
import { MarqueeSign } from '../utils/CarnivalProps'
import { FlowerBed, StylizedTree } from '../vegetation/CarnivalVegetation'

function MiniGardenFountain({ position }: { position: [number, number, number] }) {
  const gemRef = useRef<THREE.Mesh>(null)
  useFrame(({ clock }) => {
    if (gemRef.current) {
      gemRef.current.rotation.y = clock.elapsedTime * 0.9
      gemRef.current.position.y = 0.88 + Math.sin(clock.elapsedTime * 2.4) * 0.06
    }
  })
  return (
    <group position={position}>
      <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.72, 0.82, 0.56, 18]} />
        <meshStandardMaterial color="#6e538d" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.57, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.64, 20]} />
        <meshStandardMaterial
          color="#82d4f0"
          emissive="#7296eb"
          emissiveIntensity={0.7}
          roughness={0.2}
        />
      </mesh>
      <mesh ref={gemRef} position={[0, 0.88, 0]}>
        <octahedronGeometry args={[0.16]} />
        <meshStandardMaterial color="#ffe5b8" emissive="#9be3ff" emissiveIntensity={1.6} />
      </mesh>
    </group>
  )
}

function BirthdayCakeTable({ candlesLit }: { candlesLit: boolean }) {
  const flameRefs = useRef<Array<THREE.Mesh | null>>([])

  const candleOffsets: Array<[number, number]> = [
    [0, 0],
    [0.14, 0.08],
    [-0.14, 0.08],
    [0.09, -0.13],
    [-0.09, -0.13],
  ]

  useFrame(({ clock }) => {
    if (!candlesLit) return
    const t = clock.elapsedTime
    for (let i = 0; i < flameRefs.current.length; i++) {
      const flame = flameRefs.current[i]
      if (flame) {
        const s = 0.92 + Math.sin(t * 9.5 + i * 1.7) * 0.16
        flame.scale.set(s, s * 1.25, s)
      }
    }
  })

  return (
    <group position={[0, 0.24, 0]}>
      {/* Table pedestal & draped pastel cloth */}
      <mesh position={[0, 0.38, 0]} castShadow>
        <cylinderGeometry args={[0.24, 0.38, 0.76, 14]} />
        <meshStandardMaterial color="#e8d2ee" roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.78, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.95, 1.02, 0.14, 24]} />
        <meshStandardMaterial color="#c493e0" roughness={0.55} />
      </mesh>
      {/* Golden table rim */}
      <mesh position={[0, 0.78, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.98, 0.032, 8, 28]} />
        <meshStandardMaterial color="#ffd59b" metalness={0.5} roughness={0.35} />
      </mesh>

      {/* Miniature wrapped gift boxes on table edge */}
      <mesh position={[-0.56, 0.95, 0.22]} rotation={[0, 0.4, 0]} castShadow>
        <boxGeometry args={[0.24, 0.2, 0.24]} />
        <meshStandardMaterial color="#f5a6d7" roughness={0.5} />
      </mesh>
      <mesh position={[0.58, 0.94, 0.18]} rotation={[0, -0.35, 0]} castShadow>
        <boxGeometry args={[0.22, 0.18, 0.22]} />
        <meshStandardMaterial color="#9ce2d0" roughness={0.5} />
      </mesh>

      {/* Cake platter */}
      <mesh position={[0, 0.87, 0]}>
        <cylinderGeometry args={[0.48, 0.44, 0.05, 22]} />
        <meshStandardMaterial color="#ffe2ab" metalness={0.45} roughness={0.3} />
      </mesh>

      {/* 3-Tier Stylized Birthday Cake */}
      <mesh position={[0, 1.01, 0]} castShadow>
        <cylinderGeometry args={[0.4, 0.42, 0.22, 22]} />
        <meshStandardMaterial color="#f5a8d6" roughness={0.45} />
      </mesh>
      <mesh position={[0, 1.2, 0]} castShadow>
        <cylinderGeometry args={[0.29, 0.31, 0.18, 20]} />
        <meshStandardMaterial color="#d8b2f8" roughness={0.45} />
      </mesh>
      <mesh position={[0, 1.36, 0]} castShadow>
        <cylinderGeometry args={[0.19, 0.2, 0.15, 18]} />
        <meshStandardMaterial color="#fff3e8" roughness={0.4} />
      </mesh>

      {/* 5 Birthday Candles & Flames */}
      {candleOffsets.map(([cx, cz], idx) => (
        <group key={idx} position={[cx, 1.44, cz]}>
          <mesh position={[0, 0.075, 0]}>
            <cylinderGeometry args={[0.018, 0.018, 0.15, 8]} />
            <meshStandardMaterial color={idx % 2 === 0 ? '#ffd59b' : '#f5a6d7'} />
          </mesh>
          <mesh
            ref={(el) => {
              flameRefs.current[idx] = el
            }}
            position={[0, 0.18, 0]}
            visible={candlesLit}
          >
            <coneGeometry args={[0.028, 0.075, 8]} />
            <meshStandardMaterial
              color="#fff4c4"
              emissive="#ffae42"
              emissiveIntensity={3.2}
            />
          </mesh>
        </group>
      ))}

      {candlesLit && (
        <pointLight position={[0, 1.85, 0]} color="#ffd28a" intensity={12} distance={10} />
      )}
    </group>
  )
}

export function SecretGardenZone() {
  const secretGardenUnlocked = useGameStore((s) => s.secretGardenUnlocked)
  const finalePhase = useGameStore((s) => s.finalePhase)
  const cakeCandlesLit = useGameStore((s) => s.cakeCandlesLit)

  const signs = BIRTHDAY_CONFIG.personalizedSigns

  const grovePositions = useMemo(
    () =>
      [
        [40, 0, -43.5],
        [49, 0, -47.5],
        [58, 0, -43.0],
        [60.0, 0, -33.5],
        [56.5, 0, -25.5],
        [39.0, 0, -32.5],
      ] as Array<[number, number, number]>,
    [],
  )

  const guideLanternPositions: Array<[number, number, number]> = [
    [47.5, 2.3, -15.5],
    [46.8, 2.4, -20.0],
    [46.25, 2.5, -24.5],
    [47.6, 2.4, -29.5],
  ]

  return (
    <group>
      {/* Rose-Covered Stone Moon Gate at [46.25, 0, -24.5] facing south toward Rose Garden */}
      <group position={[46.25, 0, -24.5]} rotation={[0, 0, 0]}>
        {[-1.95, 1.95].map((x) => (
          <group key={x} position={[x, 0, 0]}>
            <mesh position={[0, 1.85, 0]} castShadow>
              <cylinderGeometry args={[0.26, 0.34, 3.7, 12]} />
              <meshStandardMaterial color="#876ca3" roughness={0.65} />
            </mesh>
            <mesh position={[0, 3.85, 0]}>
              <sphereGeometry args={[0.28, 12, 12]} />
              <meshStandardMaterial
                color={secretGardenUnlocked ? '#ffe0ad' : '#c69cf5'}
                emissive={secretGardenUnlocked ? '#ffbd6b' : '#9c6ae0'}
                emissiveIntensity={1.8}
              />
            </mesh>
          </group>
        ))}

        {/* Curved stone arch */}
        <mesh position={[0, 3.6, 0]}>
          <torusGeometry args={[1.95, 0.2, 10, 36, Math.PI]} />
          <meshStandardMaterial color="#9e7fbc" roughness={0.6} />
        </mesh>

        {/* Starlight Veil when Secret Garden is still locked */}
        {!secretGardenUnlocked && (
          <mesh position={[0, 2.1, 0]}>
            <planeGeometry args={[3.7, 4.1]} />
            <meshBasicMaterial
              color="#b68ef2"
              transparent
              opacity={0.28}
              side={THREE.DoubleSide}
            />
          </mesh>
        )}

        {/* Glowing floral clusters on the arch */}
        {Array.from({ length: 9 }).map((_, i) => {
          const a = (i / 8) * Math.PI
          return (
            <mesh key={i} position={[Math.cos(a) * 1.95, 3.6 + Math.sin(a) * 1.95, 0.18]}>
              <dodecahedronGeometry args={[0.2, 0]} />
              <meshStandardMaterial
                color={i % 2 === 0 ? '#f7a6d7' : '#ffd59b'}
                emissive={i % 2 === 0 ? '#eb78bf' : '#ffb861'}
                emissiveIntensity={0.85}
              />
            </mesh>
          )
        })}

        <MarqueeSign
          title={signs.secretGateTitle}
          subtitle={secretGardenUnlocked ? signs.secretGateSubtitle : 'GATHER STARS & LETTERS TO OPEN'}
          position={[0, 4.9, 0.15]}
          width={2.9}
          height={0.78}
          accentColor="#ffd59b"
        />
      </group>

      {/* Guided Golden Lantern Path when Tanmay invites Sonakshi */}
      {finalePhase === 'guiding' &&
        guideLanternPositions.map((pos, idx) => (
          <FloatingSkyLantern key={idx} position={pos} scale={0.95} color="#ffe09e" />
        ))}

      {/* Central Ivory-and-Gold Gazebo at [49, 0, -36] */}
      <group position={[49, 0, -36]}>
        <mesh position={[0, 0.12, 0]} receiveShadow>
          <cylinderGeometry args={[3.9, 4.1, 0.24, 32]} />
          <meshStandardMaterial color="#7b5f96" roughness={0.55} />
        </mesh>

        {[
          [3.4, 0],
          [-3.4, 0],
          [0, 3.4],
          [0, -3.4],
        ].map(([x, z], idx) => (
          <group key={idx} position={[x, 0, z]}>
            <mesh position={[0, 2.05, 0]} castShadow>
              <cylinderGeometry args={[0.12, 0.16, 3.9, 12]} />
              <meshStandardMaterial color="#f2dff0" roughness={0.45} />
            </mesh>
            <mesh position={[0, 3.95, 0]}>
              <sphereGeometry args={[0.18, 10, 10]} />
              <meshStandardMaterial
                color="#ffe2a8"
                emissive="#ffbd66"
                emissiveIntensity={1.6}
              />
            </mesh>
          </group>
        ))}

        {/* Gazebo Fairy-light garlands */}
        <StringLights start={[3.4, 3.8, 0]} end={[0, 3.8, 3.4]} sag={0.45} bulbCount={7} />
        <StringLights start={[0, 3.8, 3.4]} end={[-3.4, 3.8, 0]} sag={0.45} bulbCount={7} />
        <StringLights start={[-3.4, 3.8, 0]} end={[0, 3.8, -3.4]} sag={0.45} bulbCount={7} />
        <StringLights start={[0, 3.8, -3.4]} end={[3.4, 3.8, 0]} sag={0.45} bulbCount={7} />

        {/* Domed lattice roof */}
        <mesh position={[0, 4.0, 0]}>
          <torusGeometry args={[3.45, 0.12, 10, 40]} />
          <meshStandardMaterial color="#ffd59b" metalness={0.45} roughness={0.35} />
        </mesh>
        <mesh position={[0, 4.0, 0]} rotation={[0, Math.PI / 4, 0]}>
          <torusGeometry args={[3.45, 0.08, 8, 36, Math.PI]} />
          <meshStandardMaterial color="#f5e6f5" metalness={0.35} />
        </mesh>
        <mesh position={[0, 4.0, 0]} rotation={[0, -Math.PI / 4, 0]}>
          <torusGeometry args={[3.45, 0.08, 8, 36, Math.PI]} />
          <meshStandardMaterial color="#f5e6f5" metalness={0.35} />
        </mesh>
        <mesh position={[0, 7.55, 0]}>
          <octahedronGeometry args={[0.4]} />
          <meshStandardMaterial
            color="#ffe5ad"
            emissive="#ffbf69"
            emissiveIntensity={2.2}
          />
        </mesh>

        {/* Decorated Birthday Table & 3-Tier Cake */}
        <BirthdayCakeTable candlesLit={cakeCandlesLit} />

        <pointLight
          position={[0, 2.9, 0]}
          color={cakeCandlesLit ? '#ffd49c' : '#e6b8ff'}
          intensity={cakeCandlesLit ? 14 : 10}
          distance={15}
        />
      </group>

      {/* Flanking Mini Garden Fountains */}
      <MiniGardenFountain position={[44.4, 0, -36]} />
      <MiniGardenFountain position={[53.6, 0, -36]} />

      {/* Enchanted Grove & Dense Glowing Flowers */}
      {grovePositions.map((pos, i) => (
        <StylizedTree
          key={i}
          position={pos}
          scale={1.25}
          variant={i % 2 === 0 ? 'blossom' : 'lavender'}
          withFairyStrands
        />
      ))}

      <FlowerBed position={[45.2, 0, -32.5]} radius={1.25} withBorder={false} glowIntensity={0.85} />
      <FlowerBed position={[52.8, 0, -32.5]} radius={1.25} withBorder={false} glowIntensity={0.85} />
      <FlowerBed position={[45.2, 0, -39.5]} radius={1.25} withBorder={false} glowIntensity={0.85} />
      <FlowerBed position={[52.8, 0, -39.5]} radius={1.25} withBorder={false} glowIntensity={0.85} />

      <OrnamentalLamp position={[44.5, 0, -27.5]} color="#ffd89c" />
      <OrnamentalLamp position={[48.0, 0, -27.5]} color="#ffd89c" />

      {/* Personalized Birthday Sanctuary Note */}
      <group position={[51.9, 0, -33.4]} rotation={[0, -Math.PI * 0.22, 0]}>
        <mesh position={[0, 0.85, 0]} castShadow>
          <cylinderGeometry args={[0.06, 0.08, 1.7, 8]} />
          <meshStandardMaterial color="#7d5c94" roughness={0.65} />
        </mesh>
        <MarqueeSign
          title={signs.secretGazeboNoteTitle}
          subtitle={signs.secretGazeboNoteSubtitle}
          position={[0, 1.48, 0.08]}
          width={2.2}
          height={0.72}
          accentColor="#ffd59b"
        />
      </group>

      {/* Rising Secret Garden Sky Lanterns, Stardust & Finale Fireworks */}
      <FloatingSkyLantern position={[45.5, 4.5, -39.5]} scale={1.1} />
      <FloatingSkyLantern position={[53.5, 5.2, -38.5]} scale={1.0} color="#f7b6e3" />
      <FloatingSkyLantern position={[50.5, 6.0, -31.5]} scale={1.15} />
      <FireflyField center={[49, 2.2, -36]} spread={[9, 4.5, 9]} count={90} color="#ffdba1" />
      <FinaleFireworks />
    </group>
  )
}
