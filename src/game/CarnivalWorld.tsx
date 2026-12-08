import { useMemo } from 'react'
import { CarnivalBus } from './world/CarnivalBus'
import { CarnivalNPCs } from './world/CarnivalNPCs'
import { CollectibleStars } from './world/CollectibleStars'
import { GardenWishesNodes } from './world/GardenWishesNodes'
import { InteractableBeacons } from './world/InteractableBeacons'
import { QuestGuideBeacon } from './world/QuestGuideBeacon'
import { RoseCollectibles } from './world/RoseCollectibles'
import { SecretLetterNodes } from './world/SecretLetterNodes'
import { CarnivalTerrain } from './world/environment/CarnivalTerrain'
import { SkyAndMoon } from './world/environment/SkyAndMoon'
import {
  FireflyField,
  FloatingSkyLantern,
  GlobalCarnivalLights,
} from './world/lighting/CarnivalLighting'
import { StylizedTree } from './world/vegetation/CarnivalVegetation'
import { CentralPlazaZone } from './world/zones/CentralPlazaZone'
import { FantasyGardenZone } from './world/zones/FantasyGardenZone'
import { FoodAvenueZone } from './world/zones/FoodAvenueZone'
import { GameStreetZone } from './world/zones/GameStreetZone'
import { GrandEntranceZone } from './world/zones/GrandEntranceZone'
import { HiddenCoveZone } from './world/zones/HiddenCoveZone'
import { MoonlightWalkZone } from './world/zones/MoonlightWalkZone'
import { RoseGardenZone } from './world/zones/RoseGardenZone'
import { SecretGardenZone } from './world/zones/SecretGardenZone'
import { SkyDistrictZone } from './world/zones/SkyDistrictZone'

export function CarnivalWorld() {
  // Perimeter park trees framing avenues & districts without blocking main sightlines
  const perimeterTrees = useMemo(
    () =>
      [
        { pos: [-12.5, 0, 32] as [number, number, number], variant: 'midnight' as const, s: 1.15 },
        { pos: [12.5, 0, 32] as [number, number, number], variant: 'lavender' as const, s: 1.15 },
        { pos: [-12.5, 0, 14] as [number, number, number], variant: 'blossom' as const, s: 1.1 },
        { pos: [12.5, 0, 14] as [number, number, number], variant: 'lavender' as const, s: 1.15 },
        { pos: [-12.5, 0, -14] as [number, number, number], variant: 'lavender' as const, s: 1.2 },
        { pos: [12.5, 0, -14] as [number, number, number], variant: 'blossom' as const, s: 1.15 },
        { pos: [-13.5, 0, -34] as [number, number, number], variant: 'midnight' as const, s: 1.3 },
        { pos: [13.5, 0, -34] as [number, number, number], variant: 'midnight' as const, s: 1.3 },
        { pos: [-10.0, 0, -46] as [number, number, number], variant: 'lavender' as const, s: 1.25 },
        { pos: [10.0, 0, -46] as [number, number, number], variant: 'lavender' as const, s: 1.25 },
        { pos: [-56.0, 0, -13] as [number, number, number], variant: 'midnight' as const, s: 1.2 },
        { pos: [-56.0, 0, 13] as [number, number, number], variant: 'blossom' as const, s: 1.15 },
        { pos: [-51.0, 0, 35] as [number, number, number], variant: 'lavender' as const, s: 1.2 },
        { pos: [54.0, 0, 34] as [number, number, number], variant: 'midnight' as const, s: 1.25 },
      ],
    [],
  )

  return (
    <group>
      {/* Atmosphere & Sky */}
      <SkyAndMoon />
      <GlobalCarnivalLights />

      {/* Expanded Ground, Cobblestone Avenues, Water Canals & Distant Hills */}
      <CarnivalTerrain />

      {/* All 10 Interconnected Carnival Districts */}
      <GrandEntranceZone />
      <CentralPlazaZone />
      <SkyDistrictZone />
      <GameStreetZone />
      <FoodAvenueZone />
      <FantasyGardenZone />
      <RoseGardenZone />
      <MoonlightWalkZone />
      <HiddenCoveZone />
      <SecretGardenZone />

      {/* Living Visitors & Staff NPCs + Cinematic Night Bus */}
      <CarnivalNPCs />
      <CarnivalBus />

      {/* Gameplay Beacons, Quest Guide, Collectibles, Roses, Letters & Wishes */}
      <InteractableBeacons />
      <QuestGuideBeacon />
      <CollectibleStars />
      <RoseCollectibles />
      <SecretLetterNodes />
      <GardenWishesNodes />

      {/* Perimeter Trees */}
      {perimeterTrees.map((tree, idx) => (
        <StylizedTree
          key={idx}
          position={tree.pos}
          scale={tree.s}
          variant={tree.variant}
        />
      ))}

      {/* Park-wide Floating Sky Lanterns & Fireflies */}
      <FloatingSkyLantern position={[-6.5, 5.2, 12]} />
      <FloatingSkyLantern position={[6.5, 5.8, -12]} color="#f7b6e3" />
      <FloatingSkyLantern position={[0, 10.5, -24]} />
      <FloatingSkyLantern position={[-28, 5.8, 0]} color="#ffd59b" />
      <FloatingSkyLantern position={[24, 5.8, -2]} color="#dfc2ff" />
      <FloatingSkyLantern position={[46, 5.6, 2]} color="#ff9ec4" />
      <FloatingSkyLantern position={[32, 5.5, 28]} color="#9ed6ff" />
      <FireflyField center={[2, 2.4, -2]} spread={[90, 5.5, 76]} count={220} />
    </group>
  )
}
