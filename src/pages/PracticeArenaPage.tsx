import { useState } from 'react'
import { practiceQuestions } from '../data/practiceQuestions'
import { AnswerOptions } from '../features/practice/AnswerOptions'
import { PracticeFeedback } from '../features/practice/PracticeFeedback'
import { PracticeQuestion } from '../features/practice/PracticeQuestion'
import type { PracticeQuestion as PracticeQuestionType } from '../types/practice'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isValidPracticeQuestionList(value: unknown): value is PracticeQuestionType[] {
  if (!Array.isArray(value)) return false

  const questionIds = new Set<string>()
  for (const question of value) {
    if (
      !isRecord(question) ||
      typeof question.id !== 'string' || question.id.trim() === '' ||
      typeof question.prompt !== 'string' || question.prompt.trim() === '' ||
      typeof question.cueDescription !== 'string' || question.cueDescription.trim() === '' ||
      typeof question.correctAnswerId !== 'string' || question.correctAnswerId.trim() === '' ||
      typeof question.supportiveFeedback !== 'string' || question.supportiveFeedback.trim() === '' ||
      question.source !== 'demo' ||
      !Array.isArray(question.answers) || question.answers.length === 0 ||
      questionIds.has(question.id)
    ) return false

    const answerIds = new Set<string>()
    for (const answer of question.answers) {
      if (
        !isRecord(answer) ||
        typeof answer.id !== 'string' || answer.id.trim() === '' ||
        typeof answer.label !== 'string' || answer.label.trim() === '' ||
        answerIds.has(answer.id)
      ) return false
      answerIds.add(answer.id)
    }

    if (!answerIds.has(question.correctAnswerId)) return false
    questionIds.add(question.id)
  }

  return true
}

export function PracticeArenaPage() {
  const [questionIndex, setQuestionIndex] = useState(0)
  const [selectedAnswerId, setSelectedAnswerId] = useState<string | null>(null)
  const [submittedAnswers, setSubmittedAnswers] = useState<Record<string, string>>({})

  if (!isValidPracticeQuestionList(practiceQuestions)) {
    return (
      <div className="page-stack">
        <h1>Practice Arena</h1>
        <section className="state-card" role="alert">
          <h2>Practice questions are unavailable</h2>
          <p>The practice question data is empty or incomplete. Please try again later.</p>
        </section>
      </div>
    )
  }

  if (practiceQuestions.length === 0) {
    return (
      <div className="page-stack">
        <h1>Practice Arena</h1>
        <section className="state-card" role="status">
          <p>No practice questions are available yet.</p>
        </section>
      </div>
    )
  }

  const question = practiceQuestions[questionIndex]
  if (!question) {
    return (
      <div className="page-stack">
        <h1>Practice Arena</h1>
        <section className="state-card" role="alert">
          <p>The current question could not be loaded. Restart the practice session to continue.</p>
          <button type="button" onClick={() => {
            setQuestionIndex(0)
            setSelectedAnswerId(null)
            setSubmittedAnswers({})
          }}>
            Restart Practice
          </button>
        </section>
      </div>
    )
  }

  const submittedAnswerId = submittedAnswers[question.id]
  const isSubmitted = submittedAnswerId !== undefined
  const isCorrect = isSubmitted && submittedAnswerId === question.correctAnswerId
  const correctAnswers = practiceQuestions.reduce((count, item) => (
    submittedAnswers[item.id] === item.correctAnswerId ? count + 1 : count
  ), 0)
  const questionsCompleted = Object.keys(submittedAnswers).length
  const isComplete = isSubmitted && questionIndex === practiceQuestions.length - 1
  const progressPercent = practiceQuestions.length > 0
    ? Math.round((questionsCompleted / practiceQuestions.length) * 100)
    : 0
  const percentage = practiceQuestions.length > 0
    ? Math.round((correctAnswers / practiceQuestions.length) * 100)
    : 0

  const handleSubmit = () => {
    if (!selectedAnswerId || isSubmitted) return
    setSubmittedAnswers((current) => {
      if (current[question.id] !== undefined) return current
      return { ...current, [question.id]: selectedAnswerId }
    })
  }

  const handleNextQuestion = () => {
    if (!isSubmitted || questionIndex >= practiceQuestions.length - 1) return
    setQuestionIndex((current) => current + 1)
    setSelectedAnswerId(null)
  }

  const handleRestart = () => {
    setQuestionIndex(0)
    setSelectedAnswerId(null)
    setSubmittedAnswers({})
  }

  if (isComplete) {
    return (
      <div className="page-stack practice-page">
        <div className="page-heading-row">
          <div><p className="eyebrow">Keep learning at your pace</p><h1>Practice Arena</h1></div>
          <span className="practice-top-mark">Practice Complete</span>
        </div>
        <section className="card results-card" aria-labelledby="practice-complete-heading">
          <p className="eyebrow">Your session</p>
          <h2 id="practice-complete-heading">You finished this practice session</h2>
          <div className="results-score">{correctAnswers}<span>/{practiceQuestions.length}</span></div>
          <p className="results-message">Every conversation is a chance to learn. Keep using curiosity and kind questions.</p>
          <div className="results-summary">
            <span>Correct answers <strong>{correctAnswers}</strong></span>
            <span>Questions completed <strong>{questionsCompleted}/{practiceQuestions.length}</strong></span>
            <span>Percentage <strong>{percentage}%</strong></span>
          </div>
          <button className="primary-action" type="button" onClick={handleRestart}>Restart Practice</button>
        </section>
      </div>
    )
  }

  return (
    <div className="page-stack practice-page">
      <div className="page-heading-row">
        <div>
          <p className="eyebrow">Learn through small moments</p>
          <h1>Practice Arena</h1>
          <p className="page-intro">Try each scenario. Facial and conversational cues can have more than one explanation, so respectful questions can help.</p>
        </div>
        <span className="practice-top-mark">No pressure, just practice</span>
      </div>

      <section className="practice-progress-panel" aria-label="Practice progress">
        <div className="progress-copy">
          <div><span className="progress-kicker">Your progress</span><strong>Question {questionIndex + 1} <span>of {practiceQuestions.length}</span></strong></div>
          <div className="progress-score"><span>Score</span><strong>{correctAnswers}/{practiceQuestions.length}</strong><span className="score-divider" aria-hidden="true">·</span><span>Correct</span><strong>{correctAnswers}</strong></div>
        </div>
        <div className="practice-progress-track" role="progressbar" aria-label="Questions completed" aria-valuemin={0} aria-valuemax={practiceQuestions.length} aria-valuenow={questionsCompleted}>
          <span style={{ width: String(progressPercent) + '%' }} />
        </div>
      </section>

      <PracticeQuestion question={question} />
      <AnswerOptions
        answers={question.answers}
        selectedAnswerId={selectedAnswerId}
        onSelect={setSelectedAnswerId}
        disabled={isSubmitted}
        result={isSubmitted ? (isCorrect ? 'correct' : 'incorrect') : null}
      />
      {!isSubmitted && (
        <div className="practice-actions">
          <button className="primary-action" type="button" onClick={handleSubmit} disabled={!selectedAnswerId}>
            Submit Answer <span aria-hidden="true">→</span>
          </button>
        </div>
      )}
      {isSubmitted && (
        <>
          <PracticeFeedback isCorrect={isCorrect} feedback={question.supportiveFeedback} />
          <div className="practice-actions">
            <button className="primary-action" type="button" onClick={handleNextQuestion}>
              Next Question <span aria-hidden="true">→</span>
            </button>
          </div>
        </>
      )}
    </div>
  )
}
