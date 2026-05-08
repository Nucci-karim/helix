import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

type Props = {
  number: string
  word: string
  accent?: string // tailwind text color class for the number
}

// Cinematic chapter intro — elements slide in from the right with strong
// drop shadows on the LIVE video (no dark plate covering the canvas).
// Driven by a scrub ScrollTrigger tied to the parent FrameSection's pin entry.
export default function ChapterIntro({ number, word, accent = 'text-amber' }: Props) {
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

    // Initial off-screen positions
    if (labelEl) gsap.set(labelEl, { x: 60, opacity: 0 })
    if (numEl) gsap.set(numEl, { x: '40vw', opacity: 0, scale: 1.05 })
    if (lineEl) gsap.set(lineEl, { scaleX: 0, transformOrigin: 'right center' })
    if (wordEl) gsap.set(wordEl, { x: '50vw', opacity: 0 })

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: '+=85%',
        scrub: 0.5,
      },
    })

    tl.to(labelEl, { x: 0, opacity: 1, duration: 0.4, ease: 'power2.out' }, 0)
    tl.to(numEl, { x: 0, opacity: 1, scale: 1, duration: 1.1, ease: 'power3.out' }, 0.1)
    tl.to(lineEl, { scaleX: 1, duration: 0.7, ease: 'power2.inOut' }, 0.55)
    tl.to(wordEl, { x: 0, opacity: 1, duration: 1.0, ease: 'power3.out' }, 0.75)
    // small breathing scale on the number to feel cinematic
    tl.to(numEl, { scale: 0.985, duration: 0.6, ease: 'power1.inOut' }, 1.5)

    return () => {
      tl.scrollTrigger?.kill()
      tl.kill()
    }
  }, [])

  return (
    <div
      ref={ref}
      className="absolute inset-0 flex flex-col justify-center px-6 md:px-16 max-w-7xl mx-auto pointer-events-none overflow-hidden"
    >
      <div
        data-intro="label"
        className="text-mono text-[10px] md:text-[11px] tracking-[0.4em] uppercase text-bone/85 mb-3 drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]"
      >
        chapter
      </div>
      <div
        data-intro="num"
        className={`text-display text-[26vw] md:text-[18vw] font-light leading-none tracking-tighter ${accent} drop-shadow-[0_8px_30px_rgba(0,0,0,0.85)]`}
        style={{ filter: 'drop-shadow(0 0 18px rgba(0,0,0,0.45))' }}
      >
        {number}
      </div>
      <div
        data-intro="line"
        className="h-px w-full bg-bone/65 my-3 shadow-[0_0_8px_rgba(0,0,0,0.7)]"
      />
      <div
        data-intro="word"
        className="text-display text-[14vw] md:text-[10vw] font-light italic leading-[0.9] tracking-tighter text-bone drop-shadow-[0_6px_24px_rgba(0,0,0,0.9)]"
        style={{ filter: 'drop-shadow(0 0 18px rgba(0,0,0,0.45))' }}
      >
        {word}
      </div>
    </div>
  )
}
