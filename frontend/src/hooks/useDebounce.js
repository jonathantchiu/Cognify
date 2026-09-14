import { useEffect, useState } from 'react'

// Returns `value` after it has stopped changing for `delay` ms.
export function useDebounce(value, delay = 150) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(id)
  }, [value, delay])
  return debounced
}
