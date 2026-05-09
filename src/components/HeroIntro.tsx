import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

// Cinematic film-opening intro for the very first chapter (Hero / segment A).
// "VELICO STUDIO PRESENTS" → letter-by-letter HELIX → italic subtitle → chapter mark.
// Driven by a slow scrub ScrollTrigger tied to the parent FrameSection's pin entry.
// No dark plate over the canvas — strong drop-shadows for legibility on the live video.
export default function HeroIntro() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const section = el.closest('section')
    if (!section) return

    const presents = el.querySelector<HTMLElement>('[data-h="presents"]')
    const letters = el.querySelectorAll<HTMLElement>('[data-h="letter"]')
    const line = el.querySelector<HTMLElement>('[data-h="line"]')
    const subtitle = el.querySelector<HTMLElement>('[data-h="subtitle"]')
    const chapter = el.querySelector<HTMLElement>('[data-h="chapter"]')
    const cornerTL = el.querySelector<HTMLElement>('[data-h="corner-tl"]')
    const cornerBR = el.querySelector<HTMLElement>('[data-h="corner-br"]')

    // Initial state — everything off
    gsap.set(presents, { y: 24, opacity: 0 })
    gsap.set(letters, { yPercent: 110, opacity: 0, skewY: 7, transformOrigin: 'bottom center' })
    gsap.set(line, { scaleX: 0, transformOrigin: 'left center' })
    gsap.set(subtitle, { y: 30, opacity: 0 })
    gsap.set(chapter, { y: 18, opacity: 0 })
    gsap.set([cornerTL, cornerBR], { opacity: 0, scale: 0.6 })

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: '+=300%',
        scrub: 1.5,
      },
    })

    tl
      // 1. Corner ticks materialize first — sets the "frame"
      .to([cornerTL, cornerBR], { opacity: 1, scale: 1, duration: 0.6, ease: 'power2.out' }, 0)
      // 2. "VELICO STUDIO PRESENTS" rises in
      .to(presents, { y: 0, opacity: 1, duration: 0.9, ease: 'power2.out' }, 0.3)
      // 3. HELIX letters punch in from below, staggered, with skew straightening
      .to(letters, {
        yPercent: 0,
        opacity: 1,
        skewY: 0,
        duration: 1.6,
        stagger: 0.18,
        ease: 'expo.out',
      }, 1.0)
      // 4. Amber accent line draws across
      .to(line, { scaleX: 1, duration: 1.4, ease: 'power2.inOut' }, 2.6)
      // 5. Italic subtitle fades up
      .to(subtitle, { y: 0, opacity: 1, duration: 1.2, ease: 'power2.out' }, 3.0)
      // 6. Chapter marker arrives last
      .to(chapter, { y: 0, opacity: 1, duration: 0.9, ease: 'power2.out' }, 4.0)
      // 7. Subtle settle — title contracts a tiny bit (cinematic breath)
      .to(letters, { yPercent: -1, duration: 1.0, ease: 'sine.inOut' }, 4.6)

    return () => {
      tl.scrollTrigger?.kill()
      tl.kill()
    }
  }, [])

  const titleLetters = ['H', 'E', 'L', 'I', 'X']

  return (
    <div
      ref={ref}
      className="absolute inset-0 flex flex-col items-center justify-center px-6 pointer-events-none overflow-hidden"
    >
      {/* Corner frame ticks */}
      <svg
        data-h="corner-tl"
        className="absolute top-20 left-10 w-8 h-8 text-bone/55"
        viewBox="0 0 32 32"
        fill="none"
        style={{ filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.9))' }}
      >
        <path d="M0 0 H10 M0 0 V10" stroke="currentColor" strokeWidth="1.4" />
      </svg>
      <svg
        data-h="corner-br"
        className="absolute bottom-24 right-10 w-8 h-8 text-bone/55"
        viewBox="0 0 32 32"
        fill="none"
        style={{ filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.9))' }}
      >
        <path d="M32 32 H22 M32 32 V22" stroke="currentColor" strokeWidth="1.4" />
      </svg>

      {/* Top label */}
      <div
        data-h="presents"
        className="text-mono text-[10px] md:text-[11px] tracking-[0.5em] uppercase text-bone/85 mb-12 md:mb-16"
        style={{ filter: 'drop-shadow(0 2px 8px rgba(0,0,0,0.95))' }}
      >
        velico studio presents
      </div>

      {/* HELIX letter-by-letter */}
      <div
        className="flex items-baseline justify-center"
        style={{ filter: 'drop-shadow(0 8px 28px rgba(0,0,0,0.95)) drop-shadow(0 0 24px rgba(0,0,0,0.55))' }}
      >
        {titleLetters.map((l, i) => (
          <span
            key={i}
            className="overflow-hidden inline-block"
            style={{ lineHeight: 0.85 }}
          >
            <span
              data-h="letter"
              className="text-display text-[26vw] md:text-[18vw] font-light italic tracking-tighter text-bone inline-block"
            >
              {l}
            </span>
          </span>
        ))}
      </div>

      {/* Amber accent line */}
      <div
        data-h="line"
        className="h-[2px] w-40 md:w-64 bg-amber my-6 md:my-8 shadow-[0_0_12px_rgba(214,141,58,0.6)]"
      />

      {/* Italic subtitle */}
      <div
        data-h="subtitle"
        className="text-display text-base md:text-xl font-light italic text-bone/95 tracking-wide mb-3"
        style={{ filter: 'drop-shadow(0 2px 10px rgba(0,0,0,0.95))' }}
      >
        a motion study
      </div>

      {/* Chapter marker */}
      <div
        data-h="chapter"
        className="text-mono text-[10px] md:text-[11px] tracking-[0.5em] uppercase text-amber/90"
        style={{ filter: 'drop-shadow(0 2px 8px rgba(0,0,0,0.95))' }}
      >
        chapter 01 / origin
      </div>
    </div>
  )
}
