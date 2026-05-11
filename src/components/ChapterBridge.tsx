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
      // Activate from 0.85 viewports before the section reaches the top,
      // through to 0.15 viewports after. Total range = 1.0 vh of scroll.
      setBounds({ start: elTopAbs - vh * 0.85, end: elTopAbs + vh * 0.15 })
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

  // Top letterbox band — slides DOWN into place from above, holds, slides UP off
  const topY = useTransform(
    scrollY,
    [s, s + len * 0.28, s + len * 0.72, e],
    ['-100%', '0%', '0%', '-100%'],
  )
  // Bottom letterbox band — slides UP from below, holds, slides DOWN off
  const bottomY = useTransform(
    scrollY,
    [s, s + len * 0.28, s + len * 0.72, e],
    ['100%', '0%', '0%', '100%'],
  )
  // Title overlay — appears for a longer hold so the user can read it
  const titleOpacity = useTransform(
    scrollY,
    [s + len * 0.3, s + len * 0.42, s + len * 0.58, s + len * 0.7],
    [0, 1, 1, 0],
  )
  const titleScale = useTransform(
    scrollY,
    [s + len * 0.28, s + len * 0.5, s + len * 0.72],
    [0.88, 1, 1.12],
  )
  const titleY = useTransform(
    scrollY,
    [s + len * 0.28, s + len * 0.5, s + len * 0.72],
    [30, 0, -30],
  )
  // Accent line scaleX
  const lineScaleX = useTransform(
    scrollY,
    [s + len * 0.34, s + len * 0.5, s + len * 0.66],
    [0, 1, 0],
  )

  if (!bounds) return null

  return (
    <>
      {/* Top letterbox band — leaves the video visible in the middle strip */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-[26vh] bg-ink z-40 pointer-events-none shadow-[0_20px_40px_-10px_rgba(0,0,0,0.8)]"
        style={{ y: topY }}
        aria-hidden
      />
      {/* Bottom letterbox band */}
      <motion.div
        className="fixed bottom-0 left-0 right-0 h-[26vh] bg-ink z-40 pointer-events-none shadow-[0_-20px_40px_-10px_rgba(0,0,0,0.8)]"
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
          className="text-mono text-[10px] md:text-[11px] tracking-[0.5em] uppercase text-bone/70 mb-3"
          style={{ y: titleY }}
        >
          chapter
        </motion.div>
        <motion.div
          className={`text-display text-[18vw] md:text-[11vw] font-light leading-none tracking-tighter ${accent} drop-shadow-[0_8px_28px_rgba(0,0,0,0.6)]`}
          style={{ scale: titleScale, y: titleY }}
        >
          {number}
        </motion.div>
        <motion.div
          className="h-[2px] w-36 md:w-48 bg-amber my-3 shadow-[0_0_12px_rgba(214,141,58,0.6)]"
          style={{ scaleX: lineScaleX, transformOrigin: '50% 50%' }}
        />
        <motion.div
          className="text-display text-[8vw] md:text-[4vw] font-light italic text-bone tracking-tighter"
          style={{ y: titleY }}
        >
          {word}
        </motion.div>
      </motion.div>
    </>
  )
}
