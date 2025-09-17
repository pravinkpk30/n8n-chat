"use client"

import { useState, useCallback } from "react"

interface RetryOptions {
  maxRetries?: number
  baseDelay?: number
  maxDelay?: number
  backoffFactor?: number
}

interface ApiCallOptions extends RetryOptions {
  onRetry?: (attempt: number, error: Error) => void
  onSuccess?: (data: any, attempt: number) => void
  onError?: (error: Error, attempt: number) => void
}

export function useApiRetry() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const callWithRetry = useCallback(async (apiCall: () => Promise<any>, options: ApiCallOptions = {}) => {
    const {
      maxRetries = 3,
      baseDelay = 1000,
      maxDelay = 10000,
      backoffFactor = 2,
      onRetry,
      onSuccess,
      onError,
    } = options

    setIsLoading(true)
    setError(null)

    let lastError: Error | null = null

    for (let attempt = 1; attempt <= maxRetries + 1; attempt++) {
      try {
        const result = await apiCall()
        setIsLoading(false)
        setError(null)
        onSuccess?.(result, attempt)
        return result
      } catch (err) {
        lastError = err instanceof Error ? err : new Error(String(err))

        if (attempt <= maxRetries) {
          onRetry?.(attempt, lastError)

          // Calculate delay with exponential backoff
          const delay = Math.min(baseDelay * Math.pow(backoffFactor, attempt - 1), maxDelay)
          await new Promise((resolve) => setTimeout(resolve, delay))
        }
      }
    }

    setIsLoading(false)
    setError(lastError!)
    onError?.(lastError!, maxRetries + 1)
    throw lastError!
  }, [])

  return {
    callWithRetry,
    isLoading,
    error,
    clearError: () => setError(null),
  }
}
