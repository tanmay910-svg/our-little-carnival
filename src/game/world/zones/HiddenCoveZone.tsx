import { MarqueeSign, ParkBench } from '../utils/CarnivalProps'
import { FireflyField, OrnamentalLamp, StringLights } from '../lighting/CarnivalLighting'
import { FlowerBed, StylizedTree } from '../vegetation/CarnivalVegetation'

export function HiddenCoveZone() {
  return (
    <group>
      {/* Ancient Glowing Wishing Willow */}
      <StylizedTree position={[-38.0, 0, -36.0]} scale={1.75} variant="lavender" withFairyStrands />
      <StylizedTree position={[-44.0, 0, -30.5]} scale={1.3} variant="blossom" withFairyStrands />
      <StylizedTree position={[-31.5, 0, -41.0]} scale={1.25} variant="midnight" withFairyStrands />

      {/* Panoramic Viewpoint Bench overlooking the Ferris Wheel */}
      <ParkBench position={[-30.0, 0, -30.0]} rotationY={Math.PI * 0.65} />

      <group position={[-35.0, 0, -29.0]} rotation={[0, 0.3, 0]}>
        <mesh position={[0, 0.85, 0]} castShadow>
          <cylinderGeometry args={[0.06, 0.08, 1.7, 8]} />
          <meshStandardMaterial color="#584775" roughness={0.7} />
        </mesh>
        <MarqueeSign
          title="WHISPER GROVE"
          subtitle="SECRET STARRY OVERLOOK ✦"
          position={[0, 1.5, 0.08]}
          width={2.5}
          height={0.72}
          accentColor="#d9b5ff"
        />
      </group>

      <FlowerBed position={[-40.5, 0, -33.0]} radius={1.35} glowIntensity={0.85} />
      <FlowerBed position={[-34.0, 0, -37.5]} radius={1.25} glowIntensity={0.85} />

      <OrnamentalLamp position={[-27.0, 0, -34.0]} withPointLight color="#d9b5ff" />
      <OrnamentalLamp position={[-34.5, 0, -33.0]} color="#ffd89c" />
      <StringLights start={[-27.0, 3.1, -34.0]} end={[-34.5, 3.1, -33.0]} sag={0.5} />

      <FireflyField center={[-36, 2.2, -34]} spread={[14, 4.5, 14]} count={75} color="#e2c4ff" />
    </group>
  )
}
