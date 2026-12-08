import * as THREE from 'three'
import type { WorldCollider } from '../../types/game'

export const WORLD_BOUNDS = {
  minX: -60,
  maxX: 64,
  minZ: -54,
  maxZ: 45,
}

export const WORLD_COLLIDERS: WorldCollider[] = [
  // Grand Entrance Arch pillars (archway opening at x = -4.5 .. +4.5, z = 22)
  { type: 'circle', id: 'entrance-pillar-l', x: -4.8, z: 22, radius: 0.75 },
  { type: 'circle', id: 'entrance-pillar-r', x: 4.8, z: 22, radius: 0.75 },
  // Ticket kiosk & welcome board
  { type: 'box', id: 'ticket-kiosk', minX: -8.2, maxX: -4.4, minZ: 25.0, maxZ: 28.2 },
  { type: 'box', id: 'welcome-easel', minX: 4.5, maxX: 6.5, minZ: 24.4, maxZ: 26.2 },

  // Central Plaza Starlight Fountain (center [0, 0, 2])
  { type: 'circle', id: 'plaza-fountain', x: 0, z: 2, radius: 2.9 },
  // 4 Plaza benches
  { type: 'circle', id: 'plaza-bench-ne', x: 4.8, z: -2.8, radius: 0.9 },
  { type: 'circle', id: 'plaza-bench-nw', x: -4.8, z: -2.8, radius: 0.9 },
  { type: 'circle', id: 'plaza-bench-se', x: 4.8, z: 6.8, radius: 0.9 },
  { type: 'circle', id: 'plaza-bench-sw', x: -4.8, z: 6.8, radius: 0.9 },
  // Cotton candy cart in plaza SE
  { type: 'circle', id: 'cotton-candy-cart', x: 8.2, z: 7.8, radius: 1.3 },

  // Sky District - Ferris Wheel support towers & boarding kiosk (wheel center [0, 0, -37])
  { type: 'box', id: 'ferris-leg-l', minX: -4.5, maxX: -2.4, minZ: -39.2, maxZ: -34.8 },
  { type: 'box', id: 'ferris-leg-r', minX: 2.4, maxX: 4.5, minZ: -39.2, maxZ: -34.8 },
  { type: 'box', id: 'ferris-kiosk', minX: -5.8, maxX: -3.2, minZ: -32.2, maxZ: -29.8 },
  { type: 'circle', id: 'sky-bench-w', x: -7.5, z: -28.0, radius: 0.9 },
  { type: 'circle', id: 'sky-bench-e', x: 7.5, z: -28.0, radius: 0.9 },

  // Games Street - 6 playable booths + Prize Booth + High Striker
  { type: 'box', id: 'stall-ring-toss', minX: -25.4, maxX: -20.6, minZ: -12.6, maxZ: -8.6 },
  { type: 'box', id: 'stall-balloon-pop', minX: -36.4, maxX: -31.6, minZ: -12.6, maxZ: -8.6 },
  { type: 'box', id: 'stall-basketball', minX: -48.4, maxX: -43.6, minZ: -12.6, maxZ: -8.6 },
  { type: 'box', id: 'stall-duck-pond', minX: -54.5, maxX: -50.2, minZ: -2.6, maxZ: 2.6 },
  { type: 'box', id: 'stall-prize-booth', minX: -25.4, maxX: -20.6, minZ: 8.6, maxZ: 12.6 },
  { type: 'box', id: 'stall-whack-mole', minX: -36.4, maxX: -31.6, minZ: 8.6, maxZ: 12.6 },
  { type: 'box', id: 'stall-beanbag', minX: -48.4, maxX: -43.6, minZ: 8.6, maxZ: 12.6 },
  { type: 'circle', id: 'high-striker', x: -16.5, z: -6.5, radius: 0.95 },

  // Food & Refreshment Avenue (SW district x: -48..-14, z: 18..42)
  { type: 'box', id: 'food-crepes', minX: -24.5, maxX: -19.5, minZ: 31.2, maxZ: 35.0 },
  { type: 'box', id: 'food-boba', minX: -35.5, maxX: -30.5, minZ: 31.2, maxZ: 35.0 },
  { type: 'circle', id: 'food-gelato-cart', x: -42.5, z: 26.0, radius: 1.4 },
  { type: 'circle', id: 'food-table-1', x: -25.0, z: 22.8, radius: 1.0 },
  { type: 'circle', id: 'food-table-2', x: -35.5, z: 22.8, radius: 1.0 },
  { type: 'circle', id: 'food-bench', x: -30.0, z: 25.0, radius: 0.9 },

  // Fantasy Fountain District (Carousel [22, 7] & Grand Fantasy Fountain [26, -6.5])
  { type: 'circle', id: 'carousel-deck', x: 22, z: 7, radius: 4.15 },
  { type: 'circle', id: 'fantasy-fountain', x: 26, z: -6.5, radius: 2.75 },
  { type: 'circle', id: 'fantasy-bench-1', x: 17, z: -5.0, radius: 0.9 },

  // Romantic Rose Garden (x: 36..62, z: -16..18)
  { type: 'circle', id: 'rose-arch-pillar-n', x: 36, z: -0.4, radius: 0.65 },
  { type: 'circle', id: 'rose-arch-pillar-s', x: 36, z: 4.4, radius: 0.65 },
  { type: 'circle', id: 'rose-heart-fountain', x: 49, z: 2.0, radius: 2.2 },
  { type: 'circle', id: 'rose-gazebo-bench', x: 52.5, z: 7.2, radius: 0.9 },

  // Moonlight Riverside Walk (SE water lagoon split left & right of walkable bridge at x: 30..34)
  { type: 'box', id: 'canal-water-west', minX: 19.0, maxX: 29.4, minZ: 26.2, maxZ: 32.8 },
  { type: 'box', id: 'canal-water-east', minX: 34.6, maxX: 52.0, minZ: 26.2, maxZ: 32.8 },
  { type: 'circle', id: 'moonlight-bench', x: 24.0, z: 21.0, radius: 0.9 },

  // Whisper Grove Hidden Area (NW)
  { type: 'circle', id: 'whisper-willow-tree', x: -38.0, z: -36.0, radius: 1.55 },
  { type: 'circle', id: 'whisper-overlook-bench', x: -30.0, z: -30.0, radius: 0.9 },

  // Secret Garden Moon Gate pillars (gate at [46.25, 0, -24.5])
  { type: 'circle', id: 'moon-gate-l', x: 44.3, z: -24.5, radius: 0.85 },
  { type: 'circle', id: 'moon-gate-r', x: 48.2, z: -24.5, radius: 0.85 },
  // Secret Garden central birthday table ([49, 0, -36]) & flanking fountains
  { type: 'circle', id: 'secret-pedestal', x: 49, z: -36, radius: 1.2 },
  { type: 'circle', id: 'secret-fountain-w', x: 44.4, z: -36, radius: 0.85 },
  { type: 'circle', id: 'secret-fountain-e', x: 53.6, z: -36, radius: 0.85 },
  // Secret Garden gazebo corner posts
  { type: 'circle', id: 'gazebo-post-1', x: 49 + 3.4, z: -36, radius: 0.4 },
  { type: 'circle', id: 'gazebo-post-2', x: 49 - 3.4, z: -36, radius: 0.4 },
  { type: 'circle', id: 'gazebo-post-3', x: 49, z: -36 + 3.4, radius: 0.4 },
  { type: 'circle', id: 'gazebo-post-4', x: 49, z: -36 - 3.4, radius: 0.4 },
]

/**
 * Resolves circle-vs-world-bounds and circle-vs-collider overlaps in-place on XZ.
 */
export function resolveWorldCollision(
  position: THREE.Vector3,
  entityRadius = 0.45,
  secretGardenLocked = false,
): void {
  position.x = THREE.MathUtils.clamp(
    position.x,
    WORLD_BOUNDS.minX + entityRadius,
    WORLD_BOUNDS.maxX - entityRadius,
  )
  position.z = THREE.MathUtils.clamp(
    position.z,
    WORLD_BOUNDS.minZ + entityRadius,
    WORLD_BOUNDS.maxZ - entityRadius,
  )

  if (secretGardenLocked) {
    // Seal Moon Gate opening between pillars until Secret Garden is unlocked
    const dx = position.x - 46.25
    const dz = position.z - -24.5
    const minDist = 1.9 + entityRadius
    const distSq = dx * dx + dz * dz
    if (distSq < minDist * minDist) {
      const dist = Math.sqrt(distSq)
      if (dist > 0.0001) {
        const push = minDist - dist
        position.x += (dx / dist) * push
        position.z += (dz / dist) * push
      } else {
        position.z += minDist
      }
    }
  }

  for (const col of WORLD_COLLIDERS) {
    if (col.type === 'circle') {
      const dx = position.x - col.x
      const dz = position.z - col.z
      const minDist = col.radius + entityRadius
      const distSq = dx * dx + dz * dz
      if (distSq < minDist * minDist) {
        const dist = Math.sqrt(distSq)
        if (dist > 0.0001) {
          const push = minDist - dist
          position.x += (dx / dist) * push
          position.z += (dz / dist) * push
        } else {
          position.z += minDist
        }
      }
    } else {
      const closestX = THREE.MathUtils.clamp(position.x, col.minX, col.maxX)
      const closestZ = THREE.MathUtils.clamp(position.z, col.minZ, col.maxZ)
      const dx = position.x - closestX
      const dz = position.z - closestZ
      const distSq = dx * dx + dz * dz
      if (distSq < entityRadius * entityRadius) {
        const dist = Math.sqrt(distSq)
        if (dist > 0.0001) {
          const push = entityRadius - dist
          position.x += (dx / dist) * push
          position.z += (dz / dist) * push
        } else {
          position.z = col.maxZ + entityRadius
        }
      }
    }
  }
}
