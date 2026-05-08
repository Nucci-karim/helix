import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

// Reel-style countdown: 04 → 03 → 02 → 01 driven by scroll.
// Single fullscreen number that swaps as user scrolls.
export default function Countdown() {
  const ref = useRef<HTMLElement>(null)
  const numRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    const numEl = numRef.current
    if (!el || !numEl) return

    const numbers = ['04', '03', '02', '01']
    const st = ScrollTrigger.create({
      trigger: el, start: 'top top', end: '+=180%',
      pin: true, pinSpacing: true, scrub: 0.4,
      onUpdate: (self) => {
        const idx = Math.min(numbers.length - 1, Math.floor(self.progress * numbers.length))
        if (numEl.dataset.idx !== String(idx)) {
          numEl.dataset.idx = String(idx)
          numEl.textContent = numbers[idx]
          gsap.fromTo(numEl, { scale: 0.7, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.45, ease: 'expo.out' })
        }
      },
    })
    return () => st.kill()
  }, [])

  return (
    <section ref={ref} className="relative h-screen w-full overflow-hidden bg-ink">
      <div className="noise" />
      <div className="absolute top-6 left-6 md:top-10 md:left-10 text-mono text-[10px] tracking-[0.4em] uppercase text-bone/40">
        sequence · cue
      </div>
      <div className="absolute top-6 right-6 md:top-10 md:right-10 text-mono text-[10px] tracking-[0.4em] uppercase text-amber animate-flicker">
        ● live
      </div>
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 text-mono text-[10px] tracking-[0.4em] uppercase text-bone/50">
        scroll to advance
      </div>
      <div className="relative h-full flex items-center justify-center">
        <div ref={numRef} className="text-display text-[55vw] md:text-[35vw] leading-none font-light text-amber tabular-nums">
          04
        </div>
      </div>
      {/* corner ticks */}
      <svg className="absolute top-10 left-10 w-6 h-6 text-bone/40" viewBox="0 0 24 24" fill="none">
        <path d="M0 0 H8 M0 0 V8" stroke="currentColor" strokeWidth="1.2" />
      </svg>
      <svg className="absolute top-10 right-10 w-6 h-6 text-bone/40" viewBox="0 0 24 24" fill="none">
        <path d="M24 0 H16 M24 0 V8" stroke="currentColor" strokeWidth="1.2" />
      </svg>
      <svg className="absolute bottom-10 left-10 w-6 h-6 text-bone/40" viewBox="0 0 24 24" fill="none">
        <path d="M0 24 H8 M0 24 V16" stroke="currentColor" strokeWidth="1.2" />
      </svg>
      <svg className="absolute bottom-10 right-10 w-6 h-6 text-bone/40" viewBox="0 0 24 24" fill="none">
        <path d="M24 24 H16 M24 24 V16" stroke="currentColor" strokeWidth="1.2" />
      </svg>
    </section>
  )
}
