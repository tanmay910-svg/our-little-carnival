import { useEffect, useState } from 'react'
import { CARNIVAL_ZONES } from '../../data/zones'
import { companionPosition, playerPosition } from '../../game/player/playerState'

// World spans roughly X: [-60, 64], Z: [-54, 45]
function mapX(wx: number): number {
  return ((wx - -62) / 130) * 140
}
function mapY(wz: number): number {
  return ((wz - -56) / 104) * 112
}

export function MinimapWidget({
  visitedZones,
  targetPos,
}: {
  visitedZones: string[]
  targetPos: [number, number, number]
}) {
  const [coords, setCoords] = useState({
    px: playerPosition.x,
    pz: playerPosition.z,
    cx: companionPosition.x,
    cz: companionPosition.z,
  })

  useEffect(() => {
    const id = window.setInterval(() => {
      setCoords({
        px: playerPosition.x,
        pz: playerPosition.z,
        cx: companionPosition.x,
        cz: companionPosition.z,
      })
    }, 120)
    return () => window.clearInterval(id)
  }, [])

  const dist = Math.round(Math.hypot(targetPos[0] - coords.px, targetPos[2] - coords.pz))

  return (
    <div className="minimap-card" aria-label="Carnival Minimap">
      <div className="minimap-header">
        <span>PARK MAP</span>
        <span>{dist}m to goal</span>
      </div>
      <svg viewBox="0 0 140 112" className="minimap-svg">
        {/* Path crosshairs */}
        <line x1={mapX(0)} y1={mapY(-40)} x2={mapX(0)} y2={mapY(36)} stroke="#ffffff1c" strokeWidth={2.5} />
        <line x1={mapX(-52)} y1={mapY(0)} x2={mapX(54)} y2={mapY(0)} stroke="#ffffff1c" strokeWidth={2.5} />

        {/* District nodes */}
        {CARNIVAL_ZONES.map((z) => {
          const visited = visitedZones.includes(z.id)
          return (
            <circle
              key={z.id}
              cx={mapX(z.center[0])}
              cy={mapY(z.center[2])}
              r={z.id === 'central-plaza' ? 5.5 : 4}
              fill={visited ? z.accentColor : '#3e2e56'}
              fillOpacity={visited ? 0.55 : 0.45}
              stroke={z.accentColor}
              strokeOpacity={0.75}
              strokeWidth={0.9}
            />
          )
        })}

        {/* Quest target beacon */}
        <circle
          cx={mapX(targetPos[0])}
          cy={mapY(targetPos[2])}
          r={5.5}
          fill="none"
          stroke="#ffd59b"
          strokeWidth={1.4}
          strokeDasharray="2 1.5"
        />

        {/* Tanmay dot */}
        <circle cx={mapX(coords.cx)} cy={mapY(coords.cz)} r={2.4} fill="#9ed6ff" />
        {/* Sonakshi dot */}
        <circle cx={mapX(coords.px)} cy={mapY(coords.pz)} r={3.2} fill="#ff96c8" stroke="#fff" strokeWidth={0.9} />
      </svg>
    </div>
  )
}
