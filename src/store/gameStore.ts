import { create } from 'zustand'
import type {
  ActiveMiniGame,
  ActiveRide,
  CinematicId,
  CompanionState,
  DialogueCategory,
  DialogueSequence,
  FinalePhase,
  GameMode,
  GiftRoseEntry,
  InteractableDefinition,
  MovementMode,
  ScrapbookTab,
  ZoneId,
} from '../types/game'
import { BIRTHDAY_CONFIG } from '../data/birthdayConfig'
import { CINEMATIC_STEPS } from '../data/cinematics'
import {
  COLLECTIBLE_ROSES,
  GIFT_ROSE_POOL,
  STAR_COLLECTIBLES,
} from '../data/collectibles'
import { GARDEN_WISH_MAP, GARDEN_WISHES } from '../data/memories/gardenWishes'
import { SECRET_LETTER_MAP } from '../data/memories/secretLetters'
import { MYSTERY_GIFT_POOL, PRIZE_MAP } from '../data/prizes'
import { CARNIVAL_ZONES, ZONE_MAP } from '../data/zones'
import {
  cameraRigState,
  characterMotion,
  cinematicBusState,
  companionPosition,
  emoteChannel,
  pairedInteractionState,
  playerPosition,
  queuePlayerAndCompanionEmote,
} from '../game/player/playerState'
import { carnivalAudio, resolveMusicTheme } from '../systems/audio/carnivalAudio'
import { playSfx } from '../systems/audio/sfx'
import {
  resetDialogueCooldowns,
  selectContextualDialogue,
} from '../systems/dialogue/dialogueManager'
import { INTERACTABLE_MAP } from '../systems/interaction/interactionRegistry'
import { evaluateStoryChapters } from '../systems/progression/chapterSystem'
import { getSecretGardenProgress } from '../systems/progression/finaleProgression'
import { evaluateMainQuest } from '../systems/progression/questSystem'

const STORAGE_KEY = 'our-little-carnival-save-v1'

interface PersistedSave {
  visitedZones: ZoneId[]
  tickets: number
  ownedPrizes: string[]
  unlockedMysteryGifts: string[]
  unlockedKeepsakes: string[]
  collectedStarIds: string[]
  collectedRoseIds: string[]
  giftRoses: GiftRoseEntry[]
  completedRides: string[]
  completedMiniGames: string[]
  unlockedLetterIds: string[]
  unlockedWishIds: string[]
  secretGardenUnlocked: boolean
  finaleCompleted: boolean
  openingCompleted: boolean
  endingCompleted: boolean
  cameraSensitivity: number
  audioMuted: boolean
  audioVolume: number
  musicVolume: number
  ambienceVolume: number
}

const DEFAULT_SAVE: PersistedSave = {
  visitedZones: ['grand-entrance'],
  tickets: 10,
  ownedPrizes: [],
  unlockedMysteryGifts: [],
  unlockedKeepsakes: [],
  collectedStarIds: [],
  collectedRoseIds: [],
  giftRoses: [],
  completedRides: [],
  completedMiniGames: [],
  unlockedLetterIds: [],
  unlockedWishIds: [],
  secretGardenUnlocked: false,
  finaleCompleted: false,
  openingCompleted: false,
  endingCompleted: false,
  cameraSensitivity: 1.0,
  audioMuted: false,
  audioVolume: 0.7,
  musicVolume: 0.65,
  ambienceVolume: 0.65,
}

function loadSavedProgress(): PersistedSave {
  if (typeof window === 'undefined') return DEFAULT_SAVE
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_SAVE
    const parsed = JSON.parse(raw) as Partial<PersistedSave>
    const stars = Array.isArray(parsed.collectedStarIds) ? parsed.collectedStarIds : []
    const letters = Array.isArray(parsed.unlockedLetterIds) ? parsed.unlockedLetterIds : []
    const derivedUnlocked =
      Boolean(parsed.secretGardenUnlocked) ||
      getSecretGardenProgress(stars, letters).isReady

    return {
      visitedZones:
        Array.isArray(parsed.visitedZones) && parsed.visitedZones.length > 0
          ? parsed.visitedZones
          : DEFAULT_SAVE.visitedZones,
      tickets: typeof parsed.tickets === 'number' ? parsed.tickets : DEFAULT_SAVE.tickets,
      ownedPrizes: Array.isArray(parsed.ownedPrizes) ? parsed.ownedPrizes : [],
      unlockedMysteryGifts: Array.isArray(parsed.unlockedMysteryGifts)
        ? parsed.unlockedMysteryGifts
        : [],
      unlockedKeepsakes: Array.isArray(parsed.unlockedKeepsakes) ? parsed.unlockedKeepsakes : [],
      collectedStarIds: stars,
      collectedRoseIds: Array.isArray(parsed.collectedRoseIds) ? parsed.collectedRoseIds : [],
      giftRoses: Array.isArray(parsed.giftRoses) ? parsed.giftRoses : [],
      completedRides: Array.isArray(parsed.completedRides) ? parsed.completedRides : [],
      completedMiniGames: Array.isArray(parsed.completedMiniGames) ? parsed.completedMiniGames : [],
      unlockedLetterIds: letters,
      unlockedWishIds: Array.isArray(parsed.unlockedWishIds) ? parsed.unlockedWishIds : [],
      secretGardenUnlocked: derivedUnlocked,
      finaleCompleted: Boolean(parsed.finaleCompleted),
      openingCompleted: Boolean(parsed.openingCompleted),
      endingCompleted: Boolean(parsed.endingCompleted),
      cameraSensitivity:
        typeof parsed.cameraSensitivity === 'number' ? parsed.cameraSensitivity : 1.0,
      audioMuted: typeof parsed.audioMuted === 'boolean' ? parsed.audioMuted : false,
      audioVolume: typeof parsed.audioVolume === 'number' ? parsed.audioVolume : 0.7,
      musicVolume: typeof parsed.musicVolume === 'number' ? parsed.musicVolume : 0.65,
      ambienceVolume: typeof parsed.ambienceVolume === 'number' ? parsed.ambienceVolume : 0.65,
    }
  } catch {
    return DEFAULT_SAVE
  }
}

function persistState(state: PersistedSave): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

interface GameState extends PersistedSave {
  currentZone: ZoneId
  zoneBannerId: ZoneId | null
  zoneBannerKey: number

  gameMode: GameMode
  isPaused: boolean
  movementMode: MovementMode

  holdingHands: boolean
  companionState: CompanionState
  companionMessage: string
  activeBenchId: string | null

  activeDialogue: DialogueSequence | null
  dialogueLineIndex: number

  activeInteractableId: string | null
  activeRide: ActiveRide
  activeMiniGame: ActiveMiniGame
  prizeBoothOpen: boolean

  scrapbookOpen: boolean
  scrapbookTab: ScrapbookTab
  selectedLetterId: string | null
  selectedWishId: string | null

  finalePhase: FinalePhase
  finaleStepIndex: number
  cakeCandlesLit: boolean

  cinematicId: CinematicId | null
  cinematicStep: number
  chapterBanner: {
    id: string
    number: number
    title: string
    subtitle: string
    introLine: string
  } | null
  lastAnnouncedChapter: number
  isFullscreen: boolean

