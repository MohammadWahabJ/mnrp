"use client"

import { useEffect } from 'react'
import { useLocale } from 'next-intl'

/**
 * Hook to handle language preference persistence
 * This hook will save the current locale to localStorage when it changes
 * and can be used to restore the preferred language on app startup
 */
export function useLanguagePersistence() {
  const locale = useLocale()

  useEffect(() => {
    if (typeof window !== 'undefined') {
      // Save current locale to localStorage
      localStorage.setItem('preferred-language', locale)
    }
  }, [locale])

  return {
    currentLocale: locale,
    getStoredLanguage: () => {
      if (typeof window !== 'undefined') {
        return localStorage.getItem('preferred-language')
      }
      return null
    },
    setStoredLanguage: (language: string) => {
      if (typeof window !== 'undefined') {
        localStorage.setItem('preferred-language', language)
      }
    }
  }
}