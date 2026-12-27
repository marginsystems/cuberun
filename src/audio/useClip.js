import { useEffect, useState } from 'react'
import { AudioLoader, LoadingManager } from 'three'

// A clip can arrive after the first playable frame. Keep it out of the
// scene's loading manager and share both the download and the decode.
const loader = new AudioLoader(new LoadingManager())
const clips = new Map()

export function loadClip(url) {
  if (clips.has(url)) return clips.get(url)
  const request = loader.loadAsync(url)
  clips.set(url, request)
  request.catch(() => clips.delete(url))
  return request
}

export default function useClip(url, enabled) {
  const [buffer, setBuffer] = useState(null)
  useEffect(() => {
    if (!enabled || buffer) return
    let active = true
    loadClip(url).then(clip => {
      if (active) setBuffer(clip)
    }, () => {}) // Leave play available offline. Toggling music retries.
    return () => { active = false }
  }, [url, enabled, buffer])
  return buffer
}
