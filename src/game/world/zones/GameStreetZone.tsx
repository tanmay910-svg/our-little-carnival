import { useMemo } from 'react'
import { getStripedTexture } from '../utils/proceduralTextures'
import { MarqueeSign, PennantGarland } from '../utils/CarnivalProps'
import { OrnamentalLamp, StringLights } from '../lighting/CarnivalLighting'

function CarnivalBoothShell({
  position,
  rotationY = 0,
  title,
  subtitle,
  stripeA,
  stripeB,
  accentColor,
  children,
}: {
  position: [number, number, number]
  rotationY?: number
  title: string
  subtitle: string
  stripeA: string
  stripeB: string
  accentColor: string
  children?: React.ReactNode
}) {
  const awningTex = useMemo(() => getStripedTexture(stripeA, stripeB, 10), [stripeA, stripeB])

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Base counter */}
      <mesh position={[0, 0.55, 0.35]} castShadow receiveShadow>
        <boxGeometry args={[4.4, 1.1, 1.5]} />
        <meshStandardMaterial color="#593a67" roughness={0.75} />
      </mesh>
      {/* Counter top ledge */}
      <mesh position={[0, 1.14, 0.42]} castShadow>
        <boxGeometry args={[4.6, 0.12, 1.65]} />
        <meshStandardMaterial color="#e6ba8a" roughness={0.6} />
      </mesh>
      {/* Decorative front skirt */}
      <mesh position={[0, 0.55, 1.13]}>
        <boxGeometry args={[4.2, 0.9, 0.06]} />
        <meshStandardMaterial map={awningTex} roughness={0.7} />
      </mesh>

      {/* Rear booth wall & shelf */}
      <mesh position={[0, 1.7, -1.1]} castShadow receiveShadow>
        <boxGeometry args={[4.4, 3.4, 0.25]} />
        <meshStandardMaterial color="#3c244f" roughness={0.8} />
      </mesh>
      <mesh position={[0, 1.55, -0.82]}>
        <boxGeometry args={[3.9, 0.12, 0.45]} />
        <meshStandardMaterial color="#8d5d8c" roughness={0.7} />
      </mesh>

      {/* Corner awning pillars */}
      {[-2.05, 2.05].map((x) => (
        <mesh key={x} position={[x, 2.1, 0.95]} castShadow>
          <cylinderGeometry args={[0.075, 0.085, 2.2, 10]} />
          <meshStandardMaterial color="#ffd59b" metalness={0.45} roughness={0.35} />
        </mesh>
      ))}

      {/* Sloped striped canopy */}
      <mesh position={[0, 3.35, -0.05]} rotation={[0.18, 0, 0]} castShadow>
        <boxGeometry args={[4.9, 0.18, 2.85]} />
        <meshStandardMaterial map={awningTex} roughness={0.65} />
      </mesh>
      {/* Canopy trim bulbs */}
      {[-2.0, -1.2, -0.4, 0.4, 1.2, 2.0].map((x, idx) => (
        <mesh key={idx} position={[x, 3.12, 1.32]}>
          <sphereGeometry args={[0.065, 8, 8]} />
          <meshStandardMaterial
            color="#ffe5aa"
            emissive="#ffbd66"
            emissiveIntensity={2.0}
          />
        </mesh>
      ))}

      {/* Header Marquee */}
      <MarqueeSign
        title={title}
        subtitle={subtitle}
        position={[0, 3.88, 1.15]}
        width={3.6}
        height={0.95}
        accentColor={accentColor}
      />

      {children}
    </group>
  )
}

