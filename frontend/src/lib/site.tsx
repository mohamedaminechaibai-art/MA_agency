import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { api } from './api'
import type { SiteData, SiteSettings, TeamMember } from '../types'

const DEFAULT_SETTINGS: SiteSettings = {
  phone: '+213 660 00 00 00',
  email: 'hello@mapointhome.com',
  address: '24 Rue de la Liberté, Batna, Algeria',
  facebook: 'https://www.facebook.com/mapointhome',
  instagram: 'https://www.instagram.com/mapointhome',
  tiktok: 'https://www.tiktok.com/@mapointhome',
}

type SiteContextValue = {
  settings: SiteSettings
  team: TeamMember[]
  refresh: () => void
}

const SiteContext = createContext<SiteContextValue>({
  settings: DEFAULT_SETTINGS,
  team: [],
  refresh: () => {},
})

export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, '')}`
}

export function SiteProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS)
  const [team, setTeam] = useState<TeamMember[]>([])
  const [tick, setTick] = useState(0)

  const refresh = useCallback(() => setTick((t) => t + 1), [])

  useEffect(() => {
    const controller = new AbortController()
    api<SiteData>('/site', { signal: controller.signal })
      .then((res) => {
        if (res.settings) setSettings({ ...DEFAULT_SETTINGS, ...res.settings })
        setTeam(res.team ?? [])
      })
      .catch(() => {
        /* keep defaults */
      })
    return () => controller.abort()
  }, [tick])

  return <SiteContext.Provider value={{ settings, team, refresh }}>{children}</SiteContext.Provider>
}

export function useSite() {
  return useContext(SiteContext)
}
