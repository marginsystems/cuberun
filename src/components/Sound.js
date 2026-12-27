import { AudioListener } from 'three'
import { useRef, useEffect, useState } from 'react'
import useClip from '../audio/useClip'

import { useStore } from '../state/useStore'

import speedUp from '../audio/speedup.mp3'

export default function Sound() {
  const sound = useRef()
  const soundOrigin = useRef()


  const camera = useStore(s => s.camera)
  const musicEnabled = useStore(s => s.musicEnabled)
  const level = useStore(s => s.level)
  const gameStarted = useStore(s => s.gameStarted)
  const gameOver = useStore(s => s.gameOver)
  const previousLevel = useRef(level)

  const [listener] = useState(() => new AudioListener())

  const speedUpSound = useClip(speedUp, musicEnabled && gameStarted)


  useEffect(() => {
    if (!speedUpSound) return
    sound.current.setBuffer(speedUpSound)

    if (musicEnabled) {
      sound.current.setVolume(0.5)
    } else {
      sound.current.setVolume(0)
    }

    if (camera.current) {
      const cam = camera.current
      cam.add(listener)
      return () => cam.remove(listener)
    }
  }, [speedUpSound, musicEnabled, camera, listener])

  useEffect(() => {
    const advanced = level > previousLevel.current
    previousLevel.current = level
    if (advanced && gameStarted && !gameOver && musicEnabled && speedUpSound) {
      sound.current.play()
    }
  }, [gameStarted, gameOver, musicEnabled, level, speedUpSound])

  return (
    <group ref={soundOrigin}>
      <audio ref={sound} args={[listener]} />
    </group>
  )
}
