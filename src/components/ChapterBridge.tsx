import { useEffect, useState } from 'react'
import { motion, useScroll, useTransform, type MotionValue } from 'motion/react'

type BridgeStyle = 'flyIn' | 'letterbox' | 'sidebox' | 'diagonal'

type Props = {
  triggerSelector: string
  number: string
  word: string
  accent?: string
  style?: BridgeStyle
}

// Sub-component for a single character animated independently along the
// scroll-driven progress. Each char starts at a deterministic scattered
// position (so it's reproducible) and flies to its place at center, holds,
// then flies away again as the bridge closes.
function FlyChar({
  char, seed, progress,
}: { char: string; seed: number; progress: MotionValue<number> }) {
  // Deterministic scatter based on the char index — Math.cos/sin spreads
  // characters across the viewport in a pseudo-random looking arc.
  const startX = Math.cos(seed * Math.PI * 4.2 + 0.7) * 70
  const startY = Math.sin(seed * Math.PI * 3.1 + 1.4) * 45
  const startRot = Math.sin(seed * Math.PI * 5.8) * 220

  const x = useTransform(
    progress,
    [0, 0.5, 0.62, 1],
    [`${startX}vw`, '0vw', '0vw', `${-startX * 0.6}vw`],
  )
  const y = useTransform(
    progress,
    [0, 0.5, 0.62, 1],
    [`${startY}vh`, '0vh', '0vh', `${-startY * 0.6}vh`],
  )
  const rotate = useTransform(
    progress,
    [0, 0.5, 0.62, 1],
    [startRot, 0, 0, -startRot * 0.5],
  )
  const opacity = useTransform(
    progress,
    [0, 0.18, 0.42, 0.62, 0.82],
    [0, 0.6, 1, 1, 0],
  )

  return (
    <motion.span
      style={{ x, y, rotate, opacity, display: 'inline-block', transformOrigin: '50% 50%' }}
    >
      {char === ' ' ? ' ' : char}
    </motion.span>
  )
}

