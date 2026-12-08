import { useMemo } from 'react'
import { BIRTHDAY_CONFIG } from '../../../data/birthdayConfig'
import { getStripedTexture } from '../utils/proceduralTextures'
import { MarqueeSign, PennantGarland } from '../utils/CarnivalProps'
import { OrnamentalLamp, StringLights } from '../lighting/CarnivalLighting'
import { FlowerBed, TopiaryBush } from '../vegetation/CarnivalVegetation'

export function GrandEntranceZone() {
  const awningTex = useMemo(() => getStripedTexture('#e695c5', '#fff2df', 10), [])
  const signs = BIRTHDAY_CONFIG.personalizedSigns

  return (
    <group position={[0, 0, 5]}>
      {/* Grand Illuminated Entrance Arch at z = 22 (wide opening so plaza & Ferris wheel remain visible!) */}
      <group position={[0, 0, 17]}>
        {/* Twin ornamental pillars */}
        {[-4.8, 4.8].map((x) => (
          <group key={x} position={[x, 0, 0]}>
            <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.2, 0.7, 1.2]} />
              <meshStandardMaterial color="#4e3566" roughness={0.7} />
            </mesh>
            <mesh position={[0, 2.0, 0]} castShadow>
              <cylinderGeometry args={[0.28, 0.36, 2.8, 14]} />
              <meshStandardMaterial color="#b983c7" metalness={0.35} roughness={0.45} />
            </mesh>
            {/* Golden rings */}
            <mesh position={[0, 0.9, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.35, 0.05, 8, 20]} />
              <meshStandardMaterial color="#ffd59b" metalness={0.5} roughness={0.35} />
            </mesh>
            <mesh position={[0, 3.35, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.34, 0.05, 8, 20]} />
              <meshStandardMaterial color="#ffd59b" metalness={0.5} roughness={0.35} />
            </mesh>
            {/* Pillar finial lantern */}
            <mesh position={[0, 3.78, 0]}>
              <sphereGeometry args={[0.33, 16, 16]} />
              <meshStandardMaterial
                color="#ffe0ab"
                emissive="#ffbd6b"
                emissiveIntensity={2.0}
              />
            </mesh>
          </group>
        ))}

        {/* Sweeping curved upper arch */}
        <mesh position={[0, 3.25, 0]}>
          <torusGeometry args={[4.8, 0.22, 12, 48, Math.PI]} />
          <meshStandardMaterial color="#9e67b2" metalness={0.35} roughness={0.45} />
        </mesh>
        {/* Inner golden trim arch */}
        <mesh position={[0, 3.25, 0]}>
          <torusGeometry args={[4.48, 0.075, 8, 48, Math.PI]} />
          <meshStandardMaterial
            color="#ffd59b"
            emissive="#ffb663"
            emissiveIntensity={1.2}
          />
        </mesh>

        {/* Center star/octahedron finial */}
        <mesh position={[0, 8.2, 0]}>
          <octahedronGeometry args={[0.48]} />
          <meshStandardMaterial
            color="#ffe0ab"
            emissive="#ffc16e"
            emissiveIntensity={2.2}
          />
        </mesh>

        {/* Welcome Marquee Sign suspended cleanly on the arch */}
        <MarqueeSign
          title={signs.entranceArchTitle}
          subtitle={signs.entranceArchSubtitle}
          position={[0, 5.75, 0.12]}
          width={5.4}
          height={1.35}
          accentColor="#ffd59b"
        />
        {/* Back face so it looks finished from inside the plaza too */}
        <MarqueeSign
          title="ENJOY THE NIGHT"
          subtitle="FOLLOW THE LIGHTS ♡"
          position={[0, 5.75, -0.12]}
          rotation={[0, Math.PI, 0]}
          width={5.4}
          height={1.35}
          accentColor="#f5a6d7"
        />

        <pointLight position={[0, 5.2, 1.5]} color="#f2b8ff" intensity={14} distance={16} />
      </group>

      {/* Ticket Booth Kiosk on West side of forecourt */}
      <group position={[-6, 0, 21.3]} rotation={[0, 0.45, 0]}>
        <mesh position={[0, 1.35, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.5, 2.7, 2.1]} />
          <meshStandardMaterial color="#583a6e" roughness={0.75} />
        </mesh>
        {/* Warm lit window */}
        <mesh position={[0, 1.45, 1.07]}>
          <planeGeometry args={[1.6, 0.85]} />
          <meshStandardMaterial
            color="#ffe5b4"
            emissive="#ffca7a"
            emissiveIntensity={1.1}
          />
        </mesh>
        {/* Counter ledge */}
        <mesh position={[0, 0.96, 1.18]} castShadow>
          <boxGeometry args={[1.9, 0.12, 0.35]} />
          <meshStandardMaterial color="#d8a274" roughness={0.65} />
        </mesh>
        {/* Striped carnival roof aligned squarely */}
        <mesh position={[0, 3.25, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[2.05, 1.1, 4]} />
          <meshStandardMaterial map={awningTex} roughness={0.7} />
        </mesh>
        <MarqueeSign
          title="TICKETS"
          subtitle="ADMIT TWO ♡"
          position={[0, 2.28, 1.1]}
          width={1.9}
          height={0.56}
        />
      </group>

      {/* Welcome Easel on East side */}
      <group position={[5.2, 0, 20.5]} rotation={[0, -0.5, 0]}>
        <mesh position={[0, 1.05, 0]} castShadow>
          <boxGeometry args={[0.14, 2.1, 0.14]} />
          <meshStandardMaterial color="#5c3d59" roughness={0.8} />
        </mesh>
        <MarqueeSign
          title={signs.welcomeEaselTitle}
          subtitle={signs.welcomeEaselSubtitle}
          position={[0, 1.55, 0.1]}
          width={2.1}
          height={0.78}
          accentColor="#f5a6d7"
        />
      </group>

      {/* Decorative topiaries, flower beds & forecourt lamps */}
      <TopiaryBush position={[-3.8, 0, 25.5]} potted />
      <TopiaryBush position={[3.8, 0, 25.5]} potted />
      <FlowerBed position={[-5.4, 0, 14.5]} radius={1.25} />
      <FlowerBed position={[5.4, 0, 14.5]} radius={1.25} />

      <OrnamentalLamp position={[-3.6, 0, 25]} withPointLight />
      <OrnamentalLamp position={[3.6, 0, 25]} withPointLight />
      <OrnamentalLamp position={[-4.0, 0, 13.5]} />
      <OrnamentalLamp position={[4.0, 0, 13.5]} />

      <StringLights start={[-3.6, 3.1, 25]} end={[-4.8, 3.4, 17]} sag={0.45} />
      <StringLights start={[3.6, 3.1, 25]} end={[4.8, 3.4, 17]} sag={0.45} />
      <PennantGarland start={[-4.8, 3.3, 17]} end={[4.8, 3.3, 17]} sag={0.4} flagCount={12} />
    </group>
  )
}
