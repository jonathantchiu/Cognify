import { useEffect, useRef } from 'react'

// Global keydown listener that always sees the latest handler without
// re-subscribing on every render.
export function useKeydown(handler) {
  const ref = useRef(handler)

  useEffect(() => {
    ref.current = handler
  })

  useEffect(() => {
    const listener = (e) => ref.current(e)
    window.addEventListener('keydown', listener)
    return () => window.removeEventListener('keydown', listener)
  }, [])
}

export const isTypingTarget = () =>
  ['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)
