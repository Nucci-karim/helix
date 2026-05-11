import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import SplitType from 'split-type'

gsap.registerPlugin(ScrollTrigger)

// Cinematic film-opening intro for the very first chapter (Hero / segment A).
// Uses SplitType to split HELIX into per-character spans + GSAP to drive a
// 3D-style char reveal (rotateX, yPercent, stagger). The rest fades in
// around it with strong drop-shadows on the live video — no dark plate.
export default function HeroIntro() {
  const ref = useRef<HTMLDivElement>(null)
  const titleRef = useRef<HTMLDivElement>(null)
  const subtitleRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    const titleEl = titleRef.current
    const subtitleEl = subtitleRef.current
    if (!el || !titleEl) return
    const section = el.closest('section')
    if (!section) return

    // Split the HELIX title into individual characters
    const titleSplit = new SplitType(titleEl, { types: 'chars' })
    const chars = titleSplit.chars || []

    // Split subtitle into words for staggered fade-in
    let subtitleSplit: SplitType | null = null
    if (subtitleEl) {
      subtitleSplit = new SplitType(subtitleEl, { types: 'words' })
    }
    const subtitleWords = subtitleSplit?.words || []

    const presents = el.querySelector<HTMLElement>('[data-h="presents"]')
    const line = el.querySelector<HTMLElement>('[data-h="line"]')
    const chapter = el.querySelector<HTMLElement>('[data-h="chapter"]')
    const cornerTL = el.querySelector<HTMLElement>('[data-h="corner-tl"]')
    const cornerBR = el.querySelector<HTMLElement>('[data-h="corner-br"]')

    // Initial state — perspective lets rotateX feel 3D
    gsap.set(titleEl, { perspective: 1000 })
    gsap.set(chars, {
      yPercent: 130,
      opacity: 0,
      rotateX: -75,
      transformOrigin: '50% 50% -40px',
    })
    gsap.set(subtitleWords, { yPercent: 100, opacity: 0 })
    gsap.set(presents, { y: 24, opacity: 0 })
    gsap.set(line, { scaleX: 0, transformOrigin: 'left center' })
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
      // Frame corners materialize
      .to([cornerTL, cornerBR], { opacity: 1, scale: 1, duration: 0.6, ease: 'power2.out' }, 0)
      // "VELICO STUDIO PRESENTS"
      .to(presents, { y: 0, opacity: 1, duration: 0.9, ease: 'power2.out' }, 0.3)
      // HELIX chars: 3D-style flip-in with rotateX + yPercent, staggered
      .to(chars, {
        yPercent: 0,
        opacity: 1,
        rotateX: 0,
        duration: 1.5,
        stagger: 0.16,
        ease: 'expo.out',
      }, 1.0)
      // Amber accent line draws across
      .to(line, { scaleX: 1, duration: 1.4, ease: 'power2.inOut' }, 2.6)
      // Subtitle words fade up one by one
      .to(subtitleWords, {
        yPercent: 0,
        opacity: 1,
        duration: 0.9,
        stagger: 0.12,
        ease: 'power2.out',
      }, 3.0)
      // Chapter marker
      .to(chapter, { y: 0, opacity: 1, duration: 0.9, ease: 'power2.out' }, 4.0)
      // Cinematic breath: title chars settle with a tiny scale wave
      .to(chars, {
        scale: 0.985,
        duration: 1.2,
        ease: 'sine.inOut',
        stagger: { each: 0.04, from: 'center' },
      }, 4.8)

    return () => {
      tl.scrollTrigger?.kill()
      tl.kill()
      titleSplit.revert()
      subtitleSplit?.revert()
    }
  }, [])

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

      {/* HELIX — SplitType chars driven by GSAP timeline */}
      <div
        ref={titleRef}
        className="text-display text-[26vw] md:text-[18vw] font-light italic tracking-tighter text-bone leading-[0.85]"
        style={{ filter: 'drop-shadow(0 8px 28px rgba(0,0,0,0.95)) drop-shadow(0 0 24px rgba(0,0,0,0.55))' }}
      >
        HELIX
      </div>

      {/* Amber accent line */}
      <div
        data-h="line"
        className="h-[2px] w-40 md:w-64 bg-amber my-6 md:my-8 shadow-[0_0_12px_rgba(214,141,58,0.6)]"
      />

      {/* Italic subtitle — SplitType words */}
      <div
        ref={subtitleRef}
        className="text-display text-base md:text-xl font-light italic text-bone/95 tracking-wide mb-3 overflow-hidden"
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
