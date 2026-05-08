import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

type Props = {
  number: string // "01"
  word: string // "ORIGIN"
  subtitle?: string
  accent?: string // tailwind color class e.g. "text-amber"
  bg?: string // background color hex
}

// Full-bleed chapter punch card (no canvas) — pure typography on color block.
// Used as a hard cinematic divider between segments.
export default function ChapterCard({ number, word, subtitle, accent = 'text-amber', bg = '#0a0a0f' }: Props) {
  const ref = useRef<HTMLElement>(null)
  const numRef = useRef<HTMLDivElement>(null)
  const wordRef = useRef<HTMLDivElement>(null)
  const subRef = useRef<HTMLDivElement>(null)
  const lineRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: el,
        start: 'top top',
        end: '+=120%',
        pin: true,
        pinSpacing: true,
        scrub: 0.6,
      },
    })

    if (numRef.current && wordRef.current && subRef.current && lineRef.current) {
      gsap.set([numRef.current, wordRef.current, subRef.current], { opacity: 0, y: 80 })
      gsap.set(lineRef.current, { scaleX: 0, transformOrigin: 'left center' })

      tl.to(numRef.current, { opacity: 1, y: 0, duration: 0.6 }, 0.0)
        .to(lineRef.current, { scaleX: 1, duration: 0.8 }, 0.15)
        .to(wordRef.current, { opacity: 1, y: 0, duration: 0.7 }, 0.2)
        .to(subRef.current, { opacity: 1, y: 0, duration: 0.5 }, 0.45)
        .to({}, { duration: 0.6 }, 0.7) // hold
        .to([numRef.current, wordRef.current, subRef.current], { opacity: 0, y: -40, duration: 0.6 }, 1.3)
        .to(lineRef.current, { scaleX: 0, transformOrigin: 'right center', duration: 0.5 }, 1.4)
    }

    return () => {
      tl.scrollTrigger?.kill()
      tl.kill()
    }
  }, [])

  return (
    <section ref={ref} className="relative h-screen w-full overflow-hidden" style={{ background: bg }}>
      <div className="noise" />
      {/* corner ticks */}
      <div className="absolute inset-6 md:inset-10 pointer-events-none border border-bone/10" />
      <div className="absolute top-6 left-6 md:top-10 md:left-10 text-mono text-[10px] tracking-[0.4em] uppercase text-bone/40">
        chapter
      </div>
      <div className="absolute top-6 right-6 md:top-10 md:right-10 text-mono text-[10px] tracking-[0.4em] uppercase text-bone/40">
        velico · helix
      </div>
      <div className="absolute bottom-6 left-6 md:bottom-10 md:left-10 text-mono text-[10px] tracking-[0.4em] uppercase text-bone/40 animate-flicker">
        ● rec
      </div>

      <div className="relative z-10 h-full flex flex-col justify-center px-6 md:px-16 max-w-7xl mx-auto">
        <div ref={numRef} className={`text-display text-[24vw] md:text-[18vw] font-light leading-none tracking-tighter ${accent}`}>
          {number}
        </div>
        <div ref={lineRef} className="h-px w-full bg-bone/30 my-4" />
        <div ref={wordRef} className="text-display text-[14vw] md:text-[10vw] font-light italic leading-[0.9] tracking-tighter text-bone">
          {word}
        </div>
        {subtitle && (
          <div ref={subRef} className="mt-6 text-mono text-xs md:text-sm tracking-[0.3em] uppercase text-bone/65 max-w-xl">
            {subtitle}
          </div>
        )}
      </div>
    </section>
  )
}
