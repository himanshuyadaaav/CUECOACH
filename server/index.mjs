import 'dotenv/config'
import express from 'express'
import { explainCue, GeminiServiceError } from './services/geminiService.mjs'

const app = express()
const PORT = 3001
const EXPRESSION_LABELS = new Set(['Neutral', 'Happiness', 'Surprise', 'Sadness', 'Anger', 'Disgust', 'Fear', 'Contempt'])
const OBSERVED_MOVEMENTS = new Set([
  'The mouth appears open.',
  'One or both eyebrows appear raised.',
  'One or both eyebrows appear lowered.',
  'The eyes appear more open.',
  'One or both eyes appear partly closed or blinking.',
  'The mouth corners show upward movement.',
  'The mouth corners show downward movement.',
])
const ALLOWED_REQUEST_KEYS = new Set(['expressionLabel', 'observedMovements', 'language'])

app.disable('x-powered-by')
app.use(express.json({ limit: '8kb', strict: true }))

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok' })
})

app.post('/api/explainCue', async (request, response, next) => {
  const body = request.body
  if (!body || typeof body !== 'object' || Array.isArray(body)
    || Object.keys(body).some((key) => !ALLOWED_REQUEST_KEYS.has(key))) {
    response.status(400).json({ error: { code: 'INVALID_REQUEST', message: 'Send only an expression label, observed movements, and language.' } })
    return
  }

  const { expressionLabel, observedMovements, language } = body
  if (typeof expressionLabel !== 'string' || !EXPRESSION_LABELS.has(expressionLabel)) {
    response.status(400).json({ error: { code: 'INVALID_EXPRESSION', message: 'Choose a supported expression label.' } })
    return
  }
  if (!Array.isArray(observedMovements) || observedMovements.length > OBSERVED_MOVEMENTS.size
    || observedMovements.some((movement) => typeof movement !== 'string' || !OBSERVED_MOVEMENTS.has(movement))) {
    response.status(400).json({ error: { code: 'INVALID_MOVEMENTS', message: 'Observed movements must be selected from the supported movement descriptions.' } })
    return
  }
  if (typeof language !== 'string' || language.trim().length === 0 || language.length > 40
    || !/^[\p{L}\p{M}\p{N} ()-]+$/u.test(language.trim())) {
    response.status(400).json({ error: { code: 'INVALID_LANGUAGE', message: 'Enter a language name using letters, spaces, or hyphens.' } })
    return
  }

  try {
    const result = await explainCue({
      expressionLabel,
      observedMovements,
      language: language.trim(),
    })
    response.json(result)
  } catch (error) {
    if (error instanceof GeminiServiceError) {
      response.status(error.status).json({ error: { code: error.code, message: error.message } })
      return
    }
    next(error)
  }
})

app.use((error, _request, response, _next) => {
  if (error?.type === 'entity.parse.failed') {
    response.status(400).json({ error: { code: 'INVALID_JSON', message: 'Request body must be valid JSON.' } })
    return
  }
  if (error?.type === 'entity.too.large') {
    response.status(413).json({ error: { code: 'REQUEST_TOO_LARGE', message: 'Request body is too large.' } })
    return
  }
  response.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'The coaching service encountered an unexpected error.' } })
})

app.listen(PORT, '127.0.0.1', () => {
  console.log(`CueCoach API listening on http://127.0.0.1:${PORT}`)
})
