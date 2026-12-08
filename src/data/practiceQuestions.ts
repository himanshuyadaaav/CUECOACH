import type { PracticeQuestion } from '../types/practice'

/** Demo practice scenarios for learning about observable cues and respectful clarification. */
export const practiceQuestions: PracticeQuestion[] = [
  {
    id: 'demo-group-project',
    prompt: 'A classmate looks away while you explain an idea.',
    cueDescription: 'Looking away can have many explanations. What could you do next?',
    answers: [
      { id: 'check-in', label: 'Ask if they would like you to repeat or clarify anything.' },
      { id: 'assume', label: 'Assume they are not interested and stop talking.' },
      { id: 'wait', label: 'Pause and give them a moment to respond.' },
    ],
    correctAnswerId: 'check-in',
    supportiveFeedback: 'There are several reasonable options. A direct, kind check-in can help you learn what they need.',
    source: 'demo',
  },
  {
    id: 'demo-raised-eyebrows',
    prompt: 'During a conversation, someone raises their eyebrows briefly.',
    cueDescription: 'Eyebrow movement is observable, but its meaning can depend on the person and context.',
    answers: [
      { id: 'ask-about-meaning', label: 'Stay curious and ask a gentle question if you need clarification.' },
      { id: 'assume-surprised', label: 'Decide they are definitely surprised and respond to that assumption.' },
      { id: 'copy-expression', label: 'Copy the expression so they know you noticed it.' },
    ],
    correctAnswerId: 'ask-about-meaning',
    supportiveFeedback: 'Raised eyebrows can have different meanings or happen without a clear message. Context and a kind question are more reliable than guessing.',
    source: 'demo',
  },
  {
    id: 'demo-expression-not-proof',
    prompt: 'A friend’s face looks different from what you expected while you are talking.',
    cueDescription: 'A facial expression alone cannot establish what someone feels or thinks.',
    answers: [
      { id: 'check-context', label: 'Consider what is happening in the conversation and ask how they would like to continue.' },
      { id: 'decide-feeling', label: 'Treat the expression as proof that they dislike your idea.' },
      { id: 'ignore-everything', label: 'Ignore their words and focus only on their face.' },
    ],
    correctAnswerId: 'check-context',
    supportiveFeedback: 'Faces do not tell the whole story. Listening to words, considering the situation, and checking in respectfully can give you more useful information.',
    source: 'demo',
  },
  {
    id: 'demo-unclear-meaning',
    prompt: 'Someone says, “Maybe we can do that another time,” and you are unsure what they mean.',
    cueDescription: 'The words may be unclear without more context; guessing can lead to misunderstandings.',
    answers: [
      { id: 'polite-clarification', label: 'Ask, “Would you like to choose another time, or would you prefer not to?”' },
      { id: 'assume-no', label: 'Assume they never want to meet and end the conversation.' },
      { id: 'demand-answer', label: 'Demand that they explain themselves immediately.' },
    ],
    correctAnswerId: 'polite-clarification',
    supportiveFeedback: 'A calm, specific question makes room for the other person to clarify their preference without requiring you to guess.',
    source: 'demo',
  },
  {
    id: 'demo-conversation-context',
    prompt: 'Someone is quiet during a busy group conversation.',
    cueDescription: 'Quietness may relate to the setting, timing, preference, or many other things.',
    answers: [
      { id: 'offer-choice', label: 'Consider the busy setting and, if appropriate, offer a low-pressure way to join in.' },
      { id: 'label-rude', label: 'Decide they are being rude because they are not speaking.' },
      { id: 'speak-for-them', label: 'Answer questions for them without checking first.' },
    ],
    correctAnswerId: 'offer-choice',
    supportiveFeedback: 'Context matters. Offering a choice without pressure respects the person and avoids treating quietness as proof of a particular feeling.',
    source: 'demo',
  },
  {
    id: 'demo-clarification-support',
    prompt: 'A classmate asks you to repeat part of what you said.',
    cueDescription: 'They have directly asked for clarification, so you can respond to that request.',
    answers: [
      { id: 'repeat-kindly', label: 'Repeat or rephrase the idea and ask whether that helped.' },
      { id: 'blame-them', label: 'Tell them they should have been listening.' },
      { id: 'guess-problem', label: 'Assume they are upset and change the subject.' },
    ],
    correctAnswerId: 'repeat-kindly',
    supportiveFeedback: 'Responding to the request directly is supportive. A simple follow-up lets them tell you whether they need anything else.',
    source: 'demo',
  },
]
