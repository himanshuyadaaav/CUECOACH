import {
  HomeRegular,
  VideoRegular,
  PuzzleCubeRegular,
} from '@fluentui/react-icons'
import { navigationItems } from '../../app/navigation'
import type { NavigationId } from '../../app/types'

interface BottomNavigationProps {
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

export function BottomNavigation({ activeItem, onNavigate }: BottomNavigationProps) {
  return (
    <nav className="bottom-navigation" aria-label="Main navigation">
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
  )
}
