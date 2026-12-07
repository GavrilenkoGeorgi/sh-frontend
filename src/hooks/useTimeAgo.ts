import { useState, useEffect, useCallback } from 'react'
import {
  formatDistanceToNow,
  parseISO,
  differenceInYears,
  isValid
} from 'date-fns'

interface UseTimeAgoOptions {
  /** Refresh interval in milliseconds (default: 60000ms = 1 minute) */
  refreshInterval?: number
  /** Number of years after which it returns "long time ago" (default: 1) */
  longTimeThresholdYears?: number
}

export function useTimeAgo(
  dateInput: string | Date | null | undefined,
  options: UseTimeAgoOptions = {}
): string {
  const { refreshInterval = 60_000, longTimeThresholdYears = 1 } = options

  const formatTime = useCallback(() => {
    if (!dateInput) return ''

    const date = typeof dateInput === 'string' ? parseISO(dateInput) : dateInput
    if (!isValid(date)) return ''

    if (differenceInYears(new Date(), date) >= longTimeThresholdYears) {
      return 'long time ago'
    }

    return formatDistanceToNow(date, { addSuffix: true })
  }, [dateInput, longTimeThresholdYears])

  const [formattedDate, setFormattedDate] = useState<string>(formatTime)

  useEffect(() => {
    setFormattedDate(formatTime())

    // Stop setting intervals if the date is already past the threshold
    if (formattedDate === 'long time ago' || !dateInput) return

    const timer = setInterval(() => {
      setFormattedDate(formatTime())
    }, refreshInterval)

    return () => clearInterval(timer)
  }, [formatTime, refreshInterval, formattedDate, dateInput])

  return formattedDate
}
