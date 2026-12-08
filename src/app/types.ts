export type NavigationId = 'home' | 'live-coach' | 'practice'

export interface NavigationItem {
  id: NavigationId
  label: string
  description: string
}