export default function ChapterBridge({
  triggerSelector, number, word, accent = 'text-amber', style = 'flyIn',
}: Props) {
  const [bounds, setBounds] = useState<{ start: number; end: number } | null>(null)

  useEffect(() => {
    const compute = () => {
      const el = document.querySelector<HTMLElement>(triggerSelector)
      if (!el) return
      const rect = el.getBoundingClientRect()
      const elTopAbs = rect.top + window.scrollY
      const vh = window.innerHeight
      setBounds({ start: elTopAbs - vh * 1.3, end: elTopAbs + vh * 0.2 })
    }
    compute()
    window.addEventListener('resize', compute)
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

  // Normalized progress 0..1 across the bridge range
  const progress = useTransform(scrollY, [s, e], [0, 1], { clamp: true })

  // ---- BAND-BASED STYLE motion values (used by letterbox/sidebox/diagonal) ----
  const closeIn = useTransform(
    scrollY,
    [s, s + len * 0.3, s + len * 0.72, e],
    ['-100%', '0%', '0%', '-100%'],
  )
  const closeInPositive = useTransform(
    scrollY,
    [s, s + len * 0.3, s + len * 0.72, e],
    ['100%', '0%', '0%', '100%'],
  )

  // ---- FLY-IN STYLE motion values ----
  // Big number scales from far away with blur, settles, then shrinks away
  const numScale = useTransform(progress, [0, 0.4, 0.62, 1], [4.5, 1, 1, 0.25])
  const numBlurRaw = useTransform(progress, [0, 0.4, 0.62, 1], [24, 0, 0, 16])
  const numFilter = useTransform(numBlurRaw, (v) => `blur(${v}px)`)
  const numOpacity = useTransform(
    progress,
    [0, 0.15, 0.45, 0.62, 0.82],
    [0, 0.45, 1, 1, 0],
  )
  const numRotate = useTransform(progress, [0, 0.5, 1], [-25, 0, 15])

  // Accent line
  const lineScaleX = useTransform(progress, [0.4, 0.55, 0.7], [0, 1, 0])

  // Label "chapter" — fades in slightly after number lands
  const labelOpacity = useTransform(progress, [0.42, 0.5, 0.7, 0.8], [0, 1, 1, 0])
  const labelY = useTransform(progress, [0.42, 0.5, 0.7, 0.8], [20, 0, 0, -20])

  // Vignette darken — stronger at peak so the section boundary
  // (where previous section ends + next begins in document flow) is
  // hidden during the bridge transition. Soft in/out via opacity.
  const vignetteOpacity = useTransform(
    progress,
    [0, 0.32, 0.68, 1],
    [0, 0.96, 0.96, 0],
  )

  // ---- BAND title (shared by letterbox/sidebox/diagonal) ----
  const titleOpacity = useTransform(
    scrollY,
    [s + len * 0.32, s + len * 0.44, s + len * 0.6, s + len * 0.72],
    [0, 1, 1, 0],
  )
  const titleScale = useTransform(
    scrollY,
    [s + len * 0.3, s + len * 0.5, s + len * 0.72],
    [0.88, 1, 1.12],
  )
  const titleY = useTransform(
    scrollY,
    [s + len * 0.3, s + len * 0.5, s + len * 0.72],
    [30, 0, -30],
  )
  const bandLineScaleX = useTransform(
    scrollY,
    [s + len * 0.36, s + len * 0.5, s + len * 0.64],
    [0, 1, 0],
  )

  if (!bounds) return null

  if (style === 'flyIn') {
    return (
      <>
        {/* Layered vignette darken — strong at top/bottom edges to hide the
            section boundary seam, softer at center so the video remains
            subtly visible behind the title. */}
        <motion.div
          className="fixed inset-0 z-40 pointer-events-none"
          style={{
            opacity: vignetteOpacity,
            background: [
              // Strong vertical darken at top + bottom edges (hides seam)
              'linear-gradient(180deg, rgba(10,10,15,1) 0%, rgba(10,10,15,0.65) 25%, rgba(10,10,15,0.45) 50%, rgba(10,10,15,0.65) 75%, rgba(10,10,15,1) 100%)',
              // Soft radial frame on top
              'radial-gradient(ellipse 80% 80% at 50% 50%, transparent 10%, rgba(10,10,15,0.6) 70%, rgba(10,10,15,1) 100%)',
            ].join(', '),
          }}
          aria-hidden
        />

        {/* Title overlay — number + assembled word + label */}
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center pointer-events-none px-6"
          aria-hidden
        >
          {/* "CHAPTER" label */}
          <motion.div
            className="text-mono text-[10px] md:text-[11px] tracking-[0.5em] uppercase text-bone/75 mb-3 drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]"
            style={{ opacity: labelOpacity, y: labelY }}
          >
            chapter
          </motion.div>

          {/* Big chapter number — flies in from far with blur, scale, rotate */}
          <motion.div
            className={`text-display text-[28vw] md:text-[20vw] font-light leading-none tracking-tighter ${accent} drop-shadow-[0_8px_28px_rgba(0,0,0,0.85)]`}
            style={{
              scale: numScale,
              opacity: numOpacity,
              filter: numFilter,
              rotate: numRotate,
              willChange: 'transform, filter, opacity',
            }}
          >
            {number}
          </motion.div>

          {/* Accent line */}
          <motion.div
            className="h-[2px] w-36 md:w-56 bg-amber my-4 shadow-[0_0_16px_rgba(214,141,58,0.7)]"
            style={{ scaleX: lineScaleX, transformOrigin: '50% 50%' }}
          />

          {/* Word — each char flies in from scattered random position */}
          <div
            className="text-display text-[10vw] md:text-[6vw] font-light italic text-bone tracking-tighter flex"
            style={{ filter: 'drop-shadow(0 4px 18px rgba(0,0,0,0.95))' }}
          >
            {word.split('').map((char, i) => (
              <FlyChar
                key={`${word}-${i}`}
                char={char}
                seed={(i + 1) / Math.max(1, word.length)}
                progress={progress}
              />
            ))}
          </div>
        </div>
      </>
    )
  }

  // ---- BAND-BASED STYLES (letterbox / sidebox / diagonal) ----
  return (
    <>
      {style === 'letterbox' && (
        <>
          <motion.div
            className="fixed top-0 left-0 right-0 h-[26vh] bg-ink z-40 pointer-events-none shadow-[0_20px_40px_-10px_rgba(0,0,0,0.8)]"
            style={{ y: closeIn }}
            aria-hidden
          />
          <motion.div
            className="fixed bottom-0 left-0 right-0 h-[26vh] bg-ink z-40 pointer-events-none shadow-[0_-20px_40px_-10px_rgba(0,0,0,0.8)]"
            style={{ y: closeInPositive }}
            aria-hidden
          />
        </>
      )}

      {style === 'sidebox' && (
        <>
          <motion.div
            className="fixed top-0 left-0 bottom-0 w-[28vw] bg-ink z-40 pointer-events-none shadow-[20px_0_40px_-10px_rgba(0,0,0,0.8)]"
            style={{ x: closeIn }}
            aria-hidden
          />
          <motion.div
            className="fixed top-0 right-0 bottom-0 w-[28vw] bg-ink z-40 pointer-events-none shadow-[-20px_0_40px_-10px_rgba(0,0,0,0.8)]"
            style={{ x: closeInPositive }}
            aria-hidden
          />
        </>
      )}

      {style === 'diagonal' && (
        <div className="fixed inset-0 z-40 pointer-events-none overflow-hidden">
          <div className="absolute inset-[-20%] origin-center" style={{ transform: 'rotate(-8deg)' }}>
            <motion.div
              className="absolute top-0 left-0 right-0 h-[30vh] bg-ink shadow-[0_20px_40px_-10px_rgba(0,0,0,0.8)]"
              style={{ y: closeIn }}
              aria-hidden
            />
            <motion.div
              className="absolute bottom-0 left-0 right-0 h-[30vh] bg-ink shadow-[0_-20px_40px_-10px_rgba(0,0,0,0.8)]"
              style={{ y: closeInPositive }}
              aria-hidden
            />
          </div>
        </div>
      )}

      <motion.div
        className="fixed inset-0 z-50 flex flex-col items-center justify-center pointer-events-none px-6"
        style={{ opacity: titleOpacity }}
        aria-hidden
      >
        <motion.div
          className="text-mono text-[10px] md:text-[11px] tracking-[0.5em] uppercase text-bone/75 mb-3 drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]"
          style={{ y: titleY }}
        >
          chapter
        </motion.div>
        <motion.div
          className={`text-display text-[18vw] md:text-[11vw] font-light leading-none tracking-tighter ${accent} drop-shadow-[0_8px_28px_rgba(0,0,0,0.85)]`}
          style={{ scale: titleScale, y: titleY }}
        >
          {number}
        </motion.div>
        <motion.div
          className="h-[2px] w-36 md:w-48 bg-amber my-3 shadow-[0_0_12px_rgba(214,141,58,0.6)]"
          style={{ scaleX: bandLineScaleX, transformOrigin: '50% 50%' }}
        />
        <motion.div
          className="text-display text-[8vw] md:text-[4vw] font-light italic text-bone tracking-tighter drop-shadow-[0_4px_18px_rgba(0,0,0,0.95)]"
          style={{ y: titleY }}
        >
          {word}
        </motion.div>
      </motion.div>
    </>
  )
}
