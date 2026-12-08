/** Indicates whether a cue is demo content, a model result, or an observable movement description. */
export type CueSource = 'demo' | 'model' | 'movement'

export interface CueResult {
  id: string
  label: string
  description: string
  /** Unavailable values must remain null; never invent a confidence score. */
  score: number | null
  source: CueSource
  observedAt?: string
}
