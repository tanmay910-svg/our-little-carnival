import { useMemo } from 'react'
import { getStripedTexture } from '../utils/proceduralTextures'
import { MarqueeSign, ParkBench } from '../utils/CarnivalProps'
import { OrnamentalLamp, StringLights } from '../lighting/CarnivalLighting'
import { FlowerBed, StylizedTree } from '../vegetation/CarnivalVegetation'

function CafeUmbrellaTable({ position }: { position: [number, number, number] }) {
  const canopyTex = useMemo(() => getStripedTexture('#f7b48b', '#fff3e2', 10), [])
  return (
    <group position={position}>
      <mesh position={[0, 0.42, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.14, 0.84, 10]} />
        <meshStandardMaterial color="#4b325c" metalness={0.45} />
      </mesh>
      <mesh position={[0, 0.84, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.78, 0.78, 0.07, 18]} />
        <meshStandardMaterial color="#ffe7cf" roughness={0.5} />
      </mesh>
      {/* Glowing table lantern */}
      <mesh position={[0, 0.98, 0]}>
        <cylinderGeometry args={[0.08, 0.1, 0.2, 8]} />
        <meshStandardMaterial color="#ffd59b" emissive="#ffb457" emissiveIntensity={1.6} />
      </mesh>
      {/* Umbrella */}
      <mesh position={[0, 1.75, 0]}>
        <cylinderGeometry args={[0.035, 0.035, 1.85, 8]} />
        <meshStandardMaterial color="#ffd59b" metalness={0.5} />
      </mesh>
      <mesh position={[0, 2.55, 0]} castShadow>
        <coneGeometry args={[1.45, 0.6, 12]} />
        <meshStandardMaterial map={canopyTex} roughness={0.65} />
      </mesh>
    </group>
  )
}

function FoodStall({
  position,
  title,
  subtitle,
  stripeColor,
}: {
  position: [number, number, number]
  title: string
  subtitle: string
  stripeColor: string
}) {
  const tex = useMemo(() => getStripedTexture(stripeColor, '#fff4e3', 10), [stripeColor])

  return (
    <group position={position} rotation={[0, Math.PI, 0]}>
      <mesh position={[0, 0.6, 0.2]} castShadow receiveShadow>
        <boxGeometry args={[4.2, 1.2, 1.5]} />
        <meshStandardMaterial color="#613d5d" roughness={0.72} />
      </mesh>
      <mesh position={[0, 1.24, 0.28]}>
        <boxGeometry args={[4.4, 0.12, 1.65]} />
        <meshStandardMaterial color="#f0c898" roughness={0.5} />
      </mesh>
      <mesh position={[0, 1.8, -0.95]} castShadow>
        <boxGeometry args={[4.2, 3.2, 0.25]} />
        <meshStandardMaterial color="#42264f" roughness={0.8} />
      </mesh>
      {[-1.9, 1.9].map((x) => (
        <mesh key={x} position={[x, 2.2, 0.85]} castShadow>
          <cylinderGeometry args={[0.07, 0.08, 2.2, 10]} />
          <meshStandardMaterial color="#ffd59b" metalness={0.4} />
        </mesh>
      ))}
      <mesh position={[0, 3.35, 0]} rotation={[0.16, 0, 0]} castShadow>
        <boxGeometry args={[4.7, 0.18, 2.7]} />
        <meshStandardMaterial map={tex} roughness={0.62} />
      </mesh>
      <MarqueeSign
        title={title}
        subtitle={subtitle}
        position={[0, 3.85, 1.05]}
        width={3.4}
        height={0.9}
        accentColor="#ffd59b"
      />
    </group>
  )
}

export function FoodAvenueZone() {
  return (
    <group>
      <FoodStall
        position={[-22.0, 0, 33.0]}
        title="STARLIGHT CRÊPES"
        subtitle="WARM CHURROS & BERRIES"
        stripeColor="#f29a78"
      />
      <FoodStall
        position={[-33.0, 0, 33.0]}
        title="MOONLIT BOBA"
        subtitle="PASTEL MILK TEA & LEMONADE"
        stripeColor="#c78de0"
      />

      {/* Pastel Gelato Cart */}
      <group position={[-42.5, 0, 26.0]} rotation={[0, 0.55, 0]}>
        <mesh position={[0, 0.65, 0]} castShadow>
          <boxGeometry args={[2.0, 1.0, 1.2]} />
          <meshStandardMaterial color="#a672ba" roughness={0.68} />
        </mesh>
        <mesh position={[0, 2.55, 0]} castShadow>
          <coneGeometry args={[1.5, 0.6, 12]} />
          <meshStandardMaterial color="#9ce2d0" roughness={0.6} />
        </mesh>
        <MarqueeSign
          title="LAVENDER GELATO"
          position={[0, 0.72, 0.64]}
          width={1.5}
          height={0.44}
          accentColor="#ffd59b"
        />
      </group>

      {/* Bistro tables & Rest Bench */}
      <CafeUmbrellaTable position={[-25.0, 0, 22.8]} />
      <CafeUmbrellaTable position={[-35.5, 0, 22.8]} />
      <ParkBench position={[-30.0, 0, 25.0]} rotationY={0} />

      <FlowerBed position={[-17.5, 0, 31.5]} radius={1.2} glowIntensity={0.6} />
      <FlowerBed position={[-39.5, 0, 32.0]} radius={1.2} glowIntensity={0.6} />
      <StylizedTree position={[-45.0, 0, 34.0]} scale={1.15} variant="blossom" />

      <OrnamentalLamp position={[-20.0, 0, 21.5]} withPointLight color="#ffd69b" />
      <OrnamentalLamp position={[-30.0, 0, 21.5]} color="#ffd69b" />
      <OrnamentalLamp position={[-40.0, 0, 21.5]} withPointLight color="#f5a6d7" />

      <StringLights start={[-20.0, 3.1, 21.5]} end={[-30.0, 3.1, 21.5]} sag={0.45} />
      <StringLights start={[-30.0, 3.1, 21.5]} end={[-40.0, 3.1, 21.5]} sag={0.45} />
    </group>
  )
}
