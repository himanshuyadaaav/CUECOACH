import type { PracticeQuestion as PracticeQuestionType } from '../../types/practice'

interface PracticeQuestionProps {
  question: PracticeQuestionType
}

export function PracticeQuestion({ question }: PracticeQuestionProps) {
  return (
    <section className="card scenario-card">
      <p className="eyebrow"><span className="scenario-badge">Social Scenario</span></p>
      <h2>{question.prompt}</h2>
      <p>{question.cueDescription}</p>
    </section>
  )
}
