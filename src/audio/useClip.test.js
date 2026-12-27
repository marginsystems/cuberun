import { loadClip } from './useClip'
import { AudioLoader } from 'three'

jest.mock('three', () => ({
  AudioLoader: class AudioLoader {
    loadAsync(url) { return AudioLoader.load(url) }
    static load = jest.fn()
  },
  LoadingManager: class {}
}))

it('shares pending reads and decoded clips', async () => {
  const clip = {}
  AudioLoader.load.mockResolvedValueOnce(clip)
  const first = loadClip('intro.mp3')
  expect(loadClip('intro.mp3')).toBe(first)
  expect(await first).toBe(clip)
  expect(await loadClip('intro.mp3')).toBe(clip)
  expect(AudioLoader.load).toHaveBeenCalledTimes(1)
})

it('lets a player retry a failed download', async () => {
  AudioLoader.load.mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce('decoded')
  await expect(loadClip('retry.mp3')).rejects.toThrow('offline')
  await expect(loadClip('retry.mp3')).resolves.toBe('decoded')
})