function HighStriker({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Base */}
      <mesh position={[0, 0.25, 0]} castShadow>
        <cylinderGeometry args={[0.75, 0.88, 0.5, 16]} />
        <meshStandardMaterial color="#58386d" roughness={0.7} />
      </mesh>
      {/* Lever pad */}
      <mesh position={[0, 0.55, 0.45]}>
        <boxGeometry args={[0.55, 0.14, 0.55]} />
        <meshStandardMaterial color="#f598cc" roughness={0.5} />
      </mesh>
      {/* Tower post */}
      <mesh position={[0, 2.55, -0.15]} castShadow>
        <boxGeometry args={[0.35, 4.4, 0.2]} />
        <meshStandardMaterial color="#ffd59b" roughness={0.55} />
      </mesh>
      {/* Glowing meter bar */}
      <mesh position={[0, 2.4, -0.02]}>
        <boxGeometry args={[0.14, 3.6, 0.06]} />
        <meshStandardMaterial
          color="#f7a6dc"
          emissive="#ef68b9"
          emissiveIntensity={1.2}
        />
      </mesh>
      {/* Top Bell */}
      <mesh position={[0, 4.88, -0.15]}>
        <sphereGeometry args={[0.3, 16, 16]} />
        <meshStandardMaterial
          color="#ffe19e"
          emissive="#ffba5c"
          emissiveIntensity={1.6}
          metalness={0.6}
        />
      </mesh>
    </group>
  )
}

