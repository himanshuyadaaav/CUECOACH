import type { ReactNode } from 'react'
import type { NavigationId } from '../../app/types'
import { AppHeader } from './AppHeader'
import { BottomNavigation } from './BottomNavigation'
import { Sidebar } from './Sidebar'

interface AppShellProps {
  activeItem: NavigationId
  onNavigate: (id: NavigationId) => void
  children: ReactNode
}

export function AppShell({ activeItem, onNavigate, children }: AppShellProps) {
  return (
    <div className="app-shell">
      <div className="shell-layout">
        <Sidebar activeItem={activeItem} onNavigate={onNavigate} />
        <div className="main-area">
          <AppHeader activeItem={activeItem} />
          <main className="main-content" id="main-content" tabIndex={-1}>
            {children}
          </main>
        </div>
      </div>
      <BottomNavigation activeItem={activeItem} onNavigate={onNavigate} />
    </div>
  )
}
