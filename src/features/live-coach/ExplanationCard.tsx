import { Button, Spinner } from '@fluentui/react-components'
import { SparkleRegular } from '@fluentui/react-icons'
import type { ExplanationResult } from '../../types/explanation'

interface ExplanationCardProps {
  explanation: ExplanationResult | null
  canExplain: boolean
  isLoading: boolean
  isBusy: boolean
  error: string | null
  onExplain: () => void
}

export function ExplanationCard({ explanation, canExplain, isLoading, isBusy, error, onExplain }: ExplanationCardProps) {
  return (
    <section className="card coaching-card" aria-live="polite" aria-labelledby="explanation-heading">
      <div className="card-title-row">
        <div className="coaching-heading-copy"><p className="eyebrow">User-triggered AI guidance</p><h2 id="explanation-heading">CueCoach AI Assistant</h2><p className="muted">Explore possible interpretations and gentle ways to respond.</p></div>
        <span className="coaching-icon"><SparkleRegular aria-hidden="true" /></span>
      </div>

      {explanation ? (
        <>
          <ul className="interpretation-list">
            {explanation.possibleInterpretations.map((interpretation) => <li key={interpretation}>{interpretation}</li>)}
          </ul>
          <p className="muted">{explanation.reminder}</p>
        </>
      ) : isLoading ? (
        <p><Spinner size="small" label="Generating a cue explanation" /></p>
      ) : error ? (
        <p className="camera-status-error" role="alert">{error}</p>
      ) : isBusy ? (
        <p className="muted">A previous explanation is still being generated. Wait for it to finish before requesting another.</p>
      ) : (
        <p className="muted coaching-empty">Request an explanation to explore possible interpretations.</p>
      )}

      <Button className="teal-button" appearance="primary" icon={<SparkleRegular />} onClick={onExplain} disabled={!canExplain}>
        {isLoading ? 'Generating…' : error ? 'Retry explanation' : explanation ? 'Explain this cue again' : 'Explain this cue →'}
      </Button>
    </section>
  )
}
