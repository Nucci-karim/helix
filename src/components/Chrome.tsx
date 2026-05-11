import { useEffect, useState } from 'react'
import { motion } from 'motion/react'

const spring = { type: 'spring' as const, stiffness: 320, damping: 22 }

export function TopBar() {
  return (
    <motion.div
      className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 md:px-10 py-5 mix-blend-difference"
      initial={{ y: -30, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
    >
      <motion.div
        className="flex items-center gap-3 cursor-pointer"
        whileHover={{ scale: 1.04 }}
        transition={spring}
      >
        <div className="text-display text-lg font-medium tracking-tight">HELIX</div>
        <div className="hidden md:block text-mono text-[10px] tracking-[0.25em] uppercase opacity-50">// chapters</div>
      </motion.div>
      <div className="text-mono text-[10px] tracking-[0.3em] uppercase opacity-80">
        a motion study · 2026
      </div>
      <motion.a
        href="https://velicostudio.com"
        target="_blank"
        rel="noreferrer"
        className="text-mono text-[10px] tracking-[0.3em] uppercase opacity-80 hover:opacity-100"
        whileHover={{ x: 4, scale: 1.04 }}
        transition={spring}
      >
        Velico Studio →
      </motion.a>
    </motion.div>
  )
}

export function ScrollHint() {
  return (
    <motion.div
      className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-mono text-[10px] tracking-[0.3em] uppercase text-bone/60"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1.2, ease: 'easeOut', delay: 1.5 }}
    >
      <span>scroll</span>
      <motion.div
        className="h-8 w-px bg-bone/40 origin-top"
        animate={{ scaleY: [0.3, 1, 0.3] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
      />
    </motion.div>
  )
}

export function ChapterMeta({ chapter, label, id }: { chapter: string; label: string; id: string }) {
  return (
    <div className="absolute top-24 left-6 md:left-10 z-20 text-mono text-[10px] tracking-[0.3em] uppercase text-bone/65 leading-relaxed">
      <div>chapter · {chapter}</div>
      <div>{label}</div>
      <div className="mt-2 text-bone/40">id: {id}</div>
    </div>
  )
}

// Bottom rolling caption ticker (reel-style)
export function CaptionTicker({ items }: { items: string[] }) {
  const text = items.join('   ·   ') + '   ·   '
  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 overflow-hidden border-t border-bone/10 bg-ink/40 backdrop-blur-sm pointer-events-none">
      <div className="flex animate-ticker whitespace-nowrap py-2 text-mono text-[10px] tracking-[0.4em] uppercase text-bone/55">
        <span className="px-3">{text.repeat(8)}</span>
        <span className="px-3">{text.repeat(8)}</span>
      </div>
    </div>
  )
}

// Live scroll progress indicator (right edge)
export function ScrollRail() {
  const [pct, setPct] = useState(0)
  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      setPct(max <= 0 ? 0 : window.scrollY / max)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  return (
    <div className="fixed top-1/2 right-3 -translate-y-1/2 z-40 h-48 w-px bg-bone/15 pointer-events-none">
      <div className="absolute top-0 left-0 w-full bg-amber" style={{ height: `${pct * 100}%` }} />
      <div
        className="absolute left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-amber"
        style={{ top: `calc(${pct * 100}% - 4px)` }}
      />
    </div>
  )
}
