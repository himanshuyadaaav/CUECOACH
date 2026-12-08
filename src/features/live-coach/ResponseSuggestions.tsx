import { ChatBubblesQuestionRegular, ChatRegular } from '@fluentui/react-icons'

interface ResponseSuggestionsProps {
  suggestions: string[]
}

export function ResponseSuggestions({ suggestions }: ResponseSuggestionsProps) {
  return (
    <section className="card suggestions-card" aria-labelledby="suggestions-heading">
      <div className="suggestions-heading">
        <span className="suggestions-icon" aria-hidden="true"><ChatBubblesQuestionRegular /></span>
        <div><p className="eyebrow">Gentle conversation starters</p><h2 id="suggestions-heading">Possible things to say</h2></div>
      </div>
      {suggestions.length > 0 ? (
        <ul className="suggestion-list">
          {suggestions.map((suggestion) => <li key={suggestion}><ChatRegular aria-hidden="true" /><span>{suggestion}</span></li>)}
        </ul>
      ) : (
        <p className="muted suggestions-empty">Your suggested responses will appear here after an explanation.</p>
      )}
      <p className="muted suggestion-reminder">Choose a phrase only if it feels right for you.</p>
    </section>
  )
}
