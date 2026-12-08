import { useMemo } from 'react'
import * as THREE from 'three'
import { getCobbleTexture, getMeadowTexture } from '../utils/proceduralTextures'

export function CarnivalTerrain() {
  const meadowTex = useMemo(() => {
    const t = getMeadowTexture().clone()
    t.repeat.set(22, 22)
    t.needsUpdate = true
    return t
  }, [])
  const cobbleMainTex = useMemo(() => {
    const t = getCobbleTexture().clone()
    t.repeat.set(3, 28)
    t.needsUpdate = true
    return t
  }, [])
  const cobblePlazaTex = useMemo(() => {
    const t = getCobbleTexture().clone()
    t.repeat.set(8, 8)
    t.needsUpdate = true
    return t
  }, [])
  const cobbleSideTex = useMemo(() => {
    const t = getCobbleTexture().clone()
    t.repeat.set(16, 2.5)
    t.needsUpdate = true
    return t
  }, [])

  // Winding stepping stones from Rose Garden [47, -14] to Secret Garden [48.5, -32]
  const secretSteppingStones = useMemo(() => {
    const stones: Array<{ pos: [number, number, number]; rot: number; scale: number }> = []
    const steps = 14
    for (let i = 0; i < steps; i++) {
      const t = i / (steps - 1)
      const x = THREE.MathUtils.lerp(47.2, 48.2, t) + Math.sin(t * Math.PI * 1.5) * 0.85
      const z = THREE.MathUtils.lerp(-13.5, -31.5, t)
      stones.push({
        pos: [x, 0.025, z],
        rot: i * 0.55,
        scale: 0.78 + (i % 3) * 0.1,
      })
    }
    return stones
  }, [])

  // Winding stepping stones to Hidden Whisper Cove [-36, -34]
  const coveSteppingStones = useMemo(() => {
    const stones: Array<{ pos: [number, number, number]; rot: number; scale: number }> = []
    const steps = 12
    for (let i = 0; i < steps; i++) {
      const t = i / (steps - 1)
      const x = THREE.MathUtils.lerp(-34, -36, t) - Math.sin(t * Math.PI) * 2.2
      const z = THREE.MathUtils.lerp(-14, -30, t)
      stones.push({
        pos: [x, 0.025, z],
        rot: i * 0.7,
        scale: 0.72 + (i % 2) * 0.14,
      })
    }
    return stones
  }, [])

  // Distant silhouette hills around expanded perimeter
  const distantHills = useMemo(
    () =>
      Array.from({ length: 22 }, (_, i) => {
        const angle = (i / 22) * Math.PI * 2
        const dist = 94 + (i % 3) * 10
        return {
          x: Math.cos(angle) * dist,
          z: Math.sin(angle) * dist,
          radius: 18 + (i % 4) * 5,
          height: 8 + (i % 3) * 4,
        }
      }),
    [],
  )

  return (
    <group>
      {/* Expanded Meadow Ground (220m x 220m) */}
      <mesh position={[2, 0, -4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[220, 220]} />
        <meshStandardMaterial map={meadowTex} roughness={0.95} metalness={0.02} />
      </mesh>

      {/* Central Plaza circular cobblestone mosaic */}
      <mesh position={[0, 0.014, 2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[12.4, 48]} />
        <meshStandardMaterial map={cobblePlazaTex} color="#cbb9e8" roughness={0.82} />
      </mesh>
      <mesh position={[0, 0.018, 2]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[12.0, 12.45, 64]} />
        <meshStandardMaterial color="#e8b878" roughness={0.5} metalness={0.35} />
      </mesh>
      <mesh position={[0, 0.018, 2]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[5.6, 5.95, 48]} />
        <meshStandardMaterial color="#d2a2e8" roughness={0.6} />
      </mesh>

      {/* North-South Grand Promenade: Entrance (z=38) -> Central Plaza -> Sky Wheel (z=-36) */}
      <mesh position={[0, 0.012, 1]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[6.8, 76]} />
        <meshStandardMaterial map={cobbleMainTex} color="#cbb9e8" roughness={0.85} />
      </mesh>
      {[-3.5, 3.5].map((x) => (
        <mesh key={x} position={[x, 0.016, 1]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.25, 76]} />
          <meshStandardMaterial color="#c49464" roughness={0.6} />
        </mesh>
      ))}

      {/* Grand Entrance forecourt */}
      <mesh position={[0, 0.015, 28]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[9.0, 36]} />
        <meshStandardMaterial map={cobblePlazaTex} color="#d6c2ee" roughness={0.84} />
      </mesh>

      {/* West Boulevard to Extended Games Street (x: -10 to -52) */}
      <mesh position={[-31, 0.013, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[42, 7.2]} />
        <meshStandardMaterial map={cobbleSideTex} color="#cbb8e3" roughness={0.85} />
      </mesh>
      <mesh position={[-35, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[32, 19.5]} />
        <meshStandardMaterial map={cobblePlazaTex} color="#cbb8e3" roughness={0.85} />
      </mesh>

      {/* South-West Food Avenue Path (Entrance -> Food Avenue <- Games Street) */}
      <mesh position={[-18, 0.013, 27]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[34, 6.0]} />
        <meshStandardMaterial map={cobbleSideTex} color="#dcc2df" roughness={0.85} />
      </mesh>
      <mesh position={[-28, 0.013, 16]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[5.5, 22]} />
        <meshStandardMaterial map={cobbleMainTex} color="#dcc2df" roughness={0.85} />
      </mesh>
      <mesh position={[-30, 0.015, 28]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[28, 16]} />
        <meshStandardMaterial map={cobblePlazaTex} color="#d9c2e8" roughness={0.84} />
      </mesh>

      {/* East Path: Central Plaza -> Fantasy Fountain -> Romantic Rose Garden (x: 10..58) */}
      <mesh position={[33, 0.013, 2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[48, 6.2]} />
        <meshStandardMaterial map={cobbleSideTex} color="#d1bde8" roughness={0.85} />
      </mesh>
      <mesh position={[23, 0.014, 1]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[11.2, 40]} />
        <meshStandardMaterial color="#2a2042" roughness={0.9} />
      </mesh>
      {/* Rose Garden Lawn & Central Circular Plaza */}
      <mesh position={[49, 0.014, 2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[12.5, 42]} />
        <meshStandardMaterial color="#2f1c3d" roughness={0.88} />
      </mesh>
      <mesh position={[49, 0.019, 2]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[5.8, 6.15, 48]} />
        <meshStandardMaterial color="#f59fc8" roughness={0.5} />
      </mesh>

      {/* South-East Moonlight Walk Promenade (Entrance East -> Moonlight Canal <- Rose Garden South) */}
      <mesh position={[20, 0.013, 22]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[36, 5.4]} />
        <meshStandardMaterial map={cobbleSideTex} color="#bfd0ed" roughness={0.86} />
      </mesh>
      <mesh position={[44, 0.013, 18]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[5.2, 24]} />
        <meshStandardMaterial map={cobbleMainTex} color="#bfd0ed" roughness={0.86} />
      </mesh>
      <mesh position={[32, 0.013, 36]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[28, 5.2]} />
        <meshStandardMaterial map={cobbleSideTex} color="#bfd0ed" roughness={0.86} />
      </mesh>

      {/* North-West Link: Sky District -> Hidden Whisper Cove (x: -14..-36, z: -34) */}
      <mesh position={[-23, 0.013, -34]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[26, 4.4]} />
        <meshStandardMaterial color="#291f44" roughness={0.9} />
      </mesh>
      {coveSteppingStones.map((stone, idx) => (
        <mesh key={`cove-${idx}`} position={stone.pos} rotation={[-Math.PI / 2, 0, stone.rot]} receiveShadow>
          <circleGeometry args={[stone.scale, 10]} />
          <meshStandardMaterial color="#7d6aa1" roughness={0.8} />
        </mesh>
      ))}
      <mesh position={[-36, 0.014, -34]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[8.5, 32]} />
        <meshStandardMaterial color="#271c40" roughness={0.9} />
      </mesh>

      {/* Winding Stepping Stones: Rose Garden -> Secret Garden */}
      {secretSteppingStones.map((stone, idx) => (
        <mesh
          key={`secret-${idx}`}
          position={stone.pos}
          rotation={[-Math.PI / 2, 0, stone.rot]}
          receiveShadow
        >
          <circleGeometry args={[stone.scale, 10]} />
          <meshStandardMaterial color="#8d78ab" roughness={0.78} />
        </mesh>
      ))}

      {/* Secret Garden Meadow Floor ([49, -36]) */}
      <mesh position={[49, 0.014, -36]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[11.2, 40]} />
        <meshStandardMaterial color="#2a1c42" roughness={0.88} />
      </mesh>
      <mesh position={[49, 0.019, -36]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.9, 4.25, 40]} />
        <meshStandardMaterial color="#f0c48d" roughness={0.45} metalness={0.3} />
      </mesh>

      {/* Moonlit Bus Road outside Grand Entrance (z = 40.5) */}
      <mesh position={[0, 0.011, 40.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[175, 6.2]} />
        <meshStandardMaterial color="#211833" roughness={0.92} />
      </mesh>
      {Array.from({ length: 18 }).map((_, i) => (
        <mesh key={`road-dash-${i}`} position={[-68 + i * 8, 0.014, 40.5]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[3.4, 0.22]} />
          <meshStandardMaterial color="#ffd59b" emissive="#ffb65e" emissiveIntensity={0.25} />
        </mesh>
      ))}

      {/* Distant Rolling Night Hills */}
      {distantHills.map((hill, i) => (
        <mesh key={i} position={[hill.x, -1.5, hill.z]} scale={[1, hill.height / hill.radius, 1]}>
          <sphereGeometry args={[hill.radius, 14, 10]} />
          <meshStandardMaterial color="#171029" roughness={1} />
        </mesh>
      ))}
    </group>
  )
}
