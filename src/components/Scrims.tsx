import type { ReactNode } from 'react'

type Direction = 'bl' | 'br' | 'tl' | 'tr' | 'bottom' | 'top' | 'left' | 'right' | 'center'

const gradients: Record<Direction, string> = {
  bl: 'radial-gradient(ellipse 80% 90% at 0% 100%, rgba(10,10,15,0.92), rgba(10,10,15,0.55) 35%, transparent 70%)',
  br: 'radial-gradient(ellipse 80% 90% at 100% 100%, rgba(10,10,15,0.92), rgba(10,10,15,0.55) 35%, transparent 70%)',
  tl: 'radial-gradient(ellipse 80% 90% at 0% 0%, rgba(10,10,15,0.88), rgba(10,10,15,0.45) 35%, transparent 70%)',
  tr: 'radial-gradient(ellipse 80% 90% at 100% 0%, rgba(10,10,15,0.88), rgba(10,10,15,0.45) 35%, transparent 70%)',
  bottom: 'linear-gradient(180deg, transparent 30%, rgba(10,10,15,0.55) 65%, rgba(10,10,15,0.92) 100%)',
  top: 'linear-gradient(180deg, rgba(10,10,15,0.85) 0%, rgba(10,10,15,0.4) 30%, transparent 60%)',
  left: 'linear-gradient(90deg, rgba(10,10,15,0.92) 0%, rgba(10,10,15,0.55) 30%, transparent 60%)',
  right: 'linear-gradient(90deg, transparent 40%, rgba(10,10,15,0.55) 70%, rgba(10,10,15,0.92) 100%)',
  center: 'radial-gradient(ellipse 60% 50% at 50% 50%, rgba(10,10,15,0.82) 0%, rgba(10,10,15,0.35) 50%, transparent 80%)',
}

export function Scrim({ direction, opacity = 1 }: { direction: Direction; opacity?: number }) {
  return (
    <div className="absolute inset-0 pointer-events-none z-0"
      style={{ background: gradients[direction], opacity }} />
  )
}

export function Plate({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`relative ${className}`} style={{ WebkitBackdropFilter: 'blur(2px)', backdropFilter: 'blur(2px)' }}>
      {children}
    </div>
  )
}

export function Letterbox() {
  return (
    <>
      <div className="absolute top-0 left-0 right-0 h-16 z-10 pointer-events-none"
        style={{ background: 'linear-gradient(180deg, rgba(10,10,15,0.85) 0%, transparent 100%)' }} />
      <div className="absolute bottom-0 left-0 right-0 h-20 z-10 pointer-events-none"
        style={{ background: 'linear-gradient(0deg, rgba(10,10,15,0.85) 0%, transparent 100%)' }} />
    </>
  )
}

type EdgesProps = {
  topHeight?: number
  bottomHeight?: number
  topAlpha?: number
  bottomAlpha?: number
}
export function TransitionEdges({
  topHeight = 140, bottomHeight = 140, topAlpha = 1, bottomAlpha = 1,
}: EdgesProps) {
  return (
    <>
      {topHeight > 0 && (
        <div className="absolute top-0 left-0 right-0 z-[5] pointer-events-none"
          style={{
            height: `${topHeight}px`,
            background: `linear-gradient(180deg, rgba(10,10,15,${topAlpha}) 0%, rgba(10,10,15,${topAlpha * 0.55}) 35%, transparent 100%)`,
          }} />
      )}
      {bottomHeight > 0 && (
        <div className="absolute bottom-0 left-0 right-0 z-[5] pointer-events-none"
          style={{
            height: `${bottomHeight}px`,
            background: `linear-gradient(0deg, rgba(10,10,15,${bottomAlpha}) 0%, rgba(10,10,15,${bottomAlpha * 0.55}) 35%, transparent 100%)`,
          }} />
      )}
    </>
  )
}
