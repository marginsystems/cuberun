import { useEffect } from 'react'
import { useStore } from '../state/useStore'

const pressed = []
const BLOCKED_KEYS = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '])

function useKeys(target, event, up = true) {
  useEffect(() => {
    const downHandler = (e) => {
      if (BLOCKED_KEYS.has(e.key)) {
        e.preventDefault()
      }
      if (target.indexOf(e.key) !== -1) {
        const isRepeating = !!pressed[e.keyCode]
        pressed[e.keyCode] = true
        if (up || !isRepeating) event(true)
      }
    }

    const upHandler = (e) => {
      if (target.indexOf(e.key) !== -1) {
        pressed[e.keyCode] = false
        if (up) event(false)
      }
    }

    const blurHandler = () => {
      pressed.length = 0
      if (up) event(false)
    }

    window.addEventListener('keydown', downHandler, { passive: false })
    window.addEventListener('keyup', upHandler, { passive: true })
    window.addEventListener('blur', blurHandler)
    return () => {
      window.removeEventListener('keydown', downHandler)
      window.removeEventListener('keyup', upHandler)
      window.removeEventListener('blur', blurHandler)
    }
  }, [target, event, up])
}

export default function KeyboardControls() {
  const set = useStore((state) => state.set)
  useKeys(['ArrowLeft', 'a', 'A'], (left) => set((state) => ({ ...state, controls: { ...state.controls, left } })))
  useKeys(['ArrowRight', 'd', 'D'], (right) => set((state) => ({ ...state, controls: { ...state.controls, right } })))

  useEffect(() => {
    const onKey = (e) => {
      if (e.code === 'KeyM') {
        const st = useStore.getState()
        if (st.gameStarted && !st.gameOver) {
          st.setHasInteracted()
          st.enableMusic(!st.musicEnabled)
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return null
}