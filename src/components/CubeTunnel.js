import FixedCubes from './FixedCubes'
import Arch from './Arch'
import Hyperspace from './Hyperspace'
import { useStore } from '../state/useStore'

export default function CubeTunnel() {
  const sceneReady = useStore(s => s.sceneReady)

  return (
    <>
      <FixedCubes />
      <Arch />
      {sceneReady && <Hyperspace />}
    </>
  )
}
