import { useEffect, useRef, useState, type ReactNode } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import SectionCanvas, { type SectionCanvasState } from './SectionCanvas'
import type { SegmentId } from '../lib/segments'

gsap.registerPlugin(ScrollTrigger)

type FrameSectionProps = {
  segment: SegmentId
  pinDistance?: string
  id?: string
  children?: ReactNode
  intro?: ReactNode
  introEnd?: number // pin progress where intro phase ends (default 0.32)
  introDarken?: number // darken applied during intro phase (default 0)
  outro?: ReactNode
  outroEffect?: 'glitch' | 'multiply' | 'darken'
  outroStart?: number // pin progress where outro phase begins (default 0.7)
  outroDarken?: number // peak darken amount during outro (default 0)
  scaleStart?: number
  scaleEnd?: number
  hueStart?: number
  hueEnd?: number
  className?: string
  flashColor?: string
  wipeIn?: boolean // wipe-in transition on entry (default true)
  wipeStyle?:
    | 'slideFromRight'
    | 'slideFromLeft'
    | 'slideFromTop'
    | 'slideFromBottom'
    | 'scaleBlur'
    | 'rightToLeft'    // legacy clip-path variants kept for variety
    | 'leftToRight'
    | 'bottomToTop'
    | 'irisVertical'
}

