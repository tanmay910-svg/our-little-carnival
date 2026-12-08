import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { getGlowTexture } from '../utils/proceduralTextures'

export function GlobalCarnivalLights() {
  return (
    <group>
      <ambientLight intensity={0.72} color="#c2a4eb" />
      <hemisphereLight args={['#b794f4', '#221636', 0.65]} />
      <directionalLight
        position={[24, 34, -26]}
        intensity={1.35}
        color="#ffe8c4"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-near={2}
        shadow-camera-far={140}
        shadow-camera-left={-70}
        shadow-camera-right={70}
        shadow-camera-top={60}
        shadow-camera-bottom={-60}
        shadow-bias={-0.0005}
      />
      {/* Key atmospheric zone fills */}
      <pointLight position={[0, 7, 2]} intensity={24} color="#e0b2ff" distance={26} decay={1.6} />
      <pointLight position={[0, 13, -34]} intensity={28} color="#f5a2dc" distance={30} decay={1.5} />
      <pointLight position={[-32, 7, 0]} intensity={26} color="#ffd89c" distance={34} decay={1.6} />
      <pointLight position={[-28, 7, 28]} intensity={22} color="#ffbe8a" distance={26} decay={1.6} />
      <pointLight position={[23, 7, 2]} intensity={22} color="#d4a6ff" distance={26} decay={1.6} />
      <pointLight position={[48, 7, 2]} intensity={24} color="#ff9ec2" distance={28} decay={1.6} />
      <pointLight position={[32, 7, 28]} intensity={22} color="#9ed6ff" distance={28} decay={1.6} />
      <pointLight position={[-36, 7, -34]} intensity={20} color="#d9b5ff" distance={26} decay={1.6} />
      <pointLight position={[49, 6, -36]} intensity={24} color="#ffd7a0" distance={24} decay={1.6} />
    </group>
  )
}

