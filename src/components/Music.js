import { AudioListener, AudioAnalyser } from 'three'
import { useRef, useEffect, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { MathUtils } from 'three'
import useClip from '../audio/useClip'


import { mutation, useStore } from '../state/useStore'

import introSong from '../audio/intro-loop.mp3'

import mainSong from '../audio/main-nodrums.mp3'
import mainSongDrums from '../audio/main-onlydrums.mp3'

export default function Music() {
  const introPlayer = useRef()
  const themePlayer = useRef()
  const drumPlayer = useRef()

  const soundOrigin = useRef()

  const musicEnabled = useStore(s => s.musicEnabled)
  const gameStarted = useStore(s => s.gameStarted)
  const gameOver = useStore(s => s.gameOver)
  const camera = useStore(s => s.camera)
  const level = useStore(s => s.level)
  const hasInteracted = useStore(s => s.hasInteracted)

  const [listener] = useState(() => new AudioListener())

  const introTheme = useClip(introSong, musicEnabled)
  const mainTheme = useClip(mainSong, musicEnabled && hasInteracted)
  const mainThemeDrums = useClip(mainSongDrums, musicEnabled && hasInteracted)

  const themeFilter = useRef()
  const audioAnalyzer = useRef()

  const introVolume = useRef(1)
  const themeVolume = useRef(0)
  const drumVolume = useRef(0)

  useEffect(() => {
    if (introTheme) introPlayer.current.setBuffer(introTheme)
  }, [introTheme])

  // creates a lowpass filter with the browser audio API, also an audio analyzer
  useEffect(() => {
    if (!mainTheme) return
    themePlayer.current.setBuffer(mainTheme)
    themeFilter.current = themePlayer.current.context.createBiquadFilter()
    themeFilter.current.type = "lowpass"
    themeFilter.current.frequency.value = 0
    themePlayer.current.setFilter(themeFilter.current)

  }, [mainTheme])

  useEffect(() => {
    if (!mainThemeDrums) return
    drumPlayer.current.setBuffer(mainThemeDrums)

    audioAnalyzer.current = new AudioAnalyser(drumPlayer.current, 32)
  }, [mainThemeDrums])

  useEffect(() => {
    if (!musicEnabled) {
      mutation.currentMusicLevel = 0
      if (introPlayer.current?.isPlaying) {
        introPlayer.current.stop()
      }

      if (themePlayer.current?.isPlaying) {
        themePlayer.current.stop()
        drumPlayer.current.stop()
      }

    }
  }, [musicEnabled])

  useEffect(() => {
    introPlayer.current.setLoop(true)
    if (musicEnabled && hasInteracted && introTheme) {
      if (!introPlayer.current.isPlaying) {
        introPlayer.current.play()
      }
    } else {
      if (introPlayer.current?.isPlaying) {
        introPlayer.current.stop()
      }
    }

    themePlayer.current.setLoop(true)
    drumPlayer.current.setLoop(true)

    if (camera.current) {
      const cam = camera.current
      cam.add(listener)
      return () => cam.remove(listener)
    }

  }, [musicEnabled, hasInteracted, introTheme, camera, listener])

  useEffect(() => {
    if (level > 0 && level % 2 === 0) {
      themePlayer.current.setPlaybackRate(1 + level * 0.02)
      drumPlayer.current.setPlaybackRate(1 + level * 0.02)
    } else if (level === 0) {
      themePlayer.current.setPlaybackRate(1)
      drumPlayer.current.setPlaybackRate(1)
    }
  }, [level])

  useFrame((state, delta) => {
    if (musicEnabled && themeFilter.current && audioAnalyzer.current) {

      mutation.currentMusicLevel = MathUtils.inverseLerp(0, 255, audioAnalyzer.current.getFrequencyData()[0])

      // The two stems can finish downloading in either order. Start together,
      // including when the player enables music part way through a run.
      if (gameStarted && !gameOver && !themePlayer.current.isPlaying) {
        themePlayer.current.setVolume(themeVolume.current)
        drumPlayer.current.setVolume(drumVolume.current)
        themePlayer.current.play()
        drumPlayer.current.play()
      }

      if (gameStarted && !gameOver && themeVolume.current < 1) {
        themeFilter.current.frequency.value += delta * 4000

        if (themeVolume.current + delta * 0.2 > 1) {
          themeVolume.current = 1
          drumVolume.current = 1
        } else {
          themeVolume.current += delta * 0.2
          drumVolume.current += delta * 0.2
        }

        if (introVolume.current - delta * 0.2 < 0) {
          introVolume.current = 0
        } else {
          introVolume.current -= delta * 0.2
        }

        introPlayer.current.setVolume(introVolume.current)
        themePlayer.current.setVolume(themeVolume.current)
        drumPlayer.current.setVolume(drumVolume.current)
      }


      // Crossfade main theme back to intro on game over
      if (gameOver && introVolume.current < 1) {
        themeFilter.current.frequency.value -= delta * 4000

        if (themeVolume.current - delta * 0.2 < 0) {
          themeVolume.current = 0
          drumVolume.current = 0
        } else {
          themeVolume.current -= delta * 0.2
          drumVolume.current -= delta * 0.2
        }

        if (introVolume.current + delta * 0.2 > 1) {
          introVolume.current = 1
        } else {
          introVolume.current += delta * 0.2
        }

        introPlayer.current.setVolume(introVolume.current)
        themePlayer.current.setVolume(themeVolume.current)
        drumPlayer.current.setVolume(drumVolume.current)
      }
    }
  })

  return (
    <group ref={soundOrigin}>
      <audio ref={introPlayer} args={[listener]} />
      <audio ref={themePlayer} args={[listener]} />
      <audio ref={drumPlayer} args={[listener]} />
    </group>
  )
}
