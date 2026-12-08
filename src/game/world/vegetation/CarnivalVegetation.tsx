import { useMemo } from 'react'

export function StylizedTree({
  position,
  scale = 1,
  variant = 'lavender',
  withFairyStrands = false,
}: {
  position: [number, number, number]
  scale?: number
  variant?: 'lavender' | 'blossom' | 'midnight'
  withFairyStrands?: boolean
}) {
  const palette = useMemo(() => {
    if (variant === 'blossom') {
      return { main: '#824678', accent: '#c97cb8', glow: '#f7a6dc' }
    }
    if (variant === 'midnight') {
      return { main: '#392854', accent: '#5a3f80', glow: '#b894f5' }
    }
    return { main: '#4f356e', accent: '#7e59a6', glow: '#dfb2ff' }
  }, [variant])

  return (
    <group position={position} scale={scale}>
      {/* Tapered curved trunk */}
      <mesh position={[0, 1.15, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.28, 2.3, 9]} />
        <meshStandardMaterial color="#462b40" roughness={0.9} />
      </mesh>
      {/* Secondary branch */}
      <mesh position={[0.38, 1.85, 0.12]} rotation={[0.15, 0, -0.55]} castShadow>
        <cylinderGeometry args={[0.07, 0.12, 1.1, 7]} />
        <meshStandardMaterial color="#462b40" roughness={0.9} />
      </mesh>
      <mesh position={[-0.35, 1.95, -0.1]} rotation={[-0.1, 0, 0.5]} castShadow>
        <cylinderGeometry args={[0.07, 0.11, 1.0, 7]} />
        <meshStandardMaterial color="#462b40" roughness={0.9} />
      </mesh>

      {/* Layered foliage canopy */}
      <mesh position={[0, 3.05, 0]} castShadow>
        <sphereGeometry args={[1.25, 14, 12]} />
        <meshStandardMaterial color={palette.main} roughness={0.92} />
      </mesh>
      <mesh position={[0.72, 2.65, 0.35]} castShadow>
        <sphereGeometry args={[0.85, 12, 10]} />
        <meshStandardMaterial color={palette.accent} roughness={0.9} />
      </mesh>
      <mesh position={[-0.75, 2.75, -0.28]} castShadow>
        <sphereGeometry args={[0.88, 12, 10]} />
        <meshStandardMaterial color={palette.accent} roughness={0.9} />
      </mesh>
      <mesh position={[0.1, 3.75, -0.15]} castShadow>
        <sphereGeometry args={[0.78, 12, 10]} />
        <meshStandardMaterial
          color={palette.accent}
          emissive={palette.glow}
          emissiveIntensity={0.12}
          roughness={0.85}
        />
      </mesh>

      {/* Optional hanging luminous willow / fairy strands */}
      {withFairyStrands &&
        Array.from({ length: 6 }).map((_, i) => {
          const angle = (i / 6) * Math.PI * 2
          const rx = Math.cos(angle) * 0.95
          const rz = Math.sin(angle) * 0.95
          return (
            <group key={i} position={[rx, 2.0, rz]}>
              <mesh position={[0, -0.35, 0]}>
                <cylinderGeometry args={[0.015, 0.008, 0.85, 5]} />
                <meshStandardMaterial
                  color={palette.glow}
                  emissive={palette.glow}
                  emissiveIntensity={1.2}
                />
              </mesh>
              <mesh position={[0, -0.8, 0]}>
                <sphereGeometry args={[0.055, 8, 8]} />
                <meshStandardMaterial
                  color="#ffe4ad"
                  emissive="#ffca78"
                  emissiveIntensity={2.0}
                />
              </mesh>
            </group>
          )
        })}
    </group>
  )
}

export function FlowerBed({
  position,
  radius = 1.35,
  withBorder = true,
  glowIntensity = 0.45,
}: {
  position: [number, number, number]
  radius?: number
  withBorder?: boolean
  glowIntensity?: number
}) {
  const flowerColors = ['#f5a6d7', '#d8a6ff', '#ffd594', '#fff0e6']

  const flowers = useMemo(
    () =>
      Array.from({ length: 11 }, (_, i) => {
        const angle = (i / 11) * Math.PI * 2 + (i % 2) * 0.3
        const r = i === 0 ? 0 : (0.35 + ((i * 37) % 10) * 0.065) * radius
        return {
          x: Math.cos(angle) * r,
          z: Math.sin(angle) * r,
          height: 0.26 + (i % 3) * 0.08,
          color: flowerColors[i % flowerColors.length],
        }
      }),
    [radius],
  )

  return (
    <group position={position}>
      {withBorder && (
        <mesh position={[0, 0.12, 0]} receiveShadow>
          <cylinderGeometry args={[radius + 0.12, radius + 0.18, 0.24, 18]} />
          <meshStandardMaterial color="#4b3860" roughness={0.85} />
        </mesh>
      )}
      <mesh position={[0, withBorder ? 0.23 : 0.04, 0]}>
        <cylinderGeometry args={[radius, radius, 0.06, 16]} />
        <meshStandardMaterial color="#273430" roughness={0.95} />
      </mesh>
      {flowers.map((f, idx) => (
        <group key={idx} position={[f.x, withBorder ? 0.24 : 0.05, f.z]}>
          {/* Stem */}
          <mesh position={[0, f.height * 0.5, 0]}>
            <cylinderGeometry args={[0.02, 0.03, f.height, 6]} />
            <meshStandardMaterial color="#4b7b59" roughness={0.9} />
          </mesh>
          {/* Blossom petals */}
          <mesh position={[0, f.height, 0]}>
            <dodecahedronGeometry args={[0.13, 0]} />
            <meshStandardMaterial
              color={f.color}
              emissive={f.color}
              emissiveIntensity={glowIntensity}
              roughness={0.55}
            />
          </mesh>
          {/* Warm center */}
          <mesh position={[0, f.height + 0.07, 0]}>
            <sphereGeometry args={[0.045, 8, 8]} />
            <meshStandardMaterial
              color="#ffe5a3"
              emissive="#ffc266"
              emissiveIntensity={1.4}
            />
          </mesh>
        </group>
      ))}
    </group>
  )
}

export function TopiaryBush({
  position,
  scale = 1,
  potted = false,
}: {
  position: [number, number, number]
  scale?: number
  potted?: boolean
}) {
  return (
    <group position={position} scale={scale}>
      {potted && (
        <mesh position={[0, 0.26, 0]} castShadow>
          <cylinderGeometry args={[0.38, 0.28, 0.52, 12]} />
          <meshStandardMaterial color="#583c66" roughness={0.7} />
        </mesh>
      )}
      <mesh position={[0, potted ? 0.85 : 0.55, 0]} castShadow>
        <sphereGeometry args={[0.52, 14, 12]} />
        <meshStandardMaterial color="#3c5d54" roughness={0.88} />
      </mesh>
      <mesh position={[0, potted ? 1.45 : 1.15, 0]} castShadow>
        <sphereGeometry args={[0.34, 12, 10]} />
        <meshStandardMaterial color="#487064" roughness={0.86} />
      </mesh>
    </group>
  )
}
