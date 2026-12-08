import type { CueResult } from '../types/cue'
import type { ExplanationResult } from '../types/explanation'

/** Clearly labelled illustrative demo content; not produced by an AI model. */
export const mockCue: CueResult = {
  id: 'demo-raised-brows',
  label: 'Possible sign of uncertainty',
  description: 'Raised brows and a slight head tilt are shown here as an example cue.',
  score: null,
  source: 'demo',
}

export const mockExplanation: ExplanationResult = {
  possibleInterpretations: [
    'This is only one possible interpretation of the example cue.',
    'The person may be unsure, or there may be another explanation.',
  ],
  suggestedResponses: ['Would you like me to explain that another way?', 'Is there anything you would like me to clarify?'],
  reminder: "Facial expressions do not establish someone's feelings.",
  source: 'demo',
}