export function FrameSection({
  segment, pinDistance = '+=300%', id, children,
  intro, introEnd = 0.45, introDarken = 0,
  outro, outroEffect, outroStart = 0.7, outroDarken = 0,
  scaleStart = 1, scaleEnd = 1, hueStart = 0, hueEnd = 0,
  className = '', flashColor,
  wipeIn = true,
  wipeStyle = 'slideFromRight',
}: FrameSectionProps) {
  const ref = useRef<HTMLDivElement>(null)
  const innerRef = useRef<HTMLDivElement>(null)
  const introRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const outroRef = useRef<HTMLDivElement>(null)
  const [canvasState, setCanvasState] = useState<SectionCanvasState>({
    segment, progress: 0, scale: scaleStart, hueShift: hueStart,
    darken: 0, glitchAmount: 0, multiplyOpacity: 0,
    flashColor, flashAmount: 0,
  })

  useEffect(() => {
    const el = ref.current
    const content = contentRef.current
    const introEl = introRef.current
    const outroEl = outroRef.current
    if (!el) return
    const hasIntro = !!intro
    const hasOutro = !!outro
    const pin = ScrollTrigger.create({
      trigger: el, start: 'top top', end: pinDistance,
      pin: true, pinSpacing: true, scrub: 0.3,
      onUpdate: (self) => {
        if (!self.isActive) return
        const p = self.progress
        // Video scrubs across the ENTIRE pin (no freeze at intro/outro).
        // Intro and outro overlays animate on top while video keeps moving.
        const videoP = p
        // Flash punches at start and end
        let flash = 0
        if (p < 0.06) flash = (1 - p / 0.06) * 0.5
        else if (p > 0.94) flash = ((p - 0.94) / 0.06) * 0.4
        // Effect ramps + content opacity
        let glitch = 0
        let multiply = 0
        let darken = 0
        let introOpacity = 0
        let mainOpacity = 1
        let outroOpacity = 0
        if (hasIntro) {
          if (p < introEnd) {
            // intro stays visible through most of the phase (lets the slide-in
            // animation play fully), then fades quickly in the last 25%
            const holdEnd = introEnd * 0.75
            if (p < holdEnd) {
              introOpacity = 1
            } else {
              introOpacity = 1 - (p - holdEnd) / (introEnd - holdEnd)
            }
            mainOpacity = Math.min(1, Math.max(0, (p - introEnd * 0.7) / (introEnd * 0.3)))
            // Intro-phase darken — hides the section seam during bridge and
            // dims bright frames. Quick fade so the video reveals soon and
            // the user doesn't sit waiting on dark while the bridge is gone.
            if (introDarken > 0) {
              const introP = p / introEnd
              const factor = introP < 0.4 ? 1 : Math.max(0, 1 - (introP - 0.4) / 0.3)
              darken = Math.max(darken, introDarken * factor)
            }
          } else {
            introOpacity = 0
          }
        }
        if (hasOutro && p > outroStart) {
          const op = (p - outroStart) / (1 - outroStart)
          mainOpacity = Math.max(0, 1 - op * 1.4)
          outroOpacity = Math.min(1, Math.max(0, (op - 0.15) * 1.5))
          if (outroEffect === 'glitch') {
            glitch = op < 0.5 ? op * 1.2 : 0.55 + Math.sin(op * Math.PI * 6) * 0.18
          } else if (outroEffect === 'multiply') {
            multiply = op < 0.5 ? op * 2 : 1
          } else if (outroEffect === 'darken') {
            darken = op < 0.5 ? op * 2 * outroDarken : outroDarken
          }
        }
        // Cinematic exit darken — last 10% of pin gently fades canvas to ink.
        // The next section then slides in over a clean black backdrop instead
        // of cutting directly between two contrasting video frames.
        if (p > 0.9) {
          const exitP = (p - 0.9) / 0.1
          const exitDarken = exitP * exitP * 0.95 // ease-in
          darken = Math.max(darken, exitDarken)
          outroOpacity = Math.min(outroOpacity, 1 - exitP * 0.6)
        }
        if (introEl) introEl.style.opacity = String(introOpacity)
        if (content) content.style.opacity = String(mainOpacity)
        if (outroEl) outroEl.style.opacity = String(outroOpacity)
        setCanvasState({
          segment,
          progress: videoP,
          scale: scaleStart + (scaleEnd - scaleStart) * videoP,
          hueShift: hueStart + (hueEnd - hueStart) * videoP,
          darken, glitchAmount: glitch, multiplyOpacity: multiply,
          flashColor, flashAmount: flash,
        })
      },
    })
    let contentTween: gsap.core.Tween | null = null
    if (content) {
      gsap.set(content, { opacity: 0, y: 60 })
      contentTween = gsap.to(content, {
        opacity: 1, y: 0, duration: 1.1, ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 75%', toggleActions: 'play none none reverse' },
      })
    }
    if (outroEl) gsap.set(outroEl, { opacity: 0 })
    if (introEl) gsap.set(introEl, { opacity: hasIntro ? 1 : 0 })

    // Cinematic wipe-in as the section enters viewport — applied to inner
    // wrapper so the section's bg-ink (black) remains visible behind during
    // the transition.
    let wipeTrigger: ScrollTrigger | null = null
    const inner = innerRef.current
    if (wipeIn && inner) {
      const applyWipe = (p: number) => {
        // Sinusoidal ease — slow at both edges, fast in the middle.
        // Feels weighted and deliberate, not front-loaded.
        const eased = 0.5 - 0.5 * Math.cos(p * Math.PI)
        const r = (1 - eased) * 100 // remaining offset/inset percent
        // Reset all transforms first
        inner.style.clipPath = ''
        inner.style.transform = ''
        inner.style.filter = ''
        inner.style.opacity = '1'
        switch (wipeStyle) {
          case 'slideFromRight':
            // Video slides in from the right edge over a black background
            inner.style.transform = `translate3d(${r}%, 0, 0)`
            break
          case 'slideFromLeft':
            inner.style.transform = `translate3d(-${r}%, 0, 0)`
            break
          case 'slideFromTop':
            inner.style.transform = `translate3d(0, -${r}%, 0)`
            break
          case 'slideFromBottom':
            inner.style.transform = `translate3d(0, ${r}%, 0)`
            break
          case 'scaleBlur': {
            // Cinematic focus pull: gently scaled + blurred → settles in.
            // Kept subtle so the video stays clearly visible throughout.
            const scale = 1.10 - eased * 0.10
            const blur = (1 - eased) * 8
            inner.style.transform = `scale(${scale})`
            inner.style.filter = `blur(${blur}px)`
            inner.style.opacity = String(0.55 + eased * 0.45)
            break
          }
          case 'rightToLeft':
            inner.style.clipPath = `inset(0 0 0 ${r}%)`
            break
          case 'leftToRight':
            inner.style.clipPath = `inset(0 ${r}% 0 0)`
            break
          case 'bottomToTop':
            inner.style.clipPath = `inset(${r}% 0 0 0)`
            break
          case 'irisVertical': {
            const half = (1 - eased) * 50
            inner.style.clipPath = `inset(${half}% 0 ${half}% 0)`
            break
          }
        }
      }
      inner.style.willChange = wipeStyle === 'scaleBlur'
        ? 'transform, filter, opacity'
        : wipeStyle.startsWith('slide')
        ? 'transform'
        : 'clip-path'
      applyWipe(0)
      wipeTrigger = ScrollTrigger.create({
        trigger: el,
        // Wipe completes exactly when the pin engages so the slide doesn't
        // conflict with the pinned section's fixed position.
        start: 'top bottom',
        end: 'top top',
        scrub: 2.5,
        onUpdate: (self) => applyWipe(self.progress),
      })
    }

    return () => {
      pin.kill()
      wipeTrigger?.kill()
      contentTween?.scrollTrigger?.kill()
      contentTween?.kill()
    }
  }, [segment, pinDistance, scaleStart, scaleEnd, hueStart, hueEnd, flashColor, intro, introEnd, introDarken, outro, outroEffect, outroStart, outroDarken, wipeIn, wipeStyle])

  return (
    <section
      ref={ref}
      id={id}
      className={`relative h-screen w-full overflow-hidden bg-ink ${className}`}
    >
      {/* Inner wrapper carries the wipe transform — the section's bg-ink is
          revealed behind during slide-in transitions. */}
      <div ref={innerRef} className="absolute inset-0 will-change-transform">
        <SectionCanvas state={canvasState} />
        <div ref={contentRef} className="relative z-10 h-full w-full">{children}</div>
        {intro && (
          <div ref={introRef} className="absolute inset-0 z-30 pointer-events-none">
            {intro}
          </div>
        )}
        {outro && (
          <div ref={outroRef} className="absolute inset-0 z-20 pointer-events-none">
            {outro}
            {outroEffect === 'glitch' && <div className="scanlines absolute inset-0 z-20 pointer-events-none" />}
          </div>
        )}
      </div>
    </section>
  )
}

