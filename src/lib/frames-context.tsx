import { createContext, useContext, type ReactNode } from 'react'
import type { FrameStore } from './preload'

const FramesContext = createContext<FrameStore | null>(null)

export function FramesProvider({ frames, children }: { frames: FrameStore; children: ReactNode }) {
  return <FramesContext.Provider value={frames}>{children}</FramesContext.Provider>
}

export function useFrames(): FrameStore {
  const ctx = useContext(FramesContext)
  if (!ctx) throw new Error('useFrames must be used inside FramesProvider')
  return ctx
}
