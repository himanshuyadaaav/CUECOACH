import type { PracticeAnswer } from '../../types/practice'

interface AnswerOptionsProps {
  answers: PracticeAnswer[]
  selectedAnswerId: string | null
  onSelect: (answerId: string) => void
  disabled?: boolean
  result?: 'correct' | 'incorrect' | null
}

export function AnswerOptions({ answers, selectedAnswerId, onSelect, disabled = false, result = null }: AnswerOptionsProps) {
  return (
    <fieldset className="answer-options" disabled={disabled}>
      <legend>What might you try?</legend>
      {answers.map((answer) => {
        const isSelected = selectedAnswerId === answer.id
        const className = [
          'answer-option',
          isSelected && !disabled && 'is-selected',
          isSelected && result === 'correct' && 'is-correct',
          isSelected && result === 'incorrect' && 'is-incorrect',
        ].filter(Boolean).join(' ')

        return (
          <label className={className} key={answer.id}>
            <input
              type="radio"
              name="practice-answer"
              value={answer.id}
              checked={isSelected}
              onChange={() => onSelect(answer.id)}
            />
            <span>{answer.label}</span>
          </label>
        )
      })}
    </fieldset>
  )
}
