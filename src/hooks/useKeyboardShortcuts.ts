import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

interface KeyboardShortcut {
  key: string
  ctrl?: boolean
  alt?: boolean
  shift?: boolean
  action: () => void
  description?: string
}

export function useKeyboardShortcuts(shortcuts: KeyboardShortcut[]) {
  const navigate = useNavigate()

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      shortcuts.forEach((shortcut) => {
        const ctrlMatch = shortcut.ctrl ? event.ctrlKey || event.metaKey : !event.ctrlKey && !event.metaKey
        const altMatch = shortcut.alt ? event.altKey : !event.altKey
        const shiftMatch = shortcut.shift ? event.shiftKey : !event.shiftKey
        const keyMatch = event.key.toLowerCase() === shortcut.key.toLowerCase()

        if (ctrlMatch && altMatch && shiftMatch && keyMatch) {
          event.preventDefault()
          shortcut.action()
        }
      })
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [shortcuts])
}

// Predefined shortcuts for common actions
export function useClinicalShortcuts() {
  const navigate = useNavigate()

  useKeyboardShortcuts([
    {
      key: 's',
      ctrl: true,
      action: () => {
        // Auto-save consultation (would trigger save action)
        console.log('Ctrl+S: Save consultation')
      },
      description: 'Save consultation',
    },
    {
      key: 'p',
      ctrl: true,
      action: () => navigate('/consultation'),
      description: 'Open consultation',
    },
    {
      key: 'f',
      ctrl: true,
      action: () => {
        // Focus search
        const searchInput = document.querySelector('input[type="search"], input[placeholder*="Search"]') as HTMLInputElement
        searchInput?.focus()
      },
      description: 'Focus search',
    },
    {
      key: 'e',
      ctrl: true,
      alt: true,
      action: () => {
        // Emergency mode toggle (would trigger emergency panel)
        console.log('Ctrl+Alt+E: Emergency mode')
      },
      description: 'Emergency mode',
    },
  ])
}

