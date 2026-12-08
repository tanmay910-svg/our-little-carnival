import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useGameStore } from '../../store/gameStore'
import { playSfx } from '../../systems/audio/sfx'
import { getGlowTexture } from './utils/proceduralTextures'

const BURST_COUNT = 3
const PARTICLES_PER_BURST = 32
const CONFETTI_COUNT = 70

export function FinaleFireworks() {
  const finalePhase = useGameStore((s) => s.finalePhase)
  const cakeCandlesLit = useGameStore((s) => s.cakeCandlesLit)
  const glowTex = useMemo(() => getGlowTexture(), [])

  const burstMatRefs = useRef<Array<THREE.PointsMaterial | null>>([])

  const bursts = useMemo(
    () =>
      [
        { center: [44.6, 5.4, -39.5] as [number, number, number], color: '#f7a6d7', phaseOffset: 0 },
        { center: [53.2, 6.0, -38.5] as [number, number, number], color: '#ffd59b', phaseOffset: 0.8 },
        { center: [49.0, 6.6, -40.6] as [number, number, number], color: '#c79cf5', phaseOffset: 1.6 },
      ].map((b) => {
        const dirs = new Float32Array(PARTICLES_PER_BURST * 3)
        const pos = new Float32Array(PARTICLES_PER_BURST * 3)
        for (let i = 0; i < PARTICLES_PER_BURST; i++) {
          const theta = (i / PARTICLES_PER_BURST) * Math.PI * 2
          const phi = Math.acos(1 - 2 * (((i * 7) % PARTICLES_PER_BURST) / PARTICLES_PER_BURST))
          const speed = 1.8 + (i % 4) * 0.65
          dirs[i * 3] = Math.sin(phi) * Math.cos(theta) * speed
          dirs[i * 3 + 1] = Math.cos(phi) * speed
          dirs[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * speed
        }
        const geom = new THREE.BufferGeometry()
        geom.setAttribute('position', new THREE.BufferAttribute(pos, 3))
        return { ...b, dirs, geom }
      }),
    [],
  )

  const confetti = useMemo(() => {
    const arr = new Float32Array(CONFETTI_COUNT * 3)
    const base = new Float32Array(CONFETTI_COUNT * 3)
    for (let i = 0; i < CONFETTI_COUNT; i++) {
      const a = (i / CONFETTI_COUNT) * Math.PI * 2 * 3
      const r = 1.2 + (i % 7) * 0.65
      const x = 49 + Math.cos(a) * r
      const y = 1 + (i % 10) * 0.75
      const z = -36 + Math.sin(a) * r
      arr[i * 3] = x
      arr[i * 3 + 1] = y
      arr[i * 3 + 2] = z
      base[i * 3] = x
      base[i * 3 + 1] = y
      base[i * 3 + 2] = z
    }
    const geom = new THREE.BufferGeometry()
    geom.setAttribute('position', new THREE.BufferAttribute(arr, 3))
    return { base, geom }
  }, [])

  const showFullShow =
    finalePhase === 'celebrating' || finalePhase === 'hugging' || finalePhase === 'letter'

  useEffect(() => {
    if (finalePhase !== 'celebrating' && finalePhase !== 'hugging') return
    const t1 = window.setTimeout(() => playSfx('firework'), 450)
    const t2 = window.setTimeout(() => playSfx('firework'), 1550)
    return () => {
      window.clearTimeout(t1)
      window.clearTimeout(t2)
    }
  }, [finalePhase])

  useFrame(({ clock }) => {
    const t = clock.elapsedTime

    if (showFullShow) {
      for (let b = 0; b < BURST_COUNT; b++) {
        const data = bursts[b]
        const cycle = (t + data.phaseOffset) % 2.4
        const progress = cycle / 2.4
        const posAttr = data.geom.getAttribute('position') as THREE.BufferAttribute
        const mat = burstMatRefs.current[b]
        if (mat) {
          mat.opacity = Math.max(0, 1 - progress * 1.1)
        }

        for (let i = 0; i < PARTICLES_PER_BURST; i++) {
          const i3 = i * 3
          posAttr.array[i3] = data.center[0] + data.dirs[i3] * cycle * 1.35
          posAttr.array[i3 + 1] =
            data.center[1] + data.dirs[i3 + 1] * cycle * 1.35 - 0.85 * cycle * cycle
          posAttr.array[i3 + 2] = data.center[2] + data.dirs[i3 + 2] * cycle * 1.35
        }
        posAttr.needsUpdate = true
      }
    }

    if (showFullShow || cakeCandlesLit) {
      const posAttr = confetti.geom.getAttribute('position') as THREE.BufferAttribute
      for (let i = 0; i < CONFETTI_COUNT; i++) {
        const i3 = i * 3
        const fallOffset = (t * 1.15 + i * 0.35) % 8.0
        posAttr.array[i3] = confetti.base[i3] + Math.sin(t * 1.8 + i) * 0.35
        posAttr.array[i3 + 1] = 8.5 - fallOffset
        posAttr.array[i3 + 2] = confetti.base[i3 + 2] + Math.cos(t * 1.5 + i) * 0.35
      }
      posAttr.needsUpdate = true
    }
  })

  if (!showFullShow && !cakeCandlesLit) return null

  return (
    <group>
      {showFullShow &&
        bursts.map((b, idx) => (
          <points key={idx} geometry={b.geom}>
            <pointsMaterial
              ref={(el) => {
                burstMatRefs.current[idx] = el
              }}
              map={glowTex}
              color={b.color}
              size={0.62}
              transparent
              opacity={0.9}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </points>
        ))}

      <points geometry={confetti.geom}>
        <pointsMaterial
          map={glowTex}
          color={showFullShow ? '#ffd9a8' : '#f7b6e3'}
          size={showFullShow ? 0.38 : 0.25}
          transparent
          opacity={showFullShow ? 0.9 : 0.55}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  )
}