  feedbackToast: { id: number; text: string; accent: string } | null
  toastCounter: number

  showTouchControls: boolean
  touchMove: { x: number; y: number }
  touchSprint: boolean
  touchJumpCounter: number

  setZone: (zoneId: ZoneId) => void
  dismissZoneBanner: () => void
  setMovementMode: (mode: MovementMode) => void
  togglePause: () => void
  setPaused: (paused: boolean) => void
  toggleHoldingHands: () => void
  triggerWave: () => void
  triggerCelebrate: () => void
  triggerCompanionTalk: (preferredCategory?: DialogueCategory) => void
  triggerWalkingTalk: () => void
  advanceDialogue: () => void
  closeDialogue: () => void
  setCompanionMessage: (message: string) => void
  setCompanionState: (state: CompanionState) => void

  sitOnBench: (item: InteractableDefinition) => void
  standUpFromBench: () => void
  presentRoseFromTanmay: () => void

  setActiveInteractableId: (id: string | null) => void
  triggerActiveInteraction: () => void
  boardRide: (ride: Exclude<ActiveRide, null>) => void
  exitRide: () => void
  openMiniGame: (game: Exclude<ActiveMiniGame, null>) => void
  closeMiniGame: (completedScore?: number) => void
  openPrizeBooth: () => void
  closePrizeBooth: () => void
  openScrapbook: (tab?: ScrapbookTab, letterId?: string | null, wishId?: string | null) => void
  closeScrapbook: () => void
  discoverLetter: (letterId: string) => void
  awakenWish: (wishId: string) => void
  awardTickets: (amount: number, reason?: string) => void
  redeemPrize: (prizeId: string) => { ok: boolean; message: string }
  collectStar: (starId: string, starName: string) => void
  collectRose: (roseId: string) => void

  checkSecretGardenUnlock: () => void
  advanceFinaleStep: () => void
  skipFinaleStep: () => void
  goToSecretGarden: () => void
  startBirthdayCelebration: () => void
  startSynchronizedHug: () => void
  replayFinale: () => void
  finishFinaleToExploration: () => void

  startCinematic: (id: CinematicId) => void
  advanceCinematicStep: () => void
  skipCinematic: () => void
  replayOpening: () => void
  replayJourneyHome: () => void
  exitCreditsToExploration: () => void
  syncChapterProgression: () => void
  dismissChapterBanner: () => void
  setFullscreen: (fs: boolean) => void
  toggleFullscreen: () => void

  showToast: (text: string, accent?: string) => void
  dismissToast: () => void
  resetProgress: () => void

  setCameraSensitivity: (value: number) => void
  setAudioMuted: (muted: boolean) => void
  setAudioVolume: (volume: number) => void
  setMusicVolume: (volume: number) => void
  setAmbienceVolume: (volume: number) => void
  setShowTouchControls: (show: boolean) => void
  setTouchMove: (x: number, y: number) => void
  setTouchSprint: (sprint: boolean) => void
  triggerTouchJump: () => void
}

const initialSave = loadSavedProgress()
const shouldStartWithOpening =
  !initialSave.openingCompleted &&
  initialSave.visitedZones.length <= 1 &&
  initialSave.collectedStarIds.length === 0 &&
  !initialSave.finaleCompleted

const initialChapters = evaluateStoryChapters({
  openingCompleted: initialSave.openingCompleted,
  visitedZones: initialSave.visitedZones,
  completedMiniGames: initialSave.completedMiniGames,
  collectedRoseIds: initialSave.collectedRoseIds,
  giftRoseCount: initialSave.giftRoses.length,
  finaleCompleted: initialSave.finaleCompleted,
  endingCompleted: initialSave.endingCompleted,
})

function extractPersisted(s: GameState): PersistedSave {
  return {
    visitedZones: s.visitedZones,
    tickets: s.tickets,
    ownedPrizes: s.ownedPrizes,
    unlockedMysteryGifts: s.unlockedMysteryGifts,
    unlockedKeepsakes: s.unlockedKeepsakes,
    collectedStarIds: s.collectedStarIds,
    collectedRoseIds: s.collectedRoseIds,
    giftRoses: s.giftRoses,
    completedRides: s.completedRides,
    completedMiniGames: s.completedMiniGames,
    unlockedLetterIds: s.unlockedLetterIds,
    unlockedWishIds: s.unlockedWishIds,
    secretGardenUnlocked: s.secretGardenUnlocked,
    finaleCompleted: s.finaleCompleted,
    openingCompleted: s.openingCompleted,
    endingCompleted: s.endingCompleted,
    cameraSensitivity: s.cameraSensitivity,
    audioMuted: s.audioMuted,
    audioVolume: s.audioVolume,
    musicVolume: s.musicVolume,
    ambienceVolume: s.ambienceVolume,
  }
}

