import { EyeRegular, InfoRegular } from '@fluentui/react-icons'
import type { CueResult } from '../../types/cue'
import type { FacialCueDescription } from '../../utils/facialCueAnalyzer'

interface CueCardProps {
  cue: CueResult
  movements: FacialCueDescription[]
  faceDetected: boolean
}

export function CueCard({ cue, movements, faceDetected }: CueCardProps) {
  return (
    <section className="card movement-card" aria-labelledby="movements-heading">
      <div className="movement-heading">
        <span className="movement-icon" aria-hidden="true"><EyeRegular /></span>
        <div>
          <p className="eyebrow">Observable movement</p>
          <h2 id="movements-heading">Observed movements</h2>
        </div>
      </div>
      {movements.length > 0 ? (
        <ul className="movement-list">
          {movements.map((movement) => (
            <li key={movement.id}><EyeRegular aria-hidden="true" /><span>{movement.description}</span></li>
          ))}
        </ul>
      ) : (
        <p className="movement-empty">{faceDetected ? cue.description : 'Start the camera and position a face in view to see observable movement descriptions.'}</p>
      )}
      <p className="safety-note"><InfoRegular aria-hidden="true" /><span>Movement descriptions are observations, not conclusions about what someone feels.</span></p>
    </section>
  )
}
