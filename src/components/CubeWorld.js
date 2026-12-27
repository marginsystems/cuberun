import { Canvas, useFrame } from '@react-three/fiber'
import { Suspense } from 'react'
import { Preload } from '@react-three/drei'

import { useStore } from '../state/useStore'

// THREE components
import Ship from './Ship'
import Ground from './Ground'
import Skybox from './Skybox'
import Cubes from './Cubes'
import Walls from './Walls'
import CubeTunnel from './CubeTunnel'
import Effects from './Effects'

// State/dummy components
import KeyboardControls from './KeyboardControls'
import GameState from './GameState'
import GlobalColor from './GlobalColor'
import Music from './Music'
import Sound from './Sound'

// HTML components
import Overlay from './html/Overlay'
import Hud from './html/Hud'
import GameOverScreen from './html/GameOverScreen'


// This boundary commits only when the ship, track and sky have all loaded.
// Effects presents the scene at priority 1. Unlock Start after that first draw.
function FirstFrame() {
  useFrame(() => useStore.setState({ sceneReady: true }), 2)
  return null
}

export default function CubeWorld({ color, bgColor }) {
  const directionalLight = useStore((s) => s.directionalLight)
  const sceneReady = useStore(s => s.sceneReady)

  return (
    <>
      <Canvas gl={{ antialias: false, alpha: false }} mode="concurrent" dpr={[1, 1.5]} style={{ background: `${bgColor}` }}>
        <Suspense fallback={null}>
          <GameState />
          <Skybox />
          <directionalLight
            ref={directionalLight}
            intensity={3}
            position={[0, Math.PI, 0]}
          />
          <ambientLight intensity={0.1} />
          <Ship />
          <Walls />
          <Cubes />
          <CubeTunnel />
          <Ground groundColor={bgColor} />
          <KeyboardControls />
          <Effects />
          <GlobalColor />
          {sceneReady ? <><Music /><Sound /></> : <FirstFrame />}
          <Preload all />
        </Suspense>
      </Canvas>
      <Hud />
      <GameOverScreen />
      <Overlay />
    </>
  )
}

