import { STORY_CHAPTERS } from '../../data/chapters'
import type { StoryChapterDefinition, ZoneId } from '../../types/game'

export interface ChapterEvalInput {
  openingCompleted: boolean
  visitedZones: ZoneId[]
  completedMiniGames: string[]
  collectedRoseIds: string[]
  giftRoseCount: number
  finaleCompleted: boolean
  endingCompleted: boolean
}

export interface EvaluatedChapters {
  currentChapter: StoryChapterDefinition
  completedChapterIds: string[]
  chapters: Array<StoryChapterDefinition & { completed: boolean }>
}

export function evaluateStoryChapters(input: ChapterEvalInput): EvaluatedChapters {
  const ch1Done = input.openingCompleted && input.visitedZones.includes('central-plaza')
  const ch2Done = ch1Done && input.visitedZones.length >= 3
  const ch3Done = ch2Done && input.completedMiniGames.length >= 1
  const ch4Done =
    ch3Done &&
    input.visitedZones.includes('rose-garden') &&
    (input.collectedRoseIds.length >= 1 || input.giftRoseCount >= 1)
  const ch5Done = ch4Done && input.finaleCompleted
  const ch6Done = ch5Done && input.endingCompleted

  const flags = [ch1Done, ch2Done, ch3Done, ch4Done, ch5Done, ch6Done]

  const chapters = STORY_CHAPTERS.map((ch, idx) => ({
    ...ch,
    completed: flags[idx],
  }))

  const completedChapterIds = chapters.filter((c) => c.completed).map((c) => c.id)
  const currentChapter = chapters.find((c) => !c.completed) ?? chapters[chapters.length - 1]

  return { currentChapter, completedChapterIds, chapters }
}
