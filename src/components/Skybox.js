import { Suspense, useRef, useMemo, useLayoutEffect } from 'react'
import { useThree, useFrame } from '@react-three/fiber'
import { useTexture, Stars } from '@react-three/drei'
import { Color, BackSide, MirroredRepeatWrapping } from 'three'

import galaxyTexture from '../textures/galaxy.jpg'

import { mutation, useStore } from '../state/useStore'

import { COLORS } from '../constants'

function Sun() {
  const { clock } = useThree()

  const sun = useStore((s) => s.sun)
  const ship = useStore((s) => s.ship)

  const sunColor = useMemo(() => new Color('#e68422'), [])

  useFrame((state, delta) => {
    if (!sun.current) return
    if (ship.current) {
      sun.current.position.z = ship.current.position.z - 2400
      sun.current.position.x = ship.current.position.x
    }

    const scaleFactor = mutation.currentMusicLevel
    const pulse = 1 + Math.sin(clock.getElapsedTime() * 2.5) * 0.012 + (scaleFactor >= 0.78 ? 0.03 : 0)
    const lerpRate = Math.min(1, delta * 6)
    const nextScale = sun.current.scale.x + (pulse - sun.current.scale.x) * lerpRate
    sun.current.scale.set(nextScale, nextScale, nextScale)
  })

  return (
    <mesh ref={sun} position={[0, 20, -2400]} renderOrder={-5}>
      <sphereGeometry attach="geometry" args={[290, 48, 48]} />
      <meshBasicMaterial fog={false} depthWrite={false} attach="material" color={sunColor} />
    </mesh>
  )
}

function Sky() {
  const texture = useTexture(galaxyTexture)
  const sky = useRef()
  const stars = useRef()

  const ship = useStore((s) => s.ship)

  useLayoutEffect(() => {
    texture.wrapS = texture.wrapT = MirroredRepeatWrapping
    texture.repeat.set(1.8, 1.8)
    texture.anisotropy = 16
  }, [texture])


  useFrame((state, delta) => {
    sky.current.rotation.z += delta * 0.02 * mutation.gameSpeed
    stars.current.rotation.z += delta * 0.02 * mutation.gameSpeed
    sky.current.emissive = mutation.globalColor

    if (ship.current) {
      sky.current.position.x = ship.current.position.x
      stars.current.position.x = ship.current.position.x
      sky.current.position.z = ship.current.position.z
      stars.current.position.z = ship.current.position.z
    }
  })


  return (
    <>
      <Stars ref={stars} radius={2750} depth={200} count={10000} factor={80} saturation={1} fade />
      <mesh ref={sky} position={[0, 10, -50]} rotation={[0, 0, Math.PI]} renderOrder={-10}>
        <hemisphereLight intensity={0.7} />
        <sphereGeometry attach="geometry" args={[3600, 32, 24]} />
        <meshPhongMaterial emissive={COLORS[0].three} emissiveIntensity={0.1} fog={false} depthWrite={false} side={BackSide} attach="material" map={texture} />
      </mesh>
    </>
  )
}

function Fog() {
  const fog = useRef()

  useFrame((state, delta) => {
    fog.current.near = 100
    fog.current.far = 800
    fog.current.color = mutation.globalColor
  })

  return (
    <fog ref={fog} attach="fog" args={['#bf6c00', 600, 800]} />
  )
}


export default function Skybox() {

  return (
    <Suspense fallback={null}>
      <Sun />
      <Sky />
      <Fog />
    </Suspense>
  )
}