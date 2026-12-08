import { EmojiRegular, InfoRegular } from '@fluentui/react-icons'
import type { ExpressionPredictionState } from '../../types/expression'

interface ExpressionPredictionCardProps {
  prediction: ExpressionPredictionState
  faceDetected: boolean
}

export function ExpressionPredictionCard({ prediction, faceDetected }: ExpressionPredictionCardProps) {
  let title = 'Waiting for a face'
  let content = 'A face must be in view before the model can classify a crop.'
  if (prediction.status === 'loading') {
    title = 'Analyzing face'
    content = 'Loading the local FER+ model and analyzing the face crop…'
  } else if (prediction.status === 'error') {
    title = 'Prediction unavailable'
    content = prediction.message
  } else if (prediction.status === 'ready') {
    title = 'Possible facial-expression category'
    content = prediction.result.label
  } else if (faceDetected) {
    title = 'Face detected'
    content = 'Waiting for the next local classification.'
  }

  return (
    <section className="card prediction-card" aria-live="polite" aria-labelledby="prediction-heading">
      <div className="prediction-heading">
        <span className="prediction-icon" aria-hidden="true"><EmojiRegular /></span>
        <div className="prediction-heading-copy">
          <p className="eyebrow"><span className="prediction-badge">Experimental</span></p>
          <h2 id="prediction-heading">Expression prediction</h2>
        </div>
      </div>
      <div className={`prediction-state${prediction.status === 'error' ? ' prediction-state-error' : ''}`}>
        <span className="prediction-state-icon" aria-hidden="true"><EmojiRegular /></span>
        <div className="prediction-state-copy">
          <h3>{title}</h3>
          <p>{content}</p>
          {prediction.status === 'ready' && prediction.result.score !== null && (
            <p className="prediction-score">Normalized model score: {(prediction.result.score * 100).toFixed(1)}%.</p>
          )}
        </div>
      </div>
      <p className="safety-note"><InfoRegular aria-hidden="true" /><span>Predictions are experimental and do not establish someone’s feelings. Scores are uncalibrated model outputs, not probabilities that someone feels an emotion.</span></p>
    </section>
  )
}
