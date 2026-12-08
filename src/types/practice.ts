export interface PracticeAnswer {
  id: string
  label: string
}

export interface PracticeQuestion {
  id: string
  prompt: string
  cueDescription: string
  answers: PracticeAnswer[]
  correctAnswerId: string
  supportiveFeedback: string
  source: 'demo'
}
