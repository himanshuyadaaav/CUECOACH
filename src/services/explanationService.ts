import type { ExplanationResult } from '../types/explanation'

export interface ExplainCueRequest {
  expressionLabel: string
  observedMovements: string[]
  language: string
}

interface ExplainCueResponse {
  possibleInterpretations: unknown
  suggestedResponses: unknown
  reminder: unknown
  source: unknown
}

function isTwoShortStrings(value: unknown): value is [string, string] {
  return Array.isArray(value)
    && value.length === 2
    && value.every((entry) => typeof entry === 'string' && entry.trim().length > 0 && entry.length <= 240)
}

export async function getExplanation(request: ExplainCueRequest): Promise<ExplanationResult> {
  let response: Response
  try {
    response = await fetch('/api/explainCue', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
    })
  } catch {
    throw new Error('Could not reach the coaching service. Make sure the API server is running, then retry.')
  }

  const payload = await response.json().catch(() => null) as ({ error?: { message?: unknown } } & Partial<ExplainCueResponse>) | null
  if (!response.ok) {
    const message = payload?.error?.message
    throw new Error(typeof message === 'string' ? message : 'The coaching service could not complete the request. Please retry.')
  }

  if (!payload
    || payload.source !== 'gemini'
    || !isTwoShortStrings(payload.possibleInterpretations)
    || !isTwoShortStrings(payload.suggestedResponses)
    || typeof payload.reminder !== 'string'
    || payload.reminder.trim().length === 0
    || payload.reminder.length > 240) {
    throw new Error('The coaching service returned an incomplete response. Please retry.')
  }

  return {
    possibleInterpretations: payload.possibleInterpretations,
    suggestedResponses: payload.suggestedResponses,
    reminder: payload.reminder,
    source: 'gemini',
  }
}
