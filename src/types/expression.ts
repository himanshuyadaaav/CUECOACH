export const EXPRESSION_LABELS = [
  'Neutral',
  'Happiness',
  'Surprise',
  'Sadness',
  'Anger',
  'Disgust',
  'Fear',
  'Contempt',
] as const

export type ExpressionLabel = (typeof EXPRESSION_LABELS)[number]

export interface ExpressionClassificationResult {
  label: ExpressionLabel
  /** Softmax-normalized model score. This is not a calibrated probability. */
  score: number | null
  scores: Record<ExpressionLabel, number | null>
  source: 'model'
  timestamp: string
}

export type ExpressionPredictionState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'ready'; result: ExpressionClassificationResult }
  | { status: 'error'; message: string }