export const useGameStore = create<GameState>((set, get) => ({
  ...initialSave,

  currentZone: 'grand-entrance',
  zoneBannerId: shouldStartWithOpening ? null : 'grand-entrance',
  zoneBannerKey: 1,

  gameMode: shouldStartWithOpening ? 'CINEMATIC' : 'EXPLORING',
  isPaused: false,
  movementMode: 'idle',

  holdingHands: false,
  companionState: 'FOLLOW',
  companionMessage: `Happy Birthday, ${BIRTHDAY_CONFIG.recipientName}! Ready to explore our little carnival? ✨`,
  activeBenchId: null,

  activeDialogue: null,
  dialogueLineIndex: 0,

  activeInteractableId: null,
  activeRide: null,
  activeMiniGame: null,
  prizeBoothOpen: false,

  scrapbookOpen: false,
  scrapbookTab: 'letters',
  selectedLetterId: null,
  selectedWishId: null,

  finalePhase: initialSave.finaleCompleted
    ? 'completed'
    : initialSave.secretGardenUnlocked
      ? 'unlocked'
      : 'locked',
  finaleStepIndex: 0,
  cakeCandlesLit: initialSave.finaleCompleted,

  cinematicId: shouldStartWithOpening ? 'opening' : null,
  cinematicStep: 0,
  chapterBanner: null,
  lastAnnouncedChapter: initialChapters.currentChapter.number,
  isFullscreen: false,

  feedbackToast: null,
  toastCounter: 0,

  showTouchControls: false,
  touchMove: { x: 0, y: 0 },
  touchSprint: false,
  touchJumpCounter: 0,

  setZone: (zoneId) => {
    const {
      currentZone,
      visitedZones,
      zoneBannerKey,
      finalePhase,
      secretGardenUnlocked,
      completedRides,
      completedMiniGames,
      collectedStarIds,
      unlockedLetterIds,
      finaleCompleted,
    } = get()
    if (currentZone === zoneId) return
    const isNew = !visitedZones.includes(zoneId)
    const nextVisited = isNew ? [...visitedZones, zoneId] : visitedZones
    const zone = ZONE_MAP[zoneId]

    const prevQuest = evaluateMainQuest({
      visitedZones,
      completedRides,
      completedMiniGames: completedMiniGames as ActiveMiniGame[],
      collectedStarIds,
      unlockedLetterIds,
      secretGardenUnlocked,
      finaleCompleted,
    })
    const nextQuest = evaluateMainQuest({
      visitedZones: nextVisited,
      completedRides,
      completedMiniGames: completedMiniGames as ActiveMiniGame[],
      collectedStarIds,
      unlockedLetterIds,
      secretGardenUnlocked,
      finaleCompleted,
    })

    if (nextVisited.length === CARNIVAL_ZONES.length && visitedZones.length < CARNIVAL_ZONES.length) {
      queuePlayerAndCompanionEmote('celebrate')
    } else if (isNew) {
      queuePlayerAndCompanionEmote('talk')
    }

    let nextFinalePhase = finalePhase
    if (
      zoneId === 'secret-garden' &&
      secretGardenUnlocked &&
      (finalePhase === 'unlocked' || finalePhase === 'guiding')
    ) {
      nextFinalePhase = 'in_garden'
    }

    carnivalAudio.requestTheme(resolveMusicTheme(zoneId, nextFinalePhase))

    set({
      currentZone: zoneId,
      visitedZones: nextVisited,
      zoneBannerId: zoneId,
      zoneBannerKey: zoneBannerKey + 1,
      finalePhase: nextFinalePhase,
      companionMessage:
        zoneId === 'secret-garden' && nextFinalePhase === 'in_garden'
          ? 'Walk up to the birthday table inside the gazebo whenever you’re ready 🎂✨'
          : nextVisited.length === CARNIVAL_ZONES.length &&
              visitedZones.length < CARNIVAL_ZONES.length
            ? `Every single district discovered together, ${BIRTHDAY_CONFIG.recipientName}! 🎉❤️`
            : zone.companionArrivalLine,
    })

    if (nextQuest.completedCount > prevQuest.completedCount) {
      get().showToast(`Quest Updated: ${nextQuest.current.title} ✦`, '#ffd59b')
    }
    get().syncChapterProgression()
    persistState(extractPersisted(get()))
  },

  dismissZoneBanner: () => set({ zoneBannerId: null }),

  setMovementMode: (movementMode) => {
    if (get().movementMode !== movementMode) {
      set({ movementMode })
    }
  },

  togglePause: () => {
    const { gameMode, isPaused, activeDialogue, prizeBoothOpen, scrapbookOpen, finalePhase, activeBenchId } = get()
    if (finalePhase === 'celebrating' || finalePhase === 'hugging' || finalePhase === 'letter') {
      get().finishFinaleToExploration()
      return
    }
    if (activeBenchId) {
      get().standUpFromBench()
      return
    }
    if (activeDialogue) {
      get().closeDialogue()
      return
    }
    if (scrapbookOpen) {
      get().closeScrapbook()
      return
    }
    if (gameMode === 'RIDE') {
      get().exitRide()
      return
    }
    if (gameMode === 'MINIGAME') {
      get().closeMiniGame()
      return
    }
    if (prizeBoothOpen) {
      get().closePrizeBooth()
      return
    }
    const next = !isPaused
    set({
      isPaused: next,
      gameMode: next ? 'PAUSED' : 'EXPLORING',
    })
  },

  setPaused: (isPaused) =>
    set({
      isPaused,
      gameMode: isPaused ? 'PAUSED' : 'EXPLORING',
    }),

  toggleHoldingHands: () => {
    const next = !get().holdingHands
    set({
      holdingHands: next,
      companionState: next ? 'HOLD_HANDS' : 'FOLLOW',
      companionMessage: next
        ? 'Walking hand in hand ♡'
        : 'Right beside you whenever you want to explore!',
    })
  },

  triggerWave: () => {
    queuePlayerAndCompanionEmote('wave')
    set({
      companionMessage: 'Hey there, birthday star! ✨',
    })
  },

  triggerCelebrate: () => {
    queuePlayerAndCompanionEmote('celebrate')
    set({
      companionMessage: `Happy Birthday, ${BIRTHDAY_CONFIG.recipientName}! 🎉❤️`,
    })
  },

  triggerCompanionTalk: (preferredCategory) => {
    const { currentZone, activeRide, activeDialogue } = get()
    if (activeDialogue) {
      get().advanceDialogue()
      return
    }
    const sequence = selectContextualDialogue({
      zoneId: currentZone,
      activeRide,
      preferredCategory,
    })
    queuePlayerAndCompanionEmote(sequence.companionAnim ?? 'talk')
    set({
      activeDialogue: sequence,
      dialogueLineIndex: 0,
      companionState: activeRide ? 'RIDE_TOGETHER' : 'DIALOGUE',
      companionMessage: sequence.lines[0]?.text ?? get().companionMessage,
    })
  },

  triggerWalkingTalk: () => {
    const { currentZone, activeRide } = get()
    const seq = selectContextualDialogue({
      zoneId: currentZone,
      activeRide,
      preferredCategory: 'walking',
    })
    queuePlayerAndCompanionEmote('talk')
    const combined =
      seq.lines.length >= 2
        ? `${seq.lines[0].speaker}: “${seq.lines[0].text}” — ${seq.lines[1].speaker}: “${seq.lines[1].text}”`
        : seq.lines[0]?.text ?? 'I love just wandering beside you tonight ♡'
    set({ companionMessage: combined })
    get().showToast(`💬 ${seq.lines[0]?.text ?? 'Strolling together ♡'}`, '#f5a6d7')
  },

  advanceDialogue: () => {
    const { activeDialogue, dialogueLineIndex, activeRide, holdingHands, activeBenchId } = get()
    if (!activeDialogue) return
    const nextIdx = dialogueLineIndex + 1
    if (nextIdx >= activeDialogue.lines.length) {
      set({
        activeDialogue: null,
        dialogueLineIndex: 0,
        companionState: activeRide
          ? 'RIDE_TOGETHER'
          : activeBenchId
            ? 'SIT_TOGETHER'
            : holdingHands
              ? 'HOLD_HANDS'
              : 'FOLLOW',
      })
    } else {
      set({
        dialogueLineIndex: nextIdx,
        companionMessage: activeDialogue.lines[nextIdx].text,
      })
    }
  },

  closeDialogue: () => {
    const { activeRide, holdingHands, activeBenchId } = get()
    set({
      activeDialogue: null,
      dialogueLineIndex: 0,
      companionState: activeRide
        ? 'RIDE_TOGETHER'
        : activeBenchId
          ? 'SIT_TOGETHER'
          : holdingHands
            ? 'HOLD_HANDS'
            : 'FOLLOW',
    })
  },

  setCompanionMessage: (companionMessage) => set({ companionMessage }),
  setCompanionState: (companionState) => {
    if (get().companionState !== companionState) {
      set({ companionState })
    }
  },

  sitOnBench: (item) => {
    playSfx('board')
    const yaw = item.benchYaw ?? 0
    const rightX = Math.cos(yaw)
    const rightZ = -Math.sin(yaw)
    const bx = item.position[0]
    const bz = item.position[2]

    pairedInteractionState.activeBench = {
      id: item.id,
      label: item.label,
      playerSeat: [bx - rightX * 0.36, 0.02, bz - rightZ * 0.36],
      companionSeat: [bx + rightX * 0.36, 0.02, bz + rightZ * 0.36],
      yaw,
    }
    playerPosition.set(
      pairedInteractionState.activeBench.playerSeat[0],
      0.02,
      pairedInteractionState.activeBench.playerSeat[2],
    )
    companionPosition.set(
      pairedInteractionState.activeBench.companionSeat[0],
      0.02,
      pairedInteractionState.activeBench.companionSeat[2],
    )
    characterMotion.playerYaw = yaw
    characterMotion.companionYaw = yaw

    set({
      activeBenchId: item.id,
      companionState: 'SIT_TOGETHER',
      companionMessage: `Taking a quiet pause together on the ${item.label}. Press E or move to stand up ♡`,
    })
    get().triggerCompanionTalk('romantic')
  },

  standUpFromBench: () => {
    if (!get().activeBenchId) return
    const bench = pairedInteractionState.activeBench
    if (bench) {
      const fwdX = Math.sin(bench.yaw)
      const fwdZ = Math.cos(bench.yaw)
      playerPosition.set(
        bench.playerSeat[0] + fwdX * 1.15,
        0,
        bench.playerSeat[2] + fwdZ * 1.15,
      )
      companionPosition.set(
        bench.companionSeat[0] + fwdX * 1.15,
        0,
        bench.companionSeat[2] + fwdZ * 1.15,
      )
    }
    pairedInteractionState.activeBench = null
    set({
      activeBenchId: null,
      companionState: get().holdingHands ? 'HOLD_HANDS' : 'FOLLOW',
      companionMessage: 'Ready to wander again whenever you are ✨',
    })
  },

  presentRoseFromTanmay: () => {
    const { giftRoses, gameMode } = get()
    if (gameMode !== 'EXPLORING') return

    playSfx('rose')
    // Step Tanmay in front of Sonakshi facing her cleanly
    const fwdX = Math.sin(characterMotion.playerYaw)
    const fwdZ = Math.cos(characterMotion.playerYaw)
    companionPosition.set(playerPosition.x + fwdX * 1.05, 0, playerPosition.z + fwdZ * 1.05)
    characterMotion.companionYaw = characterMotion.playerYaw + Math.PI

    queuePlayerAndCompanionEmote('present_rose')

    const nextGift =
      GIFT_ROSE_POOL.find((r) => !giftRoses.some((g) => g.id === r.id)) ??
      GIFT_ROSE_POOL[giftRoses.length % GIFT_ROSE_POOL.length]

    const isNew = !giftRoses.some((g) => g.id === nextGift.id)
    const entry: GiftRoseEntry = {
      ...nextGift,
      receivedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }
    const nextGifts = isNew ? [...giftRoses, entry] : giftRoses

    const seq: DialogueSequence = {
      id: `rose-gift-${nextGift.id}-${Date.now()}`,
      category: 'rose',
      companionAnim: 'talk',
      lines: [
        { speaker: 'Tanmay', text: nextGift.message, mood: 'romantic' },
        {
          speaker: 'Sonakshi',
          text: `It’s gorgeous! Thank you for the ${nextGift.title} 🌹`,
          mood: 'excited',
        },
      ],
    }

    set({
      giftRoses: nextGifts,
      companionState: 'PRESENT_ROSE',
      activeDialogue: seq,
      dialogueLineIndex: 0,
      companionMessage: nextGift.message,
    })

    get().showToast(`🌹 Received ${nextGift.title}!`, '#ff96b8')
    if (isNew) {
      get().awardTickets(5, 'Rose Gift Keepsake')
    }
    get().syncChapterProgression()
    persistState(extractPersisted(get()))
  },

  setActiveInteractableId: (activeInteractableId) => {
    if (get().activeInteractableId !== activeInteractableId) {
      set({ activeInteractableId })
    }
  },

  triggerActiveInteraction: () => {
    const {
      gameMode,
      isPaused,
      prizeBoothOpen,
      scrapbookOpen,
      activeDialogue,
      activeInteractableId,
      collectedStarIds,
      unlockedLetterIds,
      finalePhase,
      activeBenchId,
    } = get()

    if (isPaused || prizeBoothOpen || scrapbookOpen) return
    if (gameMode === 'CINEMATIC') {
      get().advanceCinematicStep()
      return
    }
    if (finalePhase === 'journey_invite' || finalePhase === 'celebrating' || finalePhase === 'hugging') {
      get().advanceFinaleStep()
      return
    }
    if (activeDialogue) {
      get().advanceDialogue()
      return
    }
    if (activeBenchId) {
      get().standUpFromBench()
      return
    }
    if (gameMode === 'RIDE') {
      get().exitRide()
      return
    }
    if (gameMode !== 'EXPLORING') return

    if (!activeInteractableId) {
      get().triggerCompanionTalk()
      return
    }

    const item = INTERACTABLE_MAP[activeInteractableId]
    if (!item) return

    const dx = playerPosition.x - item.position[0]
    const dz = playerPosition.z - item.position[2]
    if (dx * dx + dz * dz > item.range * item.range) {
      get().showToast('Move a little closer to interact', '#f5a6d7')
      return
    }

    if (item.id === 'ride-ferris-wheel') {
      get().boardRide('ferris-wheel')
    } else if (item.id === 'ride-carousel') {
      get().boardRide('carousel')
    } else if (item.id === 'game-ring-toss') {
      get().openMiniGame('ring-toss')
    } else if (item.id === 'game-balloon-pop') {
      get().openMiniGame('balloon-pop')
    } else if (item.id === 'game-basketball') {
      get().openMiniGame('basketball')
    } else if (item.id === 'game-duck-pond') {
      get().openMiniGame('duck-pond')
    } else if (item.id === 'game-whack-a-mole') {
      get().openMiniGame('whack-a-mole')
    } else if (item.id === 'game-beanbag-toss') {
      get().openMiniGame('beanbag-toss')
    } else if (item.id === 'shop-prize-booth') {
      get().openPrizeBooth()
    } else if (item.kind === 'bench') {
      get().sitOnBench(item)
    } else if (item.kind === 'rose-gift') {
      get().presentRoseFromTanmay()
    } else if (item.kind === 'letter') {
      get().discoverLetter(item.id)
    } else if (item.kind === 'wish') {
      get().awakenWish(item.id)
    } else if (item.id === 'finale-moon-gate') {
      const prog = getSecretGardenProgress(collectedStarIds, unlockedLetterIds)
      playSfx('error')
      get().showToast(`Moon Gate Sealed · Need ${prog.summaryLabel}`, '#d8a9e8')
      set({
        companionMessage: `Let’s gather ${prog.starsRequired} Starlights and ${prog.lettersRequired} Secret Letters to open the Moon Gate!`,
      })
    } else if (item.id === 'finale-birthday-cake') {
      get().startBirthdayCelebration()
    }
  },

  boardRide: (ride) => {
    playSfx('board')
    emoteChannel.playerEmote = 'none'
    emoteChannel.playerEmoteRemaining = 0
    pairedInteractionState.activeBench = null
    if (ride === 'ferris-wheel') {
      cameraRigState.yaw = 0.35
      cameraRigState.pitch = 0.14
      cameraRigState.distance = 6.2
    } else {
      cameraRigState.yaw = -0.65
      cameraRigState.pitch = 0.22
      cameraRigState.distance = 7.4
    }
    set({
      activeRide: ride,
      activeBenchId: null,
      gameMode: 'RIDE',
      zoneBannerId: null,
      activeInteractableId: null,
      companionState: 'RIDE_TOGETHER',
    })
    get().triggerCompanionTalk(ride === 'ferris-wheel' ? 'ferris' : 'carousel')
  },

  exitRide: () => {
    const { activeRide, completedRides, unlockedKeepsakes, holdingHands } = get()
    if (!activeRide) return
    playSfx('board')

    if (activeRide === 'ferris-wheel') {
      playerPosition.set(0, 0, -30.5)
      companionPosition.set(-1.35, 0, -30.0)
      characterMotion.playerYaw = 0
      characterMotion.companionYaw = 0
    } else {
      playerPosition.set(17.2, 0, 7)
      companionPosition.set(16.6, 0, 8.3)
      characterMotion.playerYaw = -Math.PI / 2
      characterMotion.companionYaw = -Math.PI / 2
    }
    characterMotion.isGrounded = true
    characterMotion.verticalVelocity = 0
    cameraRigState.pitch = 0.25
    cameraRigState.distance = 9.8
    cameraRigState.resetRequested = true

    const isFirstTime = !completedRides.includes(activeRide)
    const nextCompleted = isFirstTime ? [...completedRides, activeRide] : completedRides

    const unlockedTwin =
      nextCompleted.includes('ferris-wheel') &&
      nextCompleted.includes('carousel') &&
      !unlockedKeepsakes.includes('keepsake-twin-rides')

    const nextKeepsakes = unlockedTwin
      ? [...unlockedKeepsakes, 'keepsake-twin-rides']
      : unlockedKeepsakes

    set({
      activeRide: null,
      activeDialogue: null,
      dialogueLineIndex: 0,
      gameMode: 'EXPLORING',
      completedRides: nextCompleted,
      unlockedKeepsakes: nextKeepsakes,
      companionState: holdingHands ? 'HOLD_HANDS' : 'FOLLOW',
      companionMessage:
        activeRide === 'ferris-wheel'
          ? 'What a view over the whole expanded park! Let’s keep wandering ♡'
          : 'That was dreamy—where to next?',
    })

    if (isFirstTime) {
      get().awardTickets(10, `${activeRide === 'ferris-wheel' ? 'Sky Wheel' : 'Carousel'} Ride Bonus`)
    }
    if (unlockedTwin) {
      get().showToast('Keepsake Unlocked: Golden Sky Pass 🎡', '#f5a6d7')
    }
    persistState(extractPersisted(get()))
  },

  openMiniGame: (game) => {
    playSfx('board')
    const msgMap: Record<Exclude<ActiveMiniGame, null>, string> = {
      'ring-toss': 'Aim steady—I’m cheering for a ringer! 🎯',
      'balloon-pop': 'Pop as many pastel balloons as you can before time runs out! 🎈',
      basketball: 'Arc your shots clean through the glowing hoop! 🏀',
      'duck-pond': 'Pick three lucky floating ducks from the starlit pond! 🦆',
      'whack-a-mole': 'Quick reflexes! Tap popping critters before they duck down! 🔨',
      'beanbag-toss': 'Read the breeze and land bags on the 50-point bullseye! 🎪',
    }
    set({
      activeMiniGame: game,
      activeDialogue: null,
      gameMode: 'MINIGAME',
      activeInteractableId: null,
      companionState: 'INTERACT',
      companionMessage: msgMap[game],
    })
  },

  closeMiniGame: (completedScore) => {
    const { activeMiniGame, completedMiniGames, holdingHands } = get()
    const didPlay = typeof completedScore === 'number'
    const nextGames =
      activeMiniGame && didPlay && !completedMiniGames.includes(activeMiniGame)
        ? [...completedMiniGames, activeMiniGame]
        : completedMiniGames

    set({
      activeMiniGame: null,
      completedMiniGames: nextGames,
      gameMode: 'EXPLORING',
      companionState: holdingHands ? 'HOLD_HANDS' : 'FOLLOW',
    })

    if (didPlay) {
      get().triggerCompanionTalk('minigame')
    }
    get().syncChapterProgression()
    persistState(extractPersisted(get()))
  },

  openPrizeBooth: () => {
    playSfx('board')
    set({
      prizeBoothOpen: true,
      activeDialogue: null,
      gameMode: 'DIALOGUE',
      companionState: 'INTERACT',
      companionMessage: 'Pick anything you like from the prize shelf, Sonakshi! 🎁',
    })
  },

  closePrizeBooth: () => {
    set({
      prizeBoothOpen: false,
      gameMode: 'EXPLORING',
      companionState: get().holdingHands ? 'HOLD_HANDS' : 'FOLLOW',
    })
  },

  openScrapbook: (tab = 'letters', letterId = null, wishId = null) => {
    playSfx('board')
    set({
      scrapbookOpen: true,
      scrapbookTab: tab,
      selectedLetterId: letterId,
      selectedWishId: wishId,
      activeDialogue: null,
      gameMode: 'DIALOGUE',
    })
  },

  closeScrapbook: () => {
    const wasUnlockPending = get().secretGardenUnlocked && get().finalePhase === 'unlocked'
    set({
      scrapbookOpen: false,
      gameMode: get().activeRide ? 'RIDE' : 'EXPLORING',
    })
    if (wasUnlockPending && !get().activeRide) {
      get().checkSecretGardenUnlock()
    }
  },

  discoverLetter: (letterId) => {
    const letter = SECRET_LETTER_MAP[letterId]
    if (!letter) return
    const { unlockedLetterIds } = get()
    const isNew = !unlockedLetterIds.includes(letterId)
    const nextLetters = isNew ? [...unlockedLetterIds, letterId] : unlockedLetterIds

    playSfx(isNew ? 'reward' : 'board')
    if (isNew) {
      queuePlayerAndCompanionEmote('talk')
    }

    set({
      unlockedLetterIds: nextLetters,
      companionMessage: isNew
        ? `You found ${letter.numberLabel}: "${letter.title}"! 💌`
        : `Re-reading ${letter.numberLabel} together ♡`,
    })

    if (isNew) {
      get().awardTickets(5, `${letter.numberLabel} Discovered`)
    }
    get().openScrapbook('letters', letterId, null)
    get().checkSecretGardenUnlock()
    persistState(extractPersisted(get()))
  },

  awakenWish: (wishId) => {
    const wish = GARDEN_WISH_MAP[wishId]
    if (!wish) return
    const { unlockedWishIds, unlockedKeepsakes } = get()
    const isNew = !unlockedWishIds.includes(wishId)
    const nextWishes = isNew ? [...unlockedWishIds, wishId] : unlockedWishIds

    const unlockedGardenKeepsake =
      nextWishes.length === GARDEN_WISHES.length &&
      !unlockedKeepsakes.includes('keepsake-wish-garden')
    const nextKeepsakes = unlockedGardenKeepsake
      ? [...unlockedKeepsakes, 'keepsake-wish-garden']
      : unlockedKeepsakes

    playSfx(isNew ? 'collect' : 'board')
    queuePlayerAndCompanionEmote(unlockedGardenKeepsake ? 'celebrate' : 'talk')

    set({
      unlockedWishIds: nextWishes,
      unlockedKeepsakes: nextKeepsakes,
      companionMessage: wish.tanmayReply,
    })

    if (isNew) {
      get().awardTickets(4, `${wish.flowerName} Awakened`)
    }
    if (unlockedGardenKeepsake) {
      get().showToast('Keepsake Unlocked: Luminous Wish Crown 🌸', '#c79cf5')
    }
    get().openScrapbook('wishes', null, wishId)
    persistState(extractPersisted(get()))
  },

  awardTickets: (amount, reason) => {
    if (amount <= 0) return
    playSfx('reward')
    set((s) => ({
      tickets: s.tickets + amount,
    }))
    get().showToast(
      reason ? `${reason} · +${amount} Tickets 🎟️` : `+${amount} Carnival Tickets 🎟️`,
      '#ffd59b',
    )
    persistState(extractPersisted(get()))
  },

  redeemPrize: (prizeId) => {
    const prize = PRIZE_MAP[prizeId]
    if (!prize) {
      return { ok: false, message: 'Prize not found.' }
    }
    const { ownedPrizes, unlockedMysteryGifts, tickets } = get()
    if (!prize.isMysteryBox && ownedPrizes.includes(prizeId)) {
      playSfx('error')
      return { ok: false, message: `${prize.name} is already in your collection!` }
    }
    if (prize.isMysteryBox && unlockedMysteryGifts.length >= MYSTERY_GIFT_POOL.length) {
      playSfx('error')
      return { ok: false, message: 'You have uncovered every surprise Mystery Gift!' }
    }
    if (tickets < prize.cost) {
      playSfx('error')
      const needed = prize.cost - tickets
      return { ok: false, message: `Need ${needed} more ticket${needed === 1 ? '' : 's'}!` }
    }

    playSfx('reward')
    queuePlayerAndCompanionEmote('celebrate')

    if (prize.isMysteryBox) {
      const nextGift =
        MYSTERY_GIFT_POOL.find((g) => !unlockedMysteryGifts.includes(g.id)) ??
        MYSTERY_GIFT_POOL[0]
      const nextGifts = [...unlockedMysteryGifts, nextGift.id]
      const nextOwned =
        nextGifts.length >= MYSTERY_GIFT_POOL.length && !ownedPrizes.includes(prizeId)
          ? [...ownedPrizes, prizeId]
          : ownedPrizes

      set({
        tickets: tickets - prize.cost,
        unlockedMysteryGifts: nextGifts,
        ownedPrizes: nextOwned,
        companionMessage: `Ooh! Inside the Mystery Box was: ${nextGift.name}! ${nextGift.icon}`,
      })
      get().showToast(`Mystery Gift: ${nextGift.name} ${nextGift.icon}`, nextGift.accentColor)
      persistState(extractPersisted(get()))
      return { ok: true, message: `Surprise! Unlocked ${nextGift.name}!` }
    }

    set({
      tickets: tickets - prize.cost,
      ownedPrizes: [...ownedPrizes, prizeId],
      companionMessage: `Yay! You got the ${prize.name}! ${prize.icon}`,
    })
    get().showToast(`Redeemed: ${prize.name} ${prize.icon}`, prize.accentColor)
    persistState(extractPersisted(get()))
    return { ok: true, message: `Redeemed ${prize.name}!` }
  },

  collectStar: (starId, starName) => {
    const { collectedStarIds, unlockedKeepsakes } = get()
    if (collectedStarIds.includes(starId)) return
    const nextIds = [...collectedStarIds, starId]
    const allStarsDone = nextIds.length >= STAR_COLLECTIBLES.length
    const unlockedStarLocket =
      allStarsDone && !unlockedKeepsakes.includes('keepsake-star-promise')
    const nextKeepsakes = unlockedStarLocket
      ? [...unlockedKeepsakes, 'keepsake-star-promise']
      : unlockedKeepsakes

    playSfx('collect')
    set((s) => ({
      collectedStarIds: nextIds,
      unlockedKeepsakes: nextKeepsakes,
      tickets: s.tickets + 5,
      companionMessage: allStarsDone
        ? 'You gathered every Starlight Gem—the entire Star Promise is yours! ✦❤️'
        : `${starName} unlocked Star Promise line ${nextIds.length}/${STAR_COLLECTIBLES.length}! ✨`,
    }))
    get().showToast(
      `${starName} (${nextIds.length}/${STAR_COLLECTIBLES.length}) · +5 🎟️ · Promise Line Unlocked`,
      '#ffe2a6',
    )
    if (unlockedStarLocket) {
      queuePlayerAndCompanionEmote('celebrate')
      get().showToast('Keepsake Unlocked: Starlight Promise Locket ✦', '#ffe0a3')
    }
    get().checkSecretGardenUnlock()
    persistState(extractPersisted(get()))
  },

  collectRose: (roseId) => {
    const rose = COLLECTIBLE_ROSES.find((r) => r.id === roseId)
    if (!rose) return
    const { collectedRoseIds } = get()
    if (collectedRoseIds.includes(roseId)) return

    const nextIds = [...collectedRoseIds, roseId]
    playSfx('rose')
    queuePlayerAndCompanionEmote(rose.isGolden ? 'celebrate' : 'talk')

    set((s) => ({
      collectedRoseIds: nextIds,
      tickets: s.tickets + (rose.isGolden ? 12 : 5),
      companionMessage: rose.isGolden
        ? `A rare Golden Rose! "${rose.name}" added to your Rose Collection 🌹✨`
        : `${rose.name} picked (${nextIds.length}/${COLLECTIBLE_ROSES.length}) 🌹`,
    }))
    get().showToast(
      `${rose.isGolden ? '✨ Golden Rose' : '🌹 Rose'}: ${rose.name} · +${rose.isGolden ? 12 : 5} 🎟️`,
      rose.isGolden ? '#ffd59b' : '#ff96b8',
    )
    get().syncChapterProgression()
    persistState(extractPersisted(get()))
  },

  checkSecretGardenUnlock: () => {
    const {
      collectedStarIds,
      unlockedLetterIds,
      secretGardenUnlocked,
      finalePhase,
      scrapbookOpen,
      gameMode,
    } = get()
    const prog = getSecretGardenProgress(collectedStarIds, unlockedLetterIds)
    if (!prog.isReady) return

    if (!secretGardenUnlocked) {
      playSfx('celebration')
      set({
        secretGardenUnlocked: true,
        finalePhase: scrapbookOpen || gameMode !== 'EXPLORING' ? 'unlocked' : 'journey_invite',
        finaleStepIndex: 0,
        companionState: 'APPROACH',
      })
      get().showToast('Secret Garden Unlocked! The Moon Gate Awaits 🌸✨', '#ffd59b')
      persistState(extractPersisted(get()))
    } else if (finalePhase === 'unlocked' && !scrapbookOpen && gameMode === 'EXPLORING') {
      set({
        finalePhase: 'journey_invite',
        finaleStepIndex: 0,
        companionState: 'APPROACH',
      })
    }
  },

  startSynchronizedHug: () => {
    playSfx('rose')
    // Stand Sonakshi & Tanmay close and facing directly chest-to-chest (0.48m apart) in clear side profile
    const px = 47.65
    const pz = -34.3
    const hugYaw = Math.PI * 0.52
    const fwdX = Math.sin(hugYaw)
    const fwdZ = Math.cos(hugYaw)
    playerPosition.set(px, 0, pz)
    companionPosition.set(px + fwdX * 0.48, 0, pz + fwdZ * 0.48)
    characterMotion.playerYaw = hugYaw
    characterMotion.companionYaw = hugYaw + Math.PI

    cameraRigState.yaw = -0.68
    cameraRigState.pitch = 0.16
    cameraRigState.distance = 5.2

    carnivalAudio.requestTheme('finale')

    set({
      finalePhase: 'hugging',
      finaleStepIndex: 0,
      gameMode: 'FINALE',
      holdingHands: false,
      companionState: 'CELEBRATION',
      companionMessage: BIRTHDAY_CONFIG.finaleHugLines[0]?.text ?? 'Happy Birthday, Sonakshi ❤️',
    })
  },

  advanceFinaleStep: () => {
    const { finalePhase, finaleStepIndex } = get()
    if (finalePhase === 'journey_invite') {
      const next = finaleStepIndex + 1
      if (next >= BIRTHDAY_CONFIG.finaleInviteLines.length) {
        set({
          finalePhase: get().currentZone === 'secret-garden' ? 'in_garden' : 'guiding',
          finaleStepIndex: 0,
          companionState: 'FOLLOW',
          companionMessage:
            'Follow the golden lanterns past the Rose Garden Moon Gate into the Secret Garden! ✨',
        })
      } else {
        set({ finaleStepIndex: next })
      }
    } else if (finalePhase === 'celebrating') {
      const next = finaleStepIndex + 1
      if (next >= BIRTHDAY_CONFIG.finaleCelebrationLines.length) {
        get().startSynchronizedHug()
      } else {
        set({ finaleStepIndex: next })
      }
    } else if (finalePhase === 'hugging') {
      const next = finaleStepIndex + 1
      if (next >= BIRTHDAY_CONFIG.finaleHugLines.length) {
        set({
          finalePhase: 'letter',
          finaleStepIndex: 0,
          gameMode: 'FINALE',
        })
      } else {
        set({ finaleStepIndex: next })
      }
    }
  },

  skipFinaleStep: () => {
    const { finalePhase } = get()
    if (finalePhase === 'journey_invite') {
      set({
        finalePhase: 'guiding',
        finaleStepIndex: 0,
        companionState: 'FOLLOW',
      })
    } else if (finalePhase === 'guiding') {
      get().goToSecretGarden()
    } else if (finalePhase === 'celebrating') {
      get().startSynchronizedHug()
    } else if (finalePhase === 'hugging') {
      set({
        finalePhase: 'letter',
        finaleStepIndex: 0,
        gameMode: 'FINALE',
      })
    }
  },

  goToSecretGarden: () => {
    playSfx('board')
    playerPosition.set(46.25, 0, -29.5)
    companionPosition.set(45.1, 0, -29.9)
    characterMotion.playerYaw = Math.PI * 0.9
    characterMotion.companionYaw = Math.PI * 0.9
    characterMotion.isGrounded = true
    characterMotion.verticalVelocity = 0
    cameraRigState.yaw = 0
    cameraRigState.pitch = 0.24
    cameraRigState.distance = 9.0

    carnivalAudio.requestTheme('secret')

    set({
      currentZone: 'secret-garden',
      visitedZones: get().visitedZones.includes('secret-garden')
        ? get().visitedZones
        : [...get().visitedZones, 'secret-garden'],
      finalePhase: 'in_garden',
      gameMode: 'EXPLORING',
      companionState: 'FOLLOW',
      companionMessage: 'We made it! Walk up to the birthday cake at the gazebo center 🎂✨',
    })
    persistState(extractPersisted(get()))
  },

  startBirthdayCelebration: () => {
    playSfx('celebration')
    emoteChannel.playerEmote = 'none'
    emoteChannel.playerEmoteRemaining = 0
    pairedInteractionState.activeBench = null

    // Position Sonakshi & Tanmay side-by-side in front of the Birthday Table ([49, 0, -36])
    playerPosition.set(47.8, 0, -34.5)
    companionPosition.set(47.15, 0, -35.1)
    const faceTableYaw = Math.atan2(49 - 47.8, -36 - -34.5)
    characterMotion.playerYaw = faceTableYaw
    characterMotion.companionYaw = faceTableYaw
    characterMotion.isGrounded = true
    characterMotion.verticalVelocity = 0

    cameraRigState.yaw = -0.68
    cameraRigState.pitch = 0.26
    cameraRigState.distance = 8.4

    queuePlayerAndCompanionEmote('celebrate')
    carnivalAudio.requestTheme('finale')

    set({
      currentZone: 'secret-garden',
      secretGardenUnlocked: true,
      cakeCandlesLit: true,
      finalePhase: 'celebrating',
      finaleStepIndex: 0,
      gameMode: 'FINALE',
      holdingHands: true,
      activeDialogue: null,
      activeBenchId: null,
      prizeBoothOpen: false,
      scrapbookOpen: false,
      isPaused: false,
      companionState: 'CELEBRATION',
      companionMessage: BIRTHDAY_CONFIG.birthdayHeadline,
    })
  },

  replayFinale: () => {
    set({
      isPaused: false,
      scrapbookOpen: false,
      prizeBoothOpen: false,
    })
    get().startBirthdayCelebration()
  },

  finishFinaleToExploration: () => {
    const firstCompletion = !get().finaleCompleted
    // Ensure Sonakshi & Tanmay stand slightly apart nicely beside the table upon exit
    playerPosition.set(47.6, 0, -33.8)
    companionPosition.set(46.5, 0, -34.3)
    carnivalAudio.requestTheme(resolveMusicTheme('secret-garden', 'completed'))
    set({
      finaleCompleted: true,
      finalePhase: 'completed',
      cakeCandlesLit: true,
      gameMode: 'EXPLORING',
      holdingHands: false,
      companionState: 'FOLLOW',
      companionMessage:
        'The whole carnival is still ours to wander—ride the Sky Wheel, pick roses, or replay anytime! ♡',
    })
    cameraRigState.resetRequested = true
    if (firstCompletion) {
      get().awardTickets(25, 'Birthday Finale Celebration')
    }
    get().syncChapterProgression()
    persistState(extractPersisted(get()))
  },

  startCinematic: (id) => {
    carnivalAudio.unlockAndStart()
    pairedInteractionState.activeBench = null
    cinematicBusState.sceneElapsed = 0
    if (id === 'opening') {
      cinematicBusState.busX = 44
      carnivalAudio.requestTheme('opening')
    } else {
      playerPosition.set(0, 0, 31.2)
      companionPosition.set(-1.1, 0, 31.5)
      characterMotion.playerYaw = 0
      characterMotion.companionYaw = 0
      cinematicBusState.busX = 28
      carnivalAudio.requestTheme('journey_home')
    }
    set({
      gameMode: 'CINEMATIC',
      cinematicId: id,
      cinematicStep: 0,
      isPaused: false,
      prizeBoothOpen: false,
      scrapbookOpen: false,
      activeDialogue: null,
      activeBenchId: null,
      zoneBannerId: null,
      finalePhase: get().finaleCompleted ? 'completed' : get().finalePhase,
    })
  },

  advanceCinematicStep: () => {
    const { cinematicId, cinematicStep } = get()
    if (!cinematicId) return
    const steps = CINEMATIC_STEPS[cinematicId]
    const next = cinematicStep + 1
    if (next < steps.length) {
      if (cinematicId === 'opening' && next === steps.length - 1) {
        // Place both characters outside bus stop looking north into Welcome Arch
        playerPosition.set(0, 0, 34.4)
        companionPosition.set(-1.25, 0, 34.9)
        characterMotion.playerYaw = Math.PI
        characterMotion.companionYaw = Math.PI
      }
      set({ cinematicStep: next })
      return
    }

    // Complete current cinematic cleanly
    if (cinematicId === 'opening') {
      playerPosition.set(0, 0, 34.0)
      companionPosition.set(-1.25, 0, 34.6)
      characterMotion.playerYaw = Math.PI
      characterMotion.companionYaw = Math.PI
      cameraRigState.resetRequested = true
      carnivalAudio.requestTheme('entrance')
      set({
        gameMode: 'EXPLORING',
        cinematicId: null,
        cinematicStep: 0,
        openingCompleted: true,
        currentZone: 'grand-entrance',
        zoneBannerId: 'grand-entrance',
        zoneBannerKey: get().zoneBannerKey + 1,
        companionState: 'FOLLOW',
        companionMessage: `Happy Birthday, ${BIRTHDAY_CONFIG.recipientName}! Walk north through the arch whenever you’re ready ✨`,
      })
      get().syncChapterProgression()
      persistState(extractPersisted(get()))
    } else {
      carnivalAudio.requestTheme('credits')
      set({
        gameMode: 'CREDITS',
        cinematicId: null,
        cinematicStep: 0,
        endingCompleted: true,
      })
      get().syncChapterProgression()
      persistState(extractPersisted(get()))
    }
  },

  skipCinematic: () => {
    const { cinematicId } = get()
    if (!cinematicId) return
    if (cinematicId === 'opening') {
      playerPosition.set(0, 0, 34.0)
      companionPosition.set(-1.25, 0, 34.6)
      characterMotion.playerYaw = Math.PI
      characterMotion.companionYaw = Math.PI
      cameraRigState.resetRequested = true
      carnivalAudio.requestTheme('entrance')
      set({
        gameMode: 'EXPLORING',
        cinematicId: null,
        cinematicStep: 0,
        openingCompleted: true,
        currentZone: 'grand-entrance',
        companionState: 'FOLLOW',
        companionMessage: `Right on time! Let’s explore Main Carnival Plaza together ✨`,
      })
      get().syncChapterProgression()
      persistState(extractPersisted(get()))
    } else {
      carnivalAudio.requestTheme('credits')
      set({
        gameMode: 'CREDITS',
        cinematicId: null,
        cinematicStep: 0,
        endingCompleted: true,
      })
      get().syncChapterProgression()
      persistState(extractPersisted(get()))
    }
  },

  replayOpening: () => get().startCinematic('opening'),
  replayJourneyHome: () => get().startCinematic('journey_home'),

  exitCreditsToExploration: () => {
    playerPosition.set(0, 0, 32)
    companionPosition.set(-1.35, 0, 32.65)
    characterMotion.playerYaw = Math.PI
    characterMotion.companionYaw = Math.PI
    cameraRigState.resetRequested = true
    carnivalAudio.requestTheme('entrance')
    set({
      gameMode: 'EXPLORING',
      currentZone: 'grand-entrance',
      cinematicId: null,
      cinematicStep: 0,
      companionState: 'FOLLOW',
      companionMessage: 'Back at Our Little Carnival—every attraction & rose is still yours to enjoy! ♡',
    })
  },

  syncChapterProgression: () => {
    const s = get()
    const evalRes = evaluateStoryChapters({
      openingCompleted: s.openingCompleted,
      visitedZones: s.visitedZones,
      completedMiniGames: s.completedMiniGames,
      collectedRoseIds: s.collectedRoseIds,
      giftRoseCount: s.giftRoses.length,
      finaleCompleted: s.finaleCompleted,
      endingCompleted: s.endingCompleted,
    })
    if (evalRes.currentChapter.number > s.lastAnnouncedChapter) {
      set({
        lastAnnouncedChapter: evalRes.currentChapter.number,
        chapterBanner: evalRes.currentChapter,
      })
    }
  },

  dismissChapterBanner: () => set({ chapterBanner: null }),
  setFullscreen: (isFullscreen) => set({ isFullscreen }),
  toggleFullscreen: () => {
    if (typeof document === 'undefined') return
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {})
    } else {
      document.exitFullscreen?.().catch(() => {})
    }
  },

  showToast: (text, accent = '#ffd59b') => {
    set((s) => ({
      toastCounter: s.toastCounter + 1,
      feedbackToast: { id: s.toastCounter + 1, text, accent },
    }))
  },

  dismissToast: () => set({ feedbackToast: null }),

  resetProgress: () => {
    resetDialogueCooldowns()
    pairedInteractionState.activeBench = null
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(STORAGE_KEY)
      } catch {
        // ignore
      }
    }
    set({
      ...DEFAULT_SAVE,
      currentZone: 'grand-entrance',
      zoneBannerId: 'grand-entrance',
      zoneBannerKey: get().zoneBannerKey + 1,
      activeDialogue: null,
      dialogueLineIndex: 0,
      activeBenchId: null,
      finalePhase: 'locked',
      finaleStepIndex: 0,
      cakeCandlesLit: false,
      cinematicId: null,
      cinematicStep: 0,
      chapterBanner: null,
      lastAnnouncedChapter: 1,
      ownedPrizes: [],
      unlockedMysteryGifts: [],
      unlockedKeepsakes: [],
      collectedStarIds: [],
      collectedRoseIds: [],
      giftRoses: [],
      completedRides: [],
      completedMiniGames: [],
      unlockedLetterIds: [],
      unlockedWishIds: [],
      companionMessage: `Fresh evening started! Happy Birthday, ${BIRTHDAY_CONFIG.recipientName} ✨`,
    })
  },

  setCameraSensitivity: (cameraSensitivity) => {
    set({ cameraSensitivity })
    persistState(extractPersisted(get()))
  },
  setAudioMuted: (audioMuted) => {
    set({ audioMuted })
    carnivalAudio.syncVolumes()
    persistState(extractPersisted(get()))
  },
  setAudioVolume: (audioVolume) => {
    set({ audioVolume })
    persistState(extractPersisted(get()))
  },
  setMusicVolume: (musicVolume) => {
    set({ musicVolume })
    carnivalAudio.syncVolumes()
    persistState(extractPersisted(get()))
  },
  setAmbienceVolume: (ambienceVolume) => {
    set({ ambienceVolume })
    carnivalAudio.syncVolumes()
    persistState(extractPersisted(get()))
  },
  setShowTouchControls: (showTouchControls) => set({ showTouchControls }),
  setTouchMove: (x, y) => set({ touchMove: { x, y } }),
  setTouchSprint: (touchSprint) => set({ touchSprint }),
  triggerTouchJump: () => set((s) => ({ touchJumpCounter: s.touchJumpCounter + 1 })),
}))
