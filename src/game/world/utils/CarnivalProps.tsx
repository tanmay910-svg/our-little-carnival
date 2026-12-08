import { useMemo } from 'react'
import * as THREE from 'three'
import { createMarqueeTexture } from '../utils/proceduralTextures'

export function ParkBench({
  position,
  rotationY = 0,
}: {
  position: [number, number, number]
  rotationY?: number
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Seat slats */}
      <mesh position={[0, 0.44, 0.04]} castShadow receiveShadow>
        <boxGeometry args={[1.65, 0.08, 0.52]} />
        <meshStandardMaterial color="#7b4e6e" roughness={0.72} />
      </mesh>
      {/* Backrest slats */}
      <mesh position={[0, 0.78, -0.22]} rotation={[-0.18, 0, 0]} castShadow>
        <boxGeometry args={[1.65, 0.42, 0.07]} />
        <meshStandardMaterial color="#8c5a7d" roughness={0.72} />
      </mesh>
      {/* Wrought-iron legs & armrests */}
      {[-0.72, 0.72].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 0.22, 0.18]} castShadow>
            <boxGeometry args={[0.08, 0.44, 0.08]} />
            <meshStandardMaterial color="#2e1d3b" metalness={0.55} roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.42, -0.18]} castShadow>
            <boxGeometry args={[0.08, 0.84, 0.08]} />
            <meshStandardMaterial color="#2e1d3b" metalness={0.55} roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.58, 0.02]}>
            <boxGeometry args={[0.07, 0.06, 0.48]} />
            <meshStandardMaterial color="#e8b878" metalness={0.4} roughness={0.4} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

export function MarqueeSign({
  title,
  subtitle,
  position,
  rotation = [0, 0, 0],
  width = 3.2,
  height = 1.0,
  accentColor = '#ffd59b',
  bgColor = '#241436',
}: {
  title: string
  subtitle?: string
  position: [number, number, number]
  rotation?: [number, number, number]
  width?: number
  height?: number
  accentColor?: string
  bgColor?: string
}) {
  const tex = useMemo(
    () => createMarqueeTexture(title, subtitle, accentColor, bgColor),
    [title, subtitle, accentColor, bgColor],
  )

  return (
    <group position={position} rotation={rotation}>
      {/* Backing frame */}
      <mesh position={[0, 0, -0.04]} castShadow>
        <boxGeometry args={[width + 0.16, height + 0.16, 0.1]} />
        <meshStandardMaterial color="#3c2252" metalness={0.4} roughness={0.45} />
      </mesh>
      {/* Glowing sign face */}
      <mesh position={[0, 0, 0.02]}>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial
          map={tex}
          emissiveMap={tex}
          emissive="#ffffff"
          emissiveIntensity={0.85}
          roughness={0.35}
        />
      </mesh>
    </group>
  )
}

export function PennantGarland({
  start,
  end,
  sag = 0.65,
  flagCount = 10,
  colors = ['#f5a6d7', '#ffd59b', '#c69cf5', '#9ce2d0'],
}: {
  start: [number, number, number]
  end: [number, number, number]
  sag?: number
  flagCount?: number
  colors?: string[]
}) {
  const { wireGeom, flags } = useMemo(() => {
    const p0 = new THREE.Vector3(...start)
    const p2 = new THREE.Vector3(...end)
    const mid = p0.clone().add(p2).multiplyScalar(0.5)
    mid.y -= sag

    const curve = new THREE.QuadraticBezierCurve3(p0, mid, p2)
    const tube = new THREE.TubeGeometry(curve, 16, 0.012, 5, false)
    const dir = p2.clone().sub(p0)
    const yaw = Math.atan2(dir.x, dir.z)

    const items = Array.from({ length: flagCount }, (_, i) => {
      const t = (i + 0.5) / flagCount
      const pt = curve.getPoint(t)
      return {
        pos: [pt.x, pt.y - 0.16, pt.z] as [number, number, number],
        yaw,
        color: colors[i % colors.length],
      }
    })

    return { wireGeom: tube, flags: items }
  }, [start, end, sag, flagCount, colors])

  return (
    <group>
      <mesh geometry={wireGeom}>
        <meshStandardMaterial color="#3b264e" roughness={0.8} />
      </mesh>
      {flags.map((f, idx) => (
        <mesh
          key={idx}
          position={f.pos}
          rotation={[Math.PI, f.yaw + Math.PI / 2, 0]}
        >
          <coneGeometry args={[0.14, 0.3, 3]} />
          <meshStandardMaterial
            color={f.color}
            emissive={f.color}
            emissiveIntensity={0.35}
            roughness={0.6}
          />
        </mesh>
      ))}
    </group>
  )
}
