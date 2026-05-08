export type SegmentId = 'a' | 'b' | 'c' | 'd'

export const SEGMENTS: Record<SegmentId, { count: number; folder: string }> = {
  a: { count: 72, folder: '/frames/a' },
  b: { count: 96, folder: '/frames/b' },
  c: { count: 96, folder: '/frames/c' },
  d: { count: 62, folder: '/frames/d' },
}

export const framePath = (seg: SegmentId, idx: number) => {
  const n = String(idx).padStart(4, '0')
  return `${SEGMENTS[seg].folder}/frame_${n}.webp`
}

export const FRAME_W = 1240
export const FRAME_H = 650
