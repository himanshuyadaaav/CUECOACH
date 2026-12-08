import { navigationItems } from '../../app/navigation'
import type { NavigationId } from '../../app/types'

interface AppHeaderProps {
  activeItem: NavigationId
}

export function AppHeader({ activeItem }: AppHeaderProps) {
  const currentPage = navigationItems.find((item) => item.id === activeItem)

  return (
    <header className="app-header">
      <p className="header-context">
        <span>CueCoach</span>
        <span className="header-divider" aria-hidden="true">/</span>
        <strong>{currentPage?.label ?? 'Welcome'}</strong>
      </p>
      <p className="header-note">A calm space to explore, learn, and practise</p>
    </header>
  )
}
