import { Suspense, useCallback, useEffect } from 'react'
import { Canvas } from '@react-three/fiber'
import { CinematicOverlay } from './components/hud/CinematicOverlay'
import { EndCreditsOverlay } from './components/hud/EndCreditsOverlay'
import { FinaleOverlay } from './components/hud/FinaleOverlay'
import { GameHUD } from './components/hud/GameHUD'
import { PauseMenu } from './components/menus/PauseMenu'
import { PrizeBoothModal } from './components/menus/PrizeBoothModal'
import { ScrapbookModal } from './components/menus/ScrapbookModal'
import { CarnivalWorld } from './game/CarnivalWorld'
import { Companion } from './game/Companion'
import { Player } from './game/Player'
import { ThirdPersonCamera } from './game/camera/ThirdPersonCamera'
import { BalloonPopGame } from './game/minigames/BalloonPopGame'
import { BasketballGame } from './game/minigames/BasketballGame'
import { BeanbagTossGame } from './game/minigames/BeanbagTossGame'
import { DuckPondGame } from './game/minigames/DuckPondGame'
import { RingTossGame } from './game/minigames/RingTossGame'
import { WhackAMoleGame } from './game/minigames/WhackAMoleGame'
import { useGameStore } from './store/gameStore'

export default function App() {
  const holdingHands = useGameStore((s) => s.holdingHands)
  const activeMiniGame = useGameStore((s) => s.activeMiniGame)
  const setCompanionMessage = useGameStore((s) => s.setCompanionMessage)
  const setFullscreen = useGameStore((s) => s.setFullscreen)

  const handleCompanionNear = useCallback(() => {
    setCompanionMessage('I am right here with you ❤️')
  }, [setCompanionMessage])

  useEffect(() => {
    const syncFs = () => {
      setFullscreen(Boolean(document.fullscreenElement))
    }
    document.addEventListener('fullscreenchange', syncFs)
    return () => document.removeEventListener('fullscreenchange', syncFs)
  }, [setFullscreen])

  return (
    <main className="game-shell fullscreen-shell">
      <section className="game-frame">
        <Canvas shadows dpr={[1, 2]} camera={{ position: [0, 5.5, 40], fov: 48, near: 0.2, far: 260 }}>
          <color attach="background" args={['#100b22']} />
          <fog attach="fog" args={['#18102d', 42, 132]} />
          <Suspense fallback={null}>
            <CarnivalWorld />
            <Player />
            <Companion holdingHands={holdingHands} onNear={handleCompanionNear} />
            <ThirdPersonCamera />
          </Suspense>
        </Canvas>

        <GameHUD />
        <CinematicOverlay />
        <FinaleOverlay />
        <EndCreditsOverlay />
        <PauseMenu />
        {activeMiniGame === 'ring-toss' && <RingTossGame />}
        {activeMiniGame === 'balloon-pop' && <BalloonPopGame />}
        {activeMiniGame === 'basketball' && <BasketballGame />}
        {activeMiniGame === 'duck-pond' && <DuckPondGame />}
        {activeMiniGame === 'whack-a-mole' && <WhackAMoleGame />}
        {activeMiniGame === 'beanbag-toss' && <BeanbagTossGame />}
        <PrizeBoothModal />
        <ScrapbookModal />
      </section>
    </main>
  )
}