type BreakSectionProps = {
  effect: 'glitch' | 'multiply'
  freezeSegment: SegmentId
  freezeProgress: number
  children?: ReactNode
}

export function BreakSection({ effect, freezeSegment, freezeProgress, children }: BreakSectionProps) {
  const ref = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const [canvasState, setCanvasState] = useState<SectionCanvasState>({
    segment: freezeSegment, progress: freezeProgress, scale: 1, hueShift: 0,
    darken: 0, glitchAmount: 0, multiplyOpacity: 0,
  })

  useEffect(() => {
    const el = ref.current
    const content = contentRef.current
    if (!el) return
    const st = ScrollTrigger.create({
      trigger: el, start: 'top top', end: '+=140%',
      pin: true, pinSpacing: true, scrub: 0.3,
      onUpdate: (self) => {
        if (!self.isActive) return
        const p = self.progress
        const wave = Math.sin(p * Math.PI)
        setCanvasState({
          segment: freezeSegment,
          progress: freezeProgress,
          scale: effect === 'glitch' ? 1 + wave * 0.08 : 1,
          hueShift: 0, darken: 0,
          glitchAmount: effect === 'glitch' ? wave : 0,
          multiplyOpacity: effect === 'multiply' ? wave : 0,
        })
      },
    })
    let contentTween: gsap.core.Tween | null = null
    if (content) {
      gsap.set(content, { opacity: 0, y: 40 })
      contentTween = gsap.to(content, {
        opacity: 1, y: 0, duration: 0.9, ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 75%', toggleActions: 'play none none reverse' },
      })
    }
    return () => {
      st.kill()
      contentTween?.scrollTrigger?.kill()
      contentTween?.kill()
    }
  }, [effect, freezeSegment, freezeProgress])

  return (
    <section ref={ref} className="relative h-screen w-full overflow-hidden">
      <SectionCanvas state={canvasState} />
      <div ref={contentRef} className="relative z-10 h-full w-full">{children}</div>
      {effect === 'glitch' && <div className="scanlines absolute inset-0 z-20 pointer-events-none" />}
      <div className="noise" />
    </section>
  )
}

