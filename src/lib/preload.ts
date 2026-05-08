import { SEGMENTS, framePath, type SegmentId } from './segments'

export type FrameStore = Record<SegmentId, HTMLImageElement[]>

export async function preloadAllFrames(
  onProgress?: (loaded: number, total: number) => void,
): Promise<FrameStore> {
  const store: FrameStore = { a: [], b: [], c: [], d: [] }
  const total = (Object.values(SEGMENTS) as { count: number }[]).reduce(
    (sum, s) => sum + s.count,
    0,
  )
  let loaded = 0

  const tasks: Promise<void>[] = []
  ;(Object.keys(SEGMENTS) as SegmentId[]).forEach((seg) => {
    store[seg] = new Array(SEGMENTS[seg].count)
    for (let i = 1; i <= SEGMENTS[seg].count; i++) {
      const img = new Image()
      img.decoding = 'async'
      const p = new Promise<void>((res) => {
        img.onload = () => {
          store[seg][i - 1] = img
          loaded++
          onProgress?.(loaded, total)
          res()
        }
        img.onerror = () => {
          loaded++
          onProgress?.(loaded, total)
          res()
        }
      })
      img.src = framePath(seg, i)
      tasks.push(p)
    }
  })

  await Promise.all(tasks)
  return store
}
