interface PracticeFeedbackProps {
  isCorrect: boolean
  feedback: string
}

export function PracticeFeedback({ isCorrect, feedback }: PracticeFeedbackProps) {
  const className = ['feedback', isCorrect ? 'feedback-correct' : 'feedback-incorrect'].join(' ')
  return (
    <section className={className} role="status" aria-live="polite">
      <h2>{isCorrect ? 'Correct' : 'Not quite'}</h2>
      <p>{feedback}</p>
    </section>
  )
}
