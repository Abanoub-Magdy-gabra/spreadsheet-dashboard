'use client'

import { createContext, useState, useEffect, ReactNode } from 'react'

export type ThemeMode = 'light' | 'dark' | 'system'

export interface Theme {
  mode: ThemeMode
}

interface ThemeContextType {
  theme: Theme
  setTheme: (theme: Theme) => void
  toggleMode: () => void
  resolvedMode: 'light' | 'dark'
}

export const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>({ mode: 'system' })
  const [mounted, setMounted] = useState(false)

  // Load theme from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem('dashboard-theme')
    if (stored) {
      try {
        const parsed = JSON.parse(stored)
        setThemeState(parsed)
      } catch (e) {
        console.error('Failed to parse stored theme:', e)
      }
    }
    setMounted(true)
  }, [])

  // Apply theme to DOM
  useEffect(() => {
    if (!mounted) return

    const html = document.documentElement
    
    // Determine actual mode (resolve 'system')
    let actualMode: 'light' | 'dark' = theme.mode === 'system'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
      : theme.mode

    // Apply dark class for Tailwind dark mode
    if (actualMode === 'dark') {
      html.classList.add('dark')
    } else {
      html.classList.remove('dark')
    }

    // Save to localStorage
    localStorage.setItem('dashboard-theme', JSON.stringify(theme))
  }, [theme, mounted])

  // Listen for system theme changes
  useEffect(() => {
    if (theme.mode !== 'system') return

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const handleChange = () => {
      setThemeState(t => ({ ...t }))
    }

    mediaQuery.addEventListener('change', handleChange)
    return () => mediaQuery.removeEventListener('change', handleChange)
  }, [theme.mode])

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme)
  }

  const toggleMode = () => {
    setThemeState(prev => ({
      ...prev,
      mode: prev.mode === 'dark' ? 'light' : prev.mode === 'light' ? 'system' : 'dark'
    }))
  }

  const resolvedMode: 'light' | 'dark' = theme.mode === 'system'
    ? (mounted && typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
    : theme.mode

  const value: ThemeContextType = {
    theme,
    setTheme,
    toggleMode,
    resolvedMode,
  }

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  )
}
