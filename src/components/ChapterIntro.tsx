import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import SplitType from 'split-type'

gsap.registerPlugin(ScrollTrigger)

type Props = {
  number: string
  word: string
  accent?: string // tailwind text color class for the number
  position?: 'left' | 'right'
}

// Cinematic chapter intro — slides in from a side over the live video.
// Uses SplitType to split the chapter word into per-character spans
// for a richer staggered reveal (mask + rotateX + yPercent).
export default function ChapterIntro({
  number, word, accent = 'text-amber', position = 'left',
}: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const wordRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    const wordEl = wordRef.current
    if (!el || !wordEl) return
    const section = el.closest('section')
    if (!section) return

    const labelEl = el.querySelector<HTMLElement>('[data-intro="label"]')
    const numEl = el.querySelector<HTMLElement>('[data-intro="num"]')
    const lineEl = el.querySelector<HTMLElement>('[data-intro="line"]')

    // Split the chapter word into chars
    const wordSplit = new SplitType(wordEl, { types: 'chars' })
    const wordChars = wordSplit.chars || []

    const dir = position === 'right' ? 1 : -1

    // Initial off-screen positions
    gsap.set(labelEl, { x: dir * 80, opacity: 0 })
    gsap.set(numEl, { x: dir * 70 + 'vw', opacity: 0, scale: 1.08 })
    gsap.set(lineEl, {
      scaleX: 0,
      transformOrigin: position === 'right' ? 'right center' : 'left center',
    })
    gsap.set(wordEl, { perspective: 1000 })
    gsap.set(wordChars, {
      yPercent: 120,
      opacity: 0,
      rotateX: -60,
      transformOrigin: '50% 50% -30px',
    })

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: '+=260%',
        scrub: 1.4,
      },
    })

    tl
      .to(labelEl, { x: 0, opacity: 1, duration: 0.7, ease: 'power2.out' }, 0)
      .to(numEl, { x: 0, opacity: 1, scale: 1, duration: 2.2, ease: 'expo.out' }, 0.3)
      .to(lineEl, { scaleX: 1, duration: 1.4, ease: 'power2.inOut' }, 1.4)
      // Chars of the word arrive one-by-one with 3D rotation
      .to(wordChars, {
        yPercent: 0,
        opacity: 1,
        rotateX: 0,
        duration: 1.6,
        stagger: position === 'right' ? { each: 0.12, from: 'end' } : { each: 0.12, from: 'start' },
        ease: 'expo.out',
      }, 2.0)
      .to(numEl, { scale: 0.985, duration: 1.4, ease: 'sine.inOut' }, 4.0)

    return () => {
      tl.scrollTrigger?.kill()
      tl.kill()
      wordSplit.revert()
    }
  }, [position, word])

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
          ref={wordRef}
          className={`text-display text-[12vw] md:text-[8vw] font-light italic leading-[0.9] tracking-tighter text-bone overflow-hidden ${textAlign}`}
          style={{ filter: 'drop-shadow(0 5px 20px rgba(0,0,0,0.95)) drop-shadow(0 0 22px rgba(0,0,0,0.55))' }}
        >
          {word}
        </div>
      </div>
    </div>
  )
}
