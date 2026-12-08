import { useRef } from 'react'
import { useGameStore } from '../../store/gameStore'

export function TouchControls() {
  const showTouchControls = useGameStore((s) => s.showTouchControls)
  const touchSprint = useGameStore((s) => s.touchSprint)
  const setTouchMove = useGameStore((s) => s.setTouchMove)
  const setTouchSprint = useGameStore((s) => s.setTouchSprint)
  const triggerTouchJump = useGameStore((s) => s.triggerTouchJump)

  const padRef = useRef<HTMLDivElement>(null)
  const knobRef = useRef<HTMLDivElement>(null)
  const activePointerId = useRef<number | null>(null)

  if (!showTouchControls) return null

  const updateStick = (clientX: number, clientY: number) => {
    const pad = padRef.current
    const knob = knobRef.current
    if (!pad || !knob) return
    const rect = pad.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    const maxRadius = rect.width * 0.36
    let dx = clientX - cx
    let dy = clientY - cy
    const dist = Math.hypot(dx, dy)
    if (dist > maxRadius) {
      dx = (dx / dist) * maxRadius
      dy = (dy / dist) * maxRadius
    }
    knob.style.transform = `translate(${dx}px, ${dy}px)`
    setTouchMove(dx / maxRadius, dy / maxRadius)
  }

  const resetStick = () => {
    activePointerId.current = null
    if (knobRef.current) {
      knobRef.current.style.transform = 'translate(0px, 0px)'
    }
    setTouchMove(0, 0)
  }

  return (
    <div className="touch-overlay" aria-label="On-screen movement controls">
      <div
        ref={padRef}
        className="touch-joystick"
        onPointerDown={(e) => {
          e.stopPropagation()
          activePointerId.current = e.pointerId
          e.currentTarget.setPointerCapture(e.pointerId)
          updateStick(e.clientX, e.clientY)
        }}
        onPointerMove={(e) => {
          if (activePointerId.current !== e.pointerId) return
          updateStick(e.clientX, e.clientY)
        }}
        onPointerUp={(e) => {
          if (activePointerId.current !== e.pointerId) return
          resetStick()
        }}
        onPointerCancel={resetStick}
      >
        <div className="touch-joystick-ring" />
        <div ref={knobRef} className="touch-joystick-knob" />
      </div>

      <div className="touch-actions">
        <button
          type="button"
          className={touchSprint ? 'active' : ''}
          onClick={() => setTouchSprint(!touchSprint)}
        >
          {touchSprint ? 'Running' : 'Walk / Run'}
        </button>
        <button type="button" onClick={triggerTouchJump}>
          Hop
        </button>
      </div>
    </div>
  )
}