type WipeSectionProps = {
  fromSegment: SegmentId
  fromProgress: number
  toSegment: SegmentId
  toProgress: number
  children?: ReactNode
}

export function WipeSection({ fromSegment, fromProgress, toSegment, toProgress, children }: WipeSectionProps) {
  const ref = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const [canvasState, setCanvasState] = useState<SectionCanvasState>({
    segment: fromSegment, progress: fromProgress,
    secondarySegment: toSegment, secondaryProgress: toProgress,
    blend: 0, scale: 1, hueShift: 0, darken: 0,
    glitchAmount: 0, multiplyOpacity: 0, wipeRing: 0,
  })

  useEffect(() => {
    const el = ref.current
    const content = contentRef.current
    if (!el) return
    const st = ScrollTrigger.create({
      trigger: el, start: 'top top', end: '+=180%',
      pin: true, pinSpacing: true, scrub: 0.3,
      onUpdate: (self) => {
        if (!self.isActive) return
        const p = self.progress
        const wave = Math.sin(p * Math.PI)
        setCanvasState({
          segment: fromSegment, progress: fromProgress,
          secondarySegment: toSegment, secondaryProgress: toProgress,
          blend: p, wipeRing: p,
          scale: 1 + wave * 0.06,
          hueShift: 0, darken: 0,
          glitchAmount: 0, multiplyOpacity: 0,
        })
      },
    })
    let contentTween: gsap.core.Tween | null = null
    if (content) {
      gsap.set(content, { opacity: 0, y: 40 })
      contentTween = gsap.to(content, {
        opacity: 1, y: 0, duration: 0.9, ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 75%', toggleActions: 'play none none reverse' },
      })
    }
    return () => {
      st.kill()
      contentTween?.scrollTrigger?.kill()
      contentTween?.kill()
    }
  }, [fromSegment, fromProgress, toSegment, toProgress])

  return (
    <section ref={ref} className="relative h-screen w-full overflow-hidden">
      <SectionCanvas state={canvasState} />
      <div ref={contentRef} className="relative z-10 h-full w-full">{children}</div>
      <div className="noise" />
    </section>
  )
}

type EditorialSectionProps = {
  freezeSegment: SegmentId
  freezeProgress: number
  darken?: number
  pinDistance?: string
  children?: ReactNode
}

export function EditorialSection({
  freezeSegment, freezeProgress, darken = 0.78, pinDistance = '+=180%', children,
}: EditorialSectionProps) {
  const ref = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const [canvasState, setCanvasState] = useState<SectionCanvasState>({
    segment: freezeSegment, progress: freezeProgress,
    scale: 1.04, hueShift: 0, darken,
    glitchAmount: 0, multiplyOpacity: 0,
  })

  useEffect(() => {
    const el = ref.current
    const content = contentRef.current
    if (!el) return
    const st = ScrollTrigger.create({
      trigger: el, start: 'top top', end: pinDistance,
      pin: true, pinSpacing: true, scrub: 0.3,
      onUpdate: (self) => {
        if (!self.isActive) return
        setCanvasState({
          segment: freezeSegment, progress: freezeProgress,
          scale: 1.04, hueShift: 0, darken,
          glitchAmount: 0, multiplyOpacity: 0,
        })
      },
    })
    let contentTween: gsap.core.Tween | null = null
    if (content) {
      gsap.set(content, { opacity: 0, y: 60 })
      contentTween = gsap.to(content, {
        opacity: 1, y: 0, duration: 1.2, ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 70%', toggleActions: 'play none none reverse' },
      })
    }
    return () => {
      st.kill()
      contentTween?.scrollTrigger?.kill()
      contentTween?.kill()
    }
  }, [freezeSegment, freezeProgress, darken, pinDistance])

  return (
    <section ref={ref} className="relative h-screen w-full overflow-hidden">
      <SectionCanvas state={canvasState} />
      <div ref={contentRef} className="relative z-10 h-full w-full">{children}</div>
    </section>
  )
}
