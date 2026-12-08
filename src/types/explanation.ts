export interface ExplanationResult {
  possibleInterpretations: [string, string]
  suggestedResponses: [string, string]
  reminder: string
  source: 'demo' | 'gemini'
}
