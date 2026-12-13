import { useEffect, useState } from 'react'

export const PLACEHOLDER_IMAGE = '/placeholder.svg'
// The API's rate limit answers 429 with `retry-after: 10`; the browser reports it as an image load error.
// A random delay in this range spreads out the retries of images that failed in the same burst.
export const IMAGE_RETRY_MIN_DELAY_MS = 10_000
export const IMAGE_RETRY_MAX_DELAY_MS = 15_000

type Phase = 'first' | 'waiting' | 'retry' | 'failed'

/**
 * Shows the placeholder when the image fails, loads it once more after a random delay
 * of 10–15 seconds, and keeps the placeholder if the second attempt fails too.
 */
export function useImageRetry(src: string) {
  const [state, setState] = useState<{ src: string; phase: Phase }>({ src, phase: 'first' })
  const phase = state.src === src ? state.phase : 'first'

  useEffect(() => {
    if (phase !== 'waiting') return
    const delay =
      IMAGE_RETRY_MIN_DELAY_MS + Math.random() * (IMAGE_RETRY_MAX_DELAY_MS - IMAGE_RETRY_MIN_DELAY_MS)
    const timer = setTimeout(() => setState({ src, phase: 'retry' }), delay)
    return () => clearTimeout(timer)
  }, [phase, src])

  function onError() {
    if (phase === 'first') setState({ src, phase: 'waiting' })
    else if (phase === 'retry') setState({ src, phase: 'failed' })
  }

  return {
    src: phase === 'first' || phase === 'retry' ? src : PLACEHOLDER_IMAGE,
    onError,
  }
}
