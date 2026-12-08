import { useState } from 'react'
import type { NavigationId } from './types'
import { AppShell } from '../components/layout/AppShell'
import { HomePage } from '../pages/HomePage'
import { LiveCoachPage } from '../pages/LiveCoachPage'
import { NotFoundPage } from '../pages/NotFoundPage'
import { PracticeArenaPage } from '../pages/PracticeArenaPage'

export function App() {
  const [activePage, setActivePage] = useState<NavigationId>('home')
  const navigate = (id: NavigationId) => setActivePage(id)

  let page
  switch (activePage) {
    case 'home': page = <HomePage onNavigate={navigate} />; break
    case 'live-coach': page = <LiveCoachPage />; break
    case 'practice': page = <PracticeArenaPage />; break
    default: page = <NotFoundPage />
  }

  return <AppShell activeItem={activePage} onNavigate={navigate}>{page}</AppShell>
}
