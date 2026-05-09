import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

type Props = {
  number: string
  word: string
  accent?: string // tailwind text color class for the number
  position?: 'left' | 'right' // which half of the viewport occupies
}

// Cinematic chapter intro — elements slide in from a side with strong
// drop shadows on the LIVE video (no dark plate covering the canvas).
// Driven by a slow scrub ScrollTrigger tied to the parent FrameSection's
// pin entry. Position 'left' means content occupies left half + slides
// in from left edge. 'right' is the mirror.
export default function ChapterIntro({
  number, word, accent = 'text-amber', position = 'left',
}: Props) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const section = el.closest('section')
    if (!section) return

    const labelEl = el.querySelector<HTMLElement>('[data-intro="label"]')
    const numEl = el.querySelector<HTMLElement>('[data-intro="num"]')
    const lineEl = el.querySelector<HTMLElement>('[data-intro="line"]')
    const wordEl = el.querySelector<HTMLElement>('[data-intro="word"]')

    const dir = position === 'right' ? 1 : -1 // slide-in direction sign

    // Initial off-screen positions — far so the entry feels deliberate
    if (labelEl) gsap.set(labelEl, { x: dir * 80, opacity: 0 })
    if (numEl) gsap.set(numEl, { x: dir * 70 + 'vw', opacity: 0, scale: 1.08 })
    if (lineEl) gsap.set(lineEl, {
      scaleX: 0,
      transformOrigin: position === 'right' ? 'right center' : 'left center',
    })
    if (wordEl) gsap.set(wordEl, { x: dir * 80 + 'vw', opacity: 0 })

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: '+=260%', // VERY SLOW: 2.6 viewports of scroll for the slide-in
        scrub: 1.4,
      },
    })

    // Sequence with generous spacing — each beat lands separately
    tl.to(labelEl, { x: 0, opacity: 1, duration: 0.7, ease: 'power2.out' }, 0)
      .to(numEl, { x: 0, opacity: 1, scale: 1, duration: 2.2, ease: 'expo.out' }, 0.3)
      .to(lineEl, { scaleX: 1, duration: 1.4, ease: 'power2.inOut' }, 1.4)
      .to(wordEl, { x: 0, opacity: 1, duration: 2.2, ease: 'expo.out' }, 2.0)
      // Held breath: number drifts subtle scale for cinematic feel
      .to(numEl, { scale: 0.985, duration: 1.4, ease: 'sine.inOut' }, 3.8)

    return () => {
      tl.scrollTrigger?.kill()
      tl.kill()
    }
  }, [position])

  const containerJustify = position === 'right' ? 'items-end' : 'items-start'
  const textAlign = position === 'right' ? 'text-right' : 'text-left'
  const lineSelf = position === 'right' ? 'self-end' : 'self-start'

  return (
    <div
      ref={ref}
      className={`absolute inset-0 flex flex-col justify-center px-6 md:px-16 pointer-events-none overflow-hidden ${containerJustify}`}
    >
      <div className={`max-w-3xl flex flex-col ${containerJustify}`}>
        <div
          data-intro="label"
          className={`text-mono text-[10px] md:text-[11px] tracking-[0.4em] uppercase text-bone/85 mb-4 drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)] ${textAlign}`}
        >
          chapter
        </div>
        <div
          data-intro="num"
          className={`text-display text-[24vw] md:text-[16vw] font-light leading-none tracking-tighter ${accent} ${textAlign}`}
          style={{ filter: 'drop-shadow(0 6px 24px rgba(0,0,0,0.95)) drop-shadow(0 0 22px rgba(0,0,0,0.55))' }}
        >
          {number}
        </div>
        <div
          data-intro="line"
          className={`h-px w-full max-w-md bg-bone/70 my-3 shadow-[0_0_8px_rgba(0,0,0,0.7)] ${lineSelf}`}
        />
        <div
          data-intro="word"
          className={`text-display text-[12vw] md:text-[8vw] font-light italic leading-[0.9] tracking-tighter text-bone ${textAlign}`}
          style={{ filter: 'drop-shadow(0 5px 20px rgba(0,0,0,0.95)) drop-shadow(0 0 22px rgba(0,0,0,0.55))' }}
        >
          {word}
        </div>
      </div>
    </div>
  )
}
