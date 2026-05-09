import { useEffect, useRef, useState, type ReactNode } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import SectionCanvas, { type SectionCanvasState } from './SectionCanvas'
import type { SegmentId } from '../lib/segments'

gsap.registerPlugin(ScrollTrigger)

type FrameSectionProps = {
  segment: SegmentId
  pinDistance?: string
  children?: ReactNode
  intro?: ReactNode
  introEnd?: number // pin progress where intro phase ends (default 0.32)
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
  wipeStyle?: 'rightToLeft' | 'irisVertical' | 'scaleBlur' | 'bottomToTop' | 'leftToRight'
}

export function FrameSection({
  segment, pinDistance = '+=300%', children,
  intro, introEnd = 0.45,
  outro, outroEffect, outroStart = 0.7, outroDarken = 0,
  scaleStart = 1, scaleEnd = 1, hueStart = 0, hueEnd = 0,
  className = '', flashColor,
  wipeIn = true,
  wipeStyle = 'rightToLeft',
}: FrameSectionProps) {
  const ref = useRef<HTMLDivElement>(null)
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

    // Cinematic wipe-in as the section enters viewport
    let wipeTrigger: ScrollTrigger | null = null
    if (wipeIn) {
      const applyWipe = (p: number) => {
        const eased = 1 - Math.pow(1 - p, 2.4)
        const r = (1 - eased) * 100 // remaining inset percent
        switch (wipeStyle) {
          case 'rightToLeft':
            // visible from right edge expanding leftward
            el.style.clipPath = `inset(0 0 0 ${r}%)`
            el.style.transform = ''
            el.style.filter = ''
            el.style.opacity = '1'
            break
          case 'leftToRight':
            // visible from left edge expanding rightward
            el.style.clipPath = `inset(0 ${r}% 0 0)`
            el.style.transform = ''
            el.style.filter = ''
            el.style.opacity = '1'
            break
          case 'bottomToTop':
            // visible from bottom edge expanding up
            el.style.clipPath = `inset(${r}% 0 0 0)`
            el.style.transform = ''
            el.style.filter = ''
            el.style.opacity = '1'
            break
          case 'irisVertical': {
            // letterbox iris opening from horizontal center line outward
            const half = (1 - eased) * 50
            el.style.clipPath = `inset(${half}% 0 ${half}% 0)`
            el.style.transform = ''
            el.style.filter = ''
            el.style.opacity = '1'
            break
          }
          case 'scaleBlur': {
            // cinematic focus pull: scaled up + blurred → settles in
            const scale = 1.18 - eased * 0.18
            const blur = (1 - eased) * 16
            el.style.clipPath = ''
            el.style.transform = `scale(${scale})`
            el.style.filter = `blur(${blur}px)`
            el.style.opacity = String(0.25 + eased * 0.75)
            break
          }
        }
      }
      el.style.willChange = wipeStyle === 'scaleBlur' ? 'transform, filter, opacity' : 'clip-path'
      applyWipe(0)
      wipeTrigger = ScrollTrigger.create({
        trigger: el,
        start: 'top bottom',
        end: 'top top',
        scrub: 1.6,
        onUpdate: (self) => applyWipe(self.progress),
      })
    }

    return () => {
      pin.kill()
      wipeTrigger?.kill()
      contentTween?.scrollTrigger?.kill()
      contentTween?.kill()
    }
  }, [segment, pinDistance, scaleStart, scaleEnd, hueStart, hueEnd, flashColor, intro, introEnd, outro, outroEffect, outroStart, outroDarken, wipeIn, wipeStyle])

  return (
    <section ref={ref} className={`relative h-screen w-full overflow-hidden ${className}`}>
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
