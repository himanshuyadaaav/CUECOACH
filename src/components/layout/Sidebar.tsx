import {
  BrainCircuitRegular,
  HomeRegular,
  ShieldCheckmarkRegular,
  VideoRegular,
  PuzzleCubeRegular,
} from '@fluentui/react-icons'
import { navigationItems } from '../../app/navigation'
import type { NavigationId } from '../../app/types'

interface SidebarProps {
  activeItem: NavigationId
  onNavigate: (id: NavigationId) => void
}

function NavigationIcon({ id }: { id: NavigationId }) {
  switch (id) {
    case 'home': return <HomeRegular aria-hidden="true" />
    case 'live-coach': return <VideoRegular aria-hidden="true" />
    case 'practice': return <PuzzleCubeRegular aria-hidden="true" />
  }
}

export function Sidebar({ activeItem, onNavigate }: SidebarProps) {
  return (
    <aside className="sidebar-shell">
      <button className="sidebar-brand" type="button" onClick={() => onNavigate('home')} aria-label="CueCoach home">
        <span className="brand-mark"><BrainCircuitRegular aria-hidden="true" /></span>
        <span className="brand-copy">
          <strong>CueCoach</strong>
          <small>Social cues, explained.</small>
        </span>
      </button>

      <nav className="sidebar" aria-label="Main navigation">
        <p className="nav-section-label">Your space</p>
        {navigationItems.map((item) => (
          <button
            className="nav-button"
            key={item.id}
            type="button"
            aria-current={activeItem === item.id ? 'page' : undefined}
            onClick={() => onNavigate(item.id)}
          >
            <NavigationIcon id={item.id} />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <section className="privacy-sidebar-card" aria-labelledby="sidebar-privacy-heading">
        <ShieldCheckmarkRegular aria-hidden="true" />
        <h2 id="sidebar-privacy-heading">Your privacy matters</h2>
        <p>Video is processed on your device. Only text descriptions are shared with AI when you request an explanation.</p>
      </section>
    </aside>
  )
}
