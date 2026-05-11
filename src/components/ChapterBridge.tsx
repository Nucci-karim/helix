import { useEffect, useState } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'

type Props = {
  // CSS selector of the trigger element (the next FrameSection). Bridge
  // activates as this element scrolls into the viewport.
  triggerSelector: string
  number: string
  word: string
  accent?: string
}

// Cinematic split-panel chapter bridge — two black panels close in from
// top and bottom like theatrical curtains, the chapter title materializes
// at the center, then the panels retract revealing the next section.
// Driven entirely by Motion's useScroll + useTransform for scroll sync.
export default function ChapterBridge({ triggerSelector, number, word, accent = 'text-amber' }: Props) {
  const [bounds, setBounds] = useState<{ start: number; end: number } | null>(null)

  useEffect(() => {
    const compute = () => {
      const el = document.querySelector<HTMLElement>(triggerSelector)
      if (!el) return
      const rect = el.getBoundingClientRect()
      const elTopAbs = rect.top + window.scrollY
      const vh = window.innerHeight
      // Activate from 1 viewport before the section reaches the top,
      // through to 0.2 viewports after.
      setBounds({ start: elTopAbs - vh, end: elTopAbs + vh * 0.2 })
    }
    compute()
    window.addEventListener('resize', compute)
    // Multiple recomputes for ScrollTrigger.refresh + image loads
    const t1 = setTimeout(compute, 300)
    const t2 = setTimeout(compute, 1500)
    return () => {
      window.removeEventListener('resize', compute)
      clearTimeout(t1)
      clearTimeout(t2)
    }
  }, [triggerSelector])

  const { scrollY } = useScroll()
  const s = bounds?.start ?? 0
  const e = bounds?.end ?? 1
  const len = Math.max(1, e - s)

  // Top panel: slides DOWN into place (covers upper half), then slides UP off
  const topY = useTransform(
    scrollY,
    [s, s + len * 0.32, s + len * 0.68, e],
    ['-100%', '0%', '0%', '-100%'],
  )
  // Bottom panel: mirror — slides UP, holds, slides DOWN off
  const bottomY = useTransform(
    scrollY,
    [s, s + len * 0.32, s + len * 0.68, e],
    ['100%', '0%', '0%', '100%'],
  )
  // Title overlay: appears during the fully-covered middle phase
  const titleOpacity = useTransform(
    scrollY,
    [s + len * 0.34, s + len * 0.42, s + len * 0.58, s + len * 0.66],
    [0, 1, 1, 0],
  )
  const titleScale = useTransform(
    scrollY,
    [s + len * 0.32, s + len * 0.5, s + len * 0.68],
    [0.85, 1, 1.18],
  )
  const titleY = useTransform(
    scrollY,
    [s + len * 0.32, s + len * 0.5, s + len * 0.68],
    [40, 0, -40],
  )
  // Accent line scaleX
  const lineScaleX = useTransform(
    scrollY,
    [s + len * 0.36, s + len * 0.5, s + len * 0.64],
    [0, 1, 0],
  )

  if (!bounds) return null

  return (
    <>
      {/* Top theatrical curtain */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-1/2 bg-ink z-40 pointer-events-none"
        style={{ y: topY }}
        aria-hidden
      />
      {/* Bottom theatrical curtain */}
      <motion.div
        className="fixed bottom-0 left-0 right-0 h-1/2 bg-ink z-40 pointer-events-none"
        style={{ y: bottomY }}
        aria-hidden
      />
      {/* Centered chapter card */}
      <motion.div
        className="fixed inset-0 z-50 flex flex-col items-center justify-center pointer-events-none px-6"
        style={{ opacity: titleOpacity }}
        aria-hidden
      >
        <motion.div
          className="text-mono text-[10px] md:text-[11px] tracking-[0.5em] uppercase text-bone/70 mb-4"
          style={{ y: titleY }}
        >
          chapter
        </motion.div>
        <motion.div
          className={`text-display text-[22vw] md:text-[14vw] font-light leading-none tracking-tighter ${accent}`}
          style={{ scale: titleScale, y: titleY }}
        >
          {number}
        </motion.div>
        <motion.div
          className="h-[2px] w-40 md:w-56 bg-amber my-4 shadow-[0_0_12px_rgba(214,141,58,0.6)]"
          style={{ scaleX: lineScaleX, transformOrigin: '50% 50%' }}
        />
        <motion.div
          className="text-display text-[10vw] md:text-[5vw] font-light italic text-bone tracking-tighter"
          style={{ y: titleY }}
        >
          {word}
        </motion.div>
      </motion.div>
    </>
  )
}