export function OrnamentalLamp({
  position,
  withPointLight = false,
  color = '#ffcf88',
}: {
  position: [number, number, number]
  withPointLight?: boolean
  color?: string
}) {
  const glowTex = useMemo(() => getGlowTexture(), [])

  return (
    <group position={position}>
      {/* Fluted base */}
      <mesh position={[0, 0.16, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.22, 0.32, 10]} />
        <meshStandardMaterial color="#3c264a" metalness={0.55} roughness={0.45} />
      </mesh>
      {/* Post */}
      <mesh position={[0, 1.55, 0]} castShadow>
        <cylinderGeometry args={[0.055, 0.085, 2.6, 10]} />
        <meshStandardMaterial color="#493059" metalness={0.55} roughness={0.45} />
      </mesh>
      {/* Decorative collar */}
      <mesh position={[0, 2.65, 0]}>
        <torusGeometry args={[0.11, 0.03, 8, 16]} />
        <meshStandardMaterial color="#e8b878" metalness={0.5} roughness={0.4} />
      </mesh>
      {/* Lantern housing */}
      <mesh position={[0, 2.95, 0]}>
        <cylinderGeometry args={[0.2, 0.14, 0.36, 6]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={2.1}
          roughness={0.25}
        />
      </mesh>
      {/* Cap */}
      <mesh position={[0, 3.22, 0]}>
        <coneGeometry args={[0.24, 0.2, 6]} />
        <meshStandardMaterial color="#3c264a" metalness={0.55} roughness={0.4} />
      </mesh>
      {/* Soft additive halo */}
      <sprite position={[0, 2.95, 0]} scale={[1.65, 1.65, 1]}>
        <spriteMaterial
          map={glowTex}
          color={color}
          transparent
          opacity={0.55}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </sprite>
      {withPointLight && (
        <pointLight position={[0, 2.95, 0]} color={color} intensity={5.5} distance={10} decay={1.8} />
      )}
    </group>
  )
}

export function StringLights({
  start,
  end,
  sag = 0.55,
  bulbCount = 9,
  palette = ['#ffd48c', '#f7a6dc', '#e5b8ff'],
}: {
  start: [number, number, number]
  end: [number, number, number]
  sag?: number
  bulbCount?: number
  palette?: string[]
}) {
  const { wireGeom, bulbs } = useMemo(() => {
    const p0 = new THREE.Vector3(...start)
    const p2 = new THREE.Vector3(...end)
    const mid = p0.clone().add(p2).multiplyScalar(0.5)
    mid.y -= sag

    const curve = new THREE.QuadraticBezierCurve3(p0, mid, p2)
    const tube = new THREE.TubeGeometry(curve, 18, 0.015, 6, false)

    const points = Array.from({ length: bulbCount }, (_, i) => {
      const t = (i + 0.5) / bulbCount
      const pt = curve.getPoint(t)
      return {
        pos: [pt.x, pt.y - 0.07, pt.z] as [number, number, number],
        color: palette[i % palette.length],
      }
    })

    return { wireGeom: tube, bulbs: points }
  }, [start, end, sag, bulbCount, palette])

  return (
    <group>
      <mesh geometry={wireGeom}>
        <meshStandardMaterial color="#2a1b38" roughness={0.8} />
      </mesh>
      {bulbs.map((b, idx) => (
        <mesh key={idx} position={b.pos}>
          <sphereGeometry args={[0.075, 8, 8]} />
          <meshStandardMaterial
            color={b.color}
            emissive={b.color}
            emissiveIntensity={2.2}
          />
        </mesh>
      ))}
    </group>
  )
}

export function FloatingSkyLantern({
  position,
  color = '#ffd494',
  scale = 1,
}: {
  position: [number, number, number]
  color?: string
  scale?: number
}) {
  const ref = useRef<THREE.Group>(null)
  const glowTex = useMemo(() => getGlowTexture(), [])

  useFrame(({ clock }) => {
    if (!ref.current) return
    const t = clock.elapsedTime + position[0] * 0.7 + position[2] * 0.3
    ref.current.position.y = position[1] + Math.sin(t * 1.1) * 0.24
    ref.current.rotation.y = Math.sin(t * 0.45) * 0.2
    ref.current.rotation.z = Math.sin(t * 0.8) * 0.045
  })

  return (
    <group ref={ref} position={position} scale={scale}>
      <mesh>
        <cylinderGeometry args={[0.24, 0.16, 0.42, 10]} />
        <meshStandardMaterial
          color={color}
          emissive="#ffaa55"
          emissiveIntensity={2.1}
          roughness={0.4}
        />
      </mesh>
      {/* Top & bottom rims */}
      <mesh position={[0, 0.21, 0]}>
        <torusGeometry args={[0.23, 0.02, 6, 12]} />
        <meshStandardMaterial color="#6e3e4c" />
      </mesh>
      <mesh position={[0, -0.21, 0]}>
        <torusGeometry args={[0.15, 0.018, 6, 12]} />
        <meshStandardMaterial color="#6e3e4c" />
      </mesh>
      {/* Tassel */}
      <mesh position={[0, -0.34, 0]}>
        <cylinderGeometry args={[0.012, 0.025, 0.22, 6]} />
        <meshStandardMaterial color="#f5a6d7" emissive="#e06ab8" emissiveIntensity={0.4} />
      </mesh>
      <sprite scale={[1.8, 1.8, 1]}>
        <spriteMaterial
          map={glowTex}
          color={color}
          transparent
          opacity={0.45}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </sprite>
    </group>
  )
}

export function FireflyField({
  center = [6, 2.5, -2],
  spread = [42, 5.5, 34],
  count = 160,
  color = '#ffe2a4',
}: {
  center?: [number, number, number]
  spread?: [number, number, number]
  count?: number
  color?: string
}) {
  const pointsRef = useRef<THREE.Points>(null)
  const glowTex = useMemo(() => getGlowTexture(), [])

  const { basePositions, geometry } = useMemo(() => {
    const arr = new Float32Array(count * 3)
    const base = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      // Deterministic pseudo-random distribution
      const rx = Math.sin(i * 12.9898 + 1.3) * 43758.5453
      const ry = Math.sin(i * 78.233 + 4.7) * 29431.123
      const rz = Math.sin(i * 39.425 + 8.1) * 19532.871
      const fx = rx - Math.floor(rx) - 0.5
      const fy = ry - Math.floor(ry)
      const fz = rz - Math.floor(rz) - 0.5

      const x = center[0] + fx * spread[0] * 2
      const y = 0.6 + fy * spread[1]
      const z = center[2] + fz * spread[2] * 2

      arr[i * 3] = x
      arr[i * 3 + 1] = y
      arr[i * 3 + 2] = z
      base[i * 3] = x
      base[i * 3 + 1] = y
      base[i * 3 + 2] = z
    }
    const geom = new THREE.BufferGeometry()
    geom.setAttribute('position', new THREE.BufferAttribute(arr, 3))
    return { basePositions: base, geometry: geom }
  }, [center, spread, count])

  useFrame(({ clock }) => {
    if (!pointsRef.current) return
    const posAttr = pointsRef.current.geometry.getAttribute('position') as THREE.BufferAttribute
    const t = clock.elapsedTime
    for (let i = 0; i < count; i++) {
      const i3 = i * 3
      posAttr.array[i3] = basePositions[i3] + Math.sin(t * 0.55 + i) * 0.45
      posAttr.array[i3 + 1] = basePositions[i3 + 1] + Math.sin(t * 0.9 + i * 0.7) * 0.32
      posAttr.array[i3 + 2] = basePositions[i3 + 2] + Math.cos(t * 0.5 + i * 1.1) * 0.45
    }
    posAttr.needsUpdate = true
  })

  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial
        map={glowTex}
        color={color}
        size={0.42}
        transparent
        opacity={0.85}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}
