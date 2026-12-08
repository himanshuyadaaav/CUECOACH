import {
  AccessibilityRegular,
  CameraRegular,
  DesktopRegular,
  HeartRegular,
  PersonRegular,
  PuzzleCubeRegular,
  ShieldCheckmarkRegular,
  SparkleRegular,
} from '@fluentui/react-icons'
import type { NavigationId } from '../app/types'

interface HomePageProps {
  onNavigate: (id: NavigationId) => void
}

export function HomePage({ onNavigate }: HomePageProps) {
  return (
    <div className="page-stack home-page">
      <section className="home-hero">
        <div className="hero-copy">
          <p className="eyebrow">Welcome to CueCoach</p>
          <h1>
            <span>Understand the moment.</span>
            <span className="hero-heading-accent">Choose what to say next.</span>
          </h1>
          <p className="hero-description">A private space to explore possible social cues, learn through real-life scenarios, and build confidence at your own pace.</p>
          <div className="hero-note"><SparkleRegular aria-hidden="true" /><span>Curiosity over assumptions, at your pace.</span></div>
        </div>

        <div className="hero-art" aria-hidden="true">
          <div className="hero-orbit hero-orbit-one" />
          <div className="hero-orbit hero-orbit-two" />
          <div className="hero-callout hero-callout-top"><SparkleRegular /><span>Take a moment</span></div>
          <div className="hero-person">
            <div className="person-hair" />
            <div className="person-face"><PersonRegular /></div>
            <div className="person-body" />
          </div>
          <div className="hero-laptop"><div className="laptop-screen"><DesktopRegular /><span>Let’s explore</span></div><div className="laptop-base" /></div>
          <div className="hero-callout hero-callout-bottom"><span className="callout-dot" /><span>One cue at a time</span></div>
          <span className="hero-sparkle hero-sparkle-one"><SparkleRegular /></span>
          <span className="hero-sparkle hero-sparkle-two"><SparkleRegular /></span>
        </div>
      </section>

      <section className="feature-grid" aria-label="Explore CueCoach">
        <button className="feature-card feature-card-live" type="button" onClick={() => onNavigate('live-coach')}>
          <span className="feature-icon"><CameraRegular aria-hidden="true" /></span>
          <span className="feature-card-copy">
            <strong>Live Coach</strong>
            <span>Explore possible facial-expression cues in real time with your camera.</span>
            <span className="feature-action">Open Live Coach <span aria-hidden="true">→</span></span>
          </span>
          <CameraRegular className="feature-decoration" aria-hidden="true" />
        </button>
        <button className="feature-card feature-card-practice" type="button" onClick={() => onNavigate('practice')}>
          <span className="feature-icon"><PuzzleCubeRegular aria-hidden="true" /></span>
          <span className="feature-card-copy">
            <strong>Practice Arena</strong>
            <span>Learn through interactive scenarios and get gentle feedback.</span>
            <span className="feature-action">Start Practicing <span aria-hidden="true">→</span></span>
          </span>
          <span className="practice-decoration" aria-hidden="true"><span>✓</span><span>✓</span><span>•</span></span>
        </button>
      </section>

      <section className="info-grid" aria-label="About CueCoach">
        <article className="info-card">
          <span className="info-icon info-icon-mint"><ShieldCheckmarkRegular aria-hidden="true" /></span>
          <div><h2>Privacy comes first</h2><p>Camera processing stays in your browser. Only short text descriptions are sent to AI when you request an explanation.</p></div>
        </article>
        <article className="info-card">
          <span className="info-icon info-icon-pink"><HeartRegular aria-hidden="true" /></span>
          <div><h2>Learn at your own pace</h2><p>There is no pressure to get everything right. Practice and explore at a pace that feels comfortable for you.</p></div>
        </article>
        <article className="info-card">
          <span className="info-icon info-icon-lavender"><AccessibilityRegular aria-hidden="true" /></span>
          <div><h2>You choose what feels right</h2><p>Cues can have many possible meanings. CueCoach helps you consider options so you can choose a respectful response.</p></div>
        </article>
      </section>
    </div>
  )
}
