import { useEffect, useState } from 'react'

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw === null ? fallback : JSON.parse(raw)
  } catch {
    return fallback
  }
}

// useState that mirrors its value into localStorage under `key`. Changing the
// key re-reads storage, so callers can scope state per note/group id.
export function useLocalStorage(key, fallback) {
  const [value, setValue] = useState(() => read(key, fallback))

  useEffect(() => {
    setValue(read(key, fallback))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      /* storage unavailable */
    }
  }, [key, value])

  return [value, setValue]
}
