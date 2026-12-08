import { ShieldCheckmarkRegular } from '@fluentui/react-icons'
import { useRef, useState } from 'react'
import type { CueResult } from '../types/cue'
import type { ExplanationResult } from '../types/explanation'
import { CueCard } from '../features/live-coach/CueCard'
import { ExplanationCard } from '../features/live-coach/ExplanationCard'
import { ExpressionPredictionCard } from '../features/live-coach/ExpressionPredictionCard'
import { LiveCamera } from '../features/live-coach/LiveCamera'
import { ResponseSuggestions } from '../features/live-coach/ResponseSuggestions'
import { getExplanation } from '../services/explanationService'
import type { ExpressionPredictionState } from '../types/expression'
import type { FacialCueDescription } from '../utils/facialCueAnalyzer'

interface ContextualExplanation {
  contextKey: string
  result: ExplanationResult
}

interface ContextualError {
  contextKey: string
  message: string
}

export function LiveCoachPage() {
  const [faceDetected, setFaceDetected] = useState(false)
  const [movementDescriptions, setMovementDescriptions] = useState<FacialCueDescription[]>([])
  const [expressionPrediction, setExpressionPrediction] = useState<ExpressionPredictionState>({ status: 'idle' })
  const [explanation, setExplanation] = useState<ContextualExplanation | null>(null)
  const [explanationError, setExplanationError] = useState<ContextualError | null>(null)
  const [pendingContextKey, setPendingContextKey] = useState<string | null>(null)
  const requestInFlightRef = useRef(false)
  const requestIdRef = useRef(0)

  const expressionLabel = expressionPrediction.status === 'ready' ? expressionPrediction.result.label : null
  const observedMovements = movementDescriptions.map((movement) => movement.description)
  const contextKey = expressionLabel ? JSON.stringify([expressionLabel, observedMovements]) : null
  const contextKeyRef = useRef<string | null>(contextKey)
  contextKeyRef.current = contextKey

  const cue: CueResult = {
    id: 'live-face-movements',
    label: faceDetected
      ? movementDescriptions.length > 0 ? 'Observed facial movements' : 'No prominent movement description'
      : 'Waiting for a face',
    description: faceDetected
      ? observedMovements.join(' ')
        || 'No movement description is above the display threshold at this moment.'
      : 'Start the camera and position a face in view to see observable movement descriptions.',
    score: null,
    source: 'movement',
  }

  const currentExplanation = explanation?.contextKey === contextKey ? explanation.result : null
  const currentError = explanationError?.contextKey === contextKey ? explanationError.message : null
  const isBusy = pendingContextKey !== null
  const isLoading = isBusy && pendingContextKey === contextKey

  const handleExpressionChange = (prediction: ExpressionPredictionState) => {
    setExpressionPrediction(prediction)
    if (prediction.status !== 'ready') {
      requestIdRef.current += 1
      setExplanation(null)
      setExplanationError(null)
    }
  }

  const explainCurrentCue = async () => {
    if (!contextKey || !expressionLabel || requestInFlightRef.current) return

    requestInFlightRef.current = true
    const requestId = ++requestIdRef.current
    const requestContextKey = contextKey
    setPendingContextKey(requestContextKey)
    setExplanation(null)
    setExplanationError(null)

    try {
      const result = await getExplanation({
        expressionLabel,
        observedMovements,
        language: 'English',
      })
      if (requestId === requestIdRef.current && contextKeyRef.current === requestContextKey) {
        setExplanation({ contextKey: requestContextKey, result })
      }
    } catch (error) {
      if (requestId === requestIdRef.current && contextKeyRef.current === requestContextKey) {
        setExplanationError({
          contextKey: requestContextKey,
          message: error instanceof Error ? error.message : 'The explanation could not be generated. Please retry.',
        })
      }
    } finally {
      requestInFlightRef.current = false
      setPendingContextKey(null)
    }
  }

  return (
    <div className="page-stack live-coach-page">
      <div className="page-heading-row">
        <div>
          <p className="eyebrow">A moment to notice</p>
          <h1>Live Coach</h1>
          <p className="page-intro">Explore possible cues in real time. These are observations, not conclusions.</p>
        </div>
        <span className="privacy-badge"><ShieldCheckmarkRegular aria-hidden="true" />On-device video processing</span>
      </div>

      <div className="live-coach-grid">
        <LiveCamera onObservationChange={(detected, movements) => {
          setFaceDetected(detected)
          setMovementDescriptions(movements)
        }} onExpressionChange={handleExpressionChange} />
        <div className="live-analysis-stack">
          <ExpressionPredictionCard prediction={expressionPrediction} faceDetected={faceDetected} />
          <CueCard cue={cue} movements={movementDescriptions} faceDetected={faceDetected} />
        </div>
      </div>

      <div className="live-support-grid">
        <ExplanationCard
          explanation={currentExplanation}
          canExplain={Boolean(contextKey) && !isBusy}
          isLoading={isLoading}
          isBusy={isBusy}
          error={currentError}
          onExplain={() => void explainCurrentCue()}
        />
        <ResponseSuggestions suggestions={currentExplanation?.suggestedResponses ?? []} />
      </div>
    </div>
  )
}
