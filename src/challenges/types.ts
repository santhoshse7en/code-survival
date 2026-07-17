export type ChallengeDifficulty = 'easy' | 'medium' | 'hard'

export interface ChallengeExample {
  input: string
  output: string
}

export interface Challenge {
  id: string
  title: string
  difficulty: ChallengeDifficulty
  prompt: string
  examples: ChallengeExample[]
  starterCode: string
  /** Python executed after the player's code; raises on failure. */
  testScript: string
}