export function GameStreetZone() {
  const bottlePositions = useMemo(
    () => [
      [-1.0, 1.32, 0.35],
      [-0.75, 1.32, 0.35],
      [-0.5, 1.32, 0.35],
      [-0.87, 1.62, 0.35],
      [-0.62, 1.62, 0.35],
      [-0.75, 1.92, 0.35],
      [0.65, 1.32, 0.35],
      [0.9, 1.32, 0.35],
      [1.15, 1.32, 0.35],
      [0.77, 1.62, 0.35],
      [1.02, 1.62, 0.35],
      [0.9, 1.92, 0.35],
    ],
    [],
  )

  const balloonColors = ['#f598cc', '#c79cf5', '#ffd594', '#9be2cf', '#ffafc8']

  return (
    <group>
      {/* North Row: Booth 1 — Ring Toss */}
      <CarnivalBoothShell
        position={[-23.0, 0, -10.5]}
        rotationY={0}
        title="RING TOSS"
        subtitle="BOTTLE PYRAMIDS 🎯"
        stripeA="#e887be"
        stripeB="#fff1df"
        accentColor="#f5a6d7"
      >
        {bottlePositions.map((pos, idx) => (
          <mesh key={idx} position={pos as [number, number, number]}>
            <cylinderGeometry args={[0.06, 0.085, 0.28, 10]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? '#9de2d0' : '#f5a6d7'}
              emissive={idx % 2 === 0 ? '#6ad4bc' : '#e576b8'}
              emissiveIntensity={0.7}
              roughness={0.2}
            />
          </mesh>
        ))}
        {[-0.25, 0.05, 0.32].map((x, idx) => (
          <mesh key={idx} position={[x, 1.24, 0.72]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.14, 0.025, 8, 18]} />
            <meshStandardMaterial color={idx === 1 ? '#ffd59b' : '#f598cc'} />
          </mesh>
        ))}
      </CarnivalBoothShell>

      {/* North Row: Booth 2 — Balloon Pop */}
      <CarnivalBoothShell
        position={[-34.0, 0, -10.5]}
        rotationY={0}
        title="BALLOON POP"
        subtitle="STAR DART WALL 🎈"
        stripeA="#9f82db"
        stripeB="#ffeec9"
        accentColor="#d5b3ff"
      >
        {Array.from({ length: 12 }).map((_, i) => {
          const col = i % 4
          const row = Math.floor(i / 4)
          return (
            <mesh
              key={i}
              position={[-1.2 + col * 0.8, 1.55 + row * 0.55, -0.82]}
              scale={[1, 1.2, 0.9]}
            >
              <sphereGeometry args={[0.2, 12, 12]} />
              <meshStandardMaterial
                color={balloonColors[i % balloonColors.length]}
                emissive={balloonColors[i % balloonColors.length]}
                emissiveIntensity={0.4}
                roughness={0.22}
              />
            </mesh>
          )
        })}
      </CarnivalBoothShell>

      {/* North Row: Booth 3 — Basketball Challenge */}
      <CarnivalBoothShell
        position={[-46.0, 0, -10.5]}
        rotationY={0}
        title="HOOP SHOT"
        subtitle="BASKETBALL CHALLENGE 🏀"
        stripeA="#f29b5e"
        stripeB="#fff2dc"
        accentColor="#ffb570"
      >
        <mesh position={[0, 2.35, -0.82]}>
          <boxGeometry args={[1.65, 1.05, 0.08]} />
          <meshStandardMaterial color="#fff3e6" roughness={0.4} />
        </mesh>
        <mesh position={[0, 2.15, -0.45]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.32, 0.04, 8, 22]} />
          <meshStandardMaterial color="#ff7740" emissive="#ff5e2b" emissiveIntensity={0.85} />
        </mesh>
        {[-0.75, 0, 0.75].map((x, idx) => (
          <mesh key={idx} position={[x, 1.38, 0.45]} castShadow>
            <sphereGeometry args={[0.18, 12, 12]} />
            <meshStandardMaterial color="#ef7e3b" roughness={0.65} />
          </mesh>
        ))}
      </CarnivalBoothShell>

      {/* West End: Booth 4 — Lucky Duck Pond */}
      <CarnivalBoothShell
        position={[-52.2, 0, 0]}
        rotationY={Math.PI / 2}
        title="DUCK POND"
        subtitle="PICK A LUCKY DUCK 🦆"
        stripeA="#69bfd8"
        stripeB="#fff3de"
        accentColor="#8ee3f5"
      >
        <mesh position={[0, 1.24, 0.28]}>
          <cylinderGeometry args={[1.35, 1.35, 0.14, 24]} />
          <meshStandardMaterial color="#4bb9e8" emissive="#2a82b5" emissiveIntensity={0.45} roughness={0.2} />
        </mesh>
        {[-0.65, 0.05, 0.7].map((x, idx) => (
          <mesh key={idx} position={[x, 1.4, 0.25 + (idx % 2) * 0.25]}>
            <sphereGeometry args={[0.15, 10, 10]} />
            <meshStandardMaterial color={idx === 1 ? '#ffd859' : '#ffe88a'} emissive="#ffb830" emissiveIntensity={0.35} />
          </mesh>
        ))}
      </CarnivalBoothShell>

      {/* South Row: Booth 5 — Prize Redemption Booth */}
      <CarnivalBoothShell
        position={[-23.0, 0, 10.5]}
        rotationY={Math.PI}
        title="PRIZE BOOTH"
        subtitle="REDEEM TICKETS ♡"
        stripeA="#7dc8b8"
        stripeB="#fff2dc"
        accentColor="#9ce2d0"
      >
        {[-1.2, -0.4, 0.4, 1.2].map((x, idx) => (
          <group key={idx} position={[x, 1.8, -0.78]}>
            <mesh>
              <cylinderGeometry args={[0.22, 0.22, 0.06, 16]} />
              <meshStandardMaterial color="#ffd59b" emissive="#ffb85e" emissiveIntensity={0.6} />
            </mesh>
            <mesh position={[0, 0, 0.04]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.1, 0.1, 0.04, 14]} />
              <meshStandardMaterial color="#f57db8" />
            </mesh>
          </group>
        ))}
        {[-0.9, 0.9].map((x, idx) => (
          <group key={idx} position={[x, 1.38, 0.35]}>
            <mesh>
              <sphereGeometry args={[0.2, 12, 12]} />
              <meshStandardMaterial color={idx === 0 ? '#f4a6d7' : '#c7a4f7'} roughness={0.9} />
            </mesh>
            <mesh position={[0, 0.24, 0]}>
              <sphereGeometry args={[0.15, 12, 12]} />
              <meshStandardMaterial color={idx === 0 ? '#f4a6d7' : '#c7a4f7'} roughness={0.9} />
            </mesh>
          </group>
        ))}
      </CarnivalBoothShell>

      {/* South Row: Booth 6 — Starlight Whack-a-Mole */}
      <CarnivalBoothShell
        position={[-34.0, 0, 10.5]}
        rotationY={Math.PI}
        title="WHACK-A-MOLE"
        subtitle="FAST MALLET GAME 🔨"
        stripeA="#ea76a3"
        stripeB="#fff1e2"
        accentColor="#ff96b8"
      >
        {[-0.85, 0, 0.85].map((x, idx) => (
          <group key={idx} position={[x, 1.28, 0.35]}>
            <mesh>
              <cylinderGeometry args={[0.22, 0.26, 0.12, 12]} />
              <meshStandardMaterial color="#3c264e" />
            </mesh>
            {idx === 1 && (
              <mesh position={[0, 0.18, 0]}>
                <sphereGeometry args={[0.16, 12, 12]} />
                <meshStandardMaterial color="#ffd59b" emissive="#ffac59" emissiveIntensity={0.5} />
              </mesh>
            )}
          </group>
        ))}
      </CarnivalBoothShell>

      {/* South Row: Booth 7 — Beanbag Target Toss */}
      <CarnivalBoothShell
        position={[-46.0, 0, 10.5]}
        rotationY={Math.PI}
        title="BEANBAG TOSS"
        subtitle="AIM FOR BULLSEYE 🎪"
        stripeA="#d49e66"
        stripeB="#fff2dc"
        accentColor="#ffd59b"
      >
        <mesh position={[0, 1.65, -0.78]} rotation={[-0.45, 0, 0]}>
          <boxGeometry args={[1.6, 1.1, 0.1]} />
          <meshStandardMaterial color="#7d4a84" roughness={0.6} />
        </mesh>
        <mesh position={[0, 1.72, -0.72]} rotation={[-0.45 + Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.26, 0.26, 0.04, 16]} />
          <meshStandardMaterial color="#ffd59b" emissive="#ffb85e" emissiveIntensity={0.8} />
        </mesh>
      </CarnivalBoothShell>

      {/* High Striker prop */}
      <HighStriker position={[-16.5, 0, -6.5]} />

      {/* Extended Games Street Lamps & Zigzag String Lights */}
      <OrnamentalLamp position={[-16.5, 0, -4.5]} withPointLight color="#ffd89c" />
      <OrnamentalLamp position={[-16.5, 0, 4.5]} color="#ffd89c" />
      <OrnamentalLamp position={[-28.5, 0, -4.8]} withPointLight color="#f5b3e0" />
      <OrnamentalLamp position={[-28.5, 0, 4.8]} color="#f5b3e0" />
      <OrnamentalLamp position={[-41.5, 0, -4.8]} withPointLight color="#9ce2d0" />
      <OrnamentalLamp position={[-41.5, 0, 4.8]} color="#9ce2d0" />

      <StringLights start={[-16.5, 3.1, -4.5]} end={[-28.5, 3.1, 4.8]} sag={0.85} bulbCount={14} />
      <StringLights start={[-16.5, 3.1, 4.5]} end={[-28.5, 3.1, -4.8]} sag={0.85} bulbCount={14} />
      <StringLights start={[-28.5, 3.1, -4.8]} end={[-41.5, 3.1, 4.8]} sag={0.85} bulbCount={14} />
      <StringLights start={[-28.5, 3.1, 4.8]} end={[-41.5, 3.1, -4.8]} sag={0.85} bulbCount={14} />
      <PennantGarland start={[-16.5, 3.0, -4.5]} end={[-16.5, 3.0, 4.5]} sag={0.55} flagCount={10} />
      <PennantGarland start={[-28.5, 3.0, -4.8]} end={[-28.5, 3.0, 4.8]} sag={0.55} flagCount={10} />
      <PennantGarland start={[-41.5, 3.0, -4.8]} end={[-41.5, 3.0, 4.8]} sag={0.55} flagCount={10} />
    </group>
  )
}
