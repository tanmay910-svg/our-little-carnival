import { useMemo, useRef } from 'react'
import { Stars } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { getGlowTexture } from '../utils/proceduralTextures'

const SKY_VERTEX_SHADER = `
  varying vec3 vWorldPosition;
  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`

const SKY_FRAGMENT_SHADER = `
  varying vec3 vWorldPosition;
  void main() {
    float h = normalize(vWorldPosition).y;
    vec3 zenith = vec3(0.045, 0.03, 0.11);
    vec3 mid = vec3(0.125, 0.075, 0.24);
    vec3 horizon = vec3(0.24, 0.14, 0.34);

    vec3 col = mix(horizon, mid, smoothstep(-0.05, 0.28, h));
    col = mix(col, zenith, smoothstep(0.28, 0.85, h));
    gl_FragColor = vec4(col, 1.0);
  }
`

export function SkyAndMoon() {
  const cloudsRef = useRef<THREE.Group>(null)
  const glowTex = useMemo(() => getGlowTexture(), [])

  const skyUniforms = useMemo(() => ({}), [])

  useFrame(({ clock }) => {
    if (cloudsRef.current) {
      cloudsRef.current.rotation.y = clock.elapsedTime * 0.008
    }
  })

  return (
    <group>
      {/* Night sky gradient dome */}
      <mesh scale={[-1, 1, 1]}>
        <sphereGeometry args={[195, 32, 24]} />
        <shaderMaterial
          vertexShader={SKY_VERTEX_SHADER}
          fragmentShader={SKY_FRAGMENT_SHADER}
          uniforms={skyUniforms}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>

      {/* Starfield */}
      <Stars radius={130} depth={55} count={2600} factor={3.4} fade speed={0.35} />

      {/* Luminous Moon */}
      <group position={[28, 34, -72]}>
        <mesh>
          <sphereGeometry args={[3.4, 32, 32]} />
          <meshStandardMaterial
            color="#fff2cf"
            emissive="#ffe2a8"
            emissiveIntensity={1.9}
            roughness={0.5}
          />
        </mesh>
        {/* Soft atmospheric moon halo */}
        <sprite scale={[18, 18, 1]}>
          <spriteMaterial
            map={glowTex}
            color="#ffdca8"
            transparent
            opacity={0.45}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </sprite>
        <sprite scale={[32, 32, 1]}>
          <spriteMaterial
            map={glowTex}
            color="#a980e8"
            transparent
            opacity={0.22}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </sprite>
      </group>

      {/* Soft drifting pastel sky clouds */}
      <group ref={cloudsRef}>
        {[
          { pos: [-38, 22, -45] as [number, number, number], s: 1.3, color: '#462c63' },
          { pos: [12, 25, -55] as [number, number, number], s: 1.5, color: '#4f316d' },
          { pos: [48, 21, -30] as [number, number, number], s: 1.2, color: '#492e64' },
          { pos: [-45, 20, 15] as [number, number, number], s: 1.4, color: '#3b2454' },
        ].map((cloud, idx) => (
          <group key={idx} position={cloud.pos} scale={cloud.s}>
            <mesh position={[0, 0, 0]}>
              <sphereGeometry args={[3.2, 14, 12]} />
              <meshBasicMaterial color={cloud.color} transparent opacity={0.32} />
            </mesh>
            <mesh position={[2.8, -0.4, 0.3]}>
              <sphereGeometry args={[2.4, 12, 10]} />
              <meshBasicMaterial color={cloud.color} transparent opacity={0.28} />
            </mesh>
            <mesh position={[-2.6, -0.5, -0.2]}>
              <sphereGeometry args={[2.2, 12, 10]} />
              <meshBasicMaterial color={cloud.color} transparent opacity={0.28} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  )
}
