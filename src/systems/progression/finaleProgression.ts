export const SECRET_GARDEN_REQUIREMENTS = {
  starsRequired: 4,
  lettersRequired: 2,
} as const

export interface SecretGardenProgress {
  starsCount: number
  starsRequired: number
  lettersCount: number
  lettersRequired: number
  isReady: boolean
  summaryLabel: string
}

export function getSecretGardenProgress(
  collectedStarIds: string[],
  unlockedLetterIds: string[],
): SecretGardenProgress {
  const starsCount = collectedStarIds.length
  const lettersCount = unlockedLetterIds.length
  const { starsRequired, lettersRequired } = SECRET_GARDEN_REQUIREMENTS
  const isReady = starsCount >= starsRequired && lettersCount >= lettersRequired

  return {
    starsCount,
    starsRequired,
    lettersCount,
    lettersRequired,
    isReady,
    summaryLabel: `✦ ${Math.min(starsCount, starsRequired)}/${starsRequired} Stars · 💌 ${Math.min(lettersCount, lettersRequired)}/${lettersRequired} Letters`,
  }
}
