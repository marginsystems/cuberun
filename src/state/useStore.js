import { AudioContext, Color } from 'three'
import { createRef } from 'react'
import create from 'zustand'

// Resume from the tap or key itself, even if the buffers arrive later.
function unlockAudio() {
  try {
    AudioContext.getContext().resume().catch(() => {})
  } catch {}
}

const useStore = create((set, get) => {

  return {
    set,
    get,
    score: 0,
    level: 0,
    gameOver: false,
    gameStarted: false,
    sceneReady: false,
    musicEnabled: (() => {
      try {
        if (new URLSearchParams(window.location.search).get('muted') === '1') return false
        const stored = localStorage.getItem('musicEnabled')
        return stored === null ? true : JSON.parse(stored)
      } catch {
        return true
      }
    })(),
    isSpeedingUp: false,
    controls: {
      left: false,
      right: false,
    },
    directionalLight: createRef(),
    camera: createRef(),
    ship: createRef(),
    sun: createRef(),
    sfx: createRef(),
    hasInteracted: false,
    setHasInteracted: () => {
      if (get().musicEnabled) unlockAudio()
      set({ hasInteracted: true })
    },
    setIsSpeedingUp: (speedingUp) => set(state => ({ isSpeedingUp: speedingUp })),
    incrementLevel: () => set(state => ({ level: state.level + 1 })),
    setScore: (score) => set(state => ({ score: score })),
    setGameStarted: (started) => set(state => ({ gameStarted: started })),
    setGameOver: (over) => set(state => ({ gameOver: over })),
    enableMusic: (enabled) => {
      if (enabled) unlockAudio()
      try { localStorage.setItem('musicEnabled', JSON.stringify(enabled)) } catch {}
      set({ musicEnabled: enabled })
    }
  }
})

const mutation = {
  gameOver: false,
  score: 0,
  gameSpeed: 0.0,
  desiredSpeed: 0.0,
  horizontalVelocity: 0,
  colorLevel: 0,
  shouldShiftItems: false,
  currentMusicLevel: 0,
  currentLevelLength: 0,
  globalColor: new Color()
}

export { useStore, mutation }
