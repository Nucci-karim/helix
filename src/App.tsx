import { useEffect, useState } from 'react'
import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Loader from './components/Loader'
import { TopBar, ScrollHint, ChapterMeta, CaptionTicker, ScrollRail } from './components/Chrome'
import { FrameSection } from './components/Sections'
import { Scrim, Letterbox, TransitionEdges } from './components/Scrims'
import Countdown from './components/Countdown'
import { FramesProvider } from './lib/frames-context'
import { preloadAllFrames, type FrameStore } from './lib/preload'

gsap.registerPlugin(ScrollTrigger)
if (typeof window !== 'undefined') {
  ;(window as any).ScrollTrigger = ScrollTrigger
}

const TICKER_ITEMS = [
  'helix · chapters',
  'a motion study by velico studio',
  '04 chapters · 326 frames',
  'every brand has a sequence',
  'commission a study at velicostudio.com',
]

// Reusable big chapter title overlay used as `intro` of each FrameSection
function ChapterIntro({ number, word, accent = 'text-amber' }: { number: string; word: string; accent?: string }) {
  return (
    <div className="absolute inset-0 flex flex-col justify-center px-6 md:px-16 max-w-7xl mx-auto bg-ink/55 backdrop-blur-sm">
      <div className="text-mono text-[10px] tracking-[0.4em] uppercase text-bone/50 mb-4">chapter</div>
      <div className={`text-display text-[20vw] md:text-[14vw] font-light leading-none tracking-tighter ${accent}`}>
        {number}
      </div>
      <div className="h-px w-full bg-bone/30 my-3" />
      <div className="text-display text-[12vw] md:text-[8vw] font-light italic leading-[0.9] tracking-tighter text-bone">
        {word}
      </div>
    </div>
  )
}

export default function App() {
  const [progress, setProgress] = useState(0)
  const [frames, setFrames] = useState<FrameStore | null>(null)

  useEffect(() => {
    preloadAllFrames((l, t) => setProgress(l / t)).then(setFrames)
  }, [])

  useEffect(() => {
    if (!frames) return
    const lenis = new Lenis({
      duration: 1.0,
      easing: (t) => 1 - Math.pow(1 - t, 3),
      smoothWheel: true,
      wheelMultiplier: 1.0,
    })
    const raf = (time: number) => { lenis.raf(time); requestAnimationFrame(raf) }
    requestAnimationFrame(raf)
    lenis.on('scroll', ScrollTrigger.update)
    const refreshTimer = setTimeout(() => ScrollTrigger.refresh(), 250)
    return () => { clearTimeout(refreshTimer); lenis.destroy() }
  }, [frames])

  if (!frames) return <Loader progress={progress} />

  return (
    <FramesProvider frames={frames}>
      <TopBar />
      <ScrollRail />
      <main className="relative">

        {/* COUNTDOWN INTRO */}
        <Countdown />

        {/* CHAPTER 01 — ORIGIN
            intro: chapter title · main: hero copy · outro: glitch + interference */}
        <FrameSection
          segment="a"
          pinDistance="+=560%"
          scaleStart={1.1}
          scaleEnd={1}
          flashColor="rgba(214,141,58,0.6)"
          intro={<ChapterIntro number="01" word="ORIGIN" accent="text-amber" />}
          introEnd={0.14}
          outroEffect="glitch"
          outroStart={0.66}
          outro={
            <>
              <Scrim direction="center" opacity={0.85} />
              <ChapterMeta chapter="01.5 · rupture" label="signal break" id="hlx-002" />
              <div className="absolute inset-0 flex items-center justify-center px-6 text-center">
                <div>
                  <div className="text-mono text-[11px] tracking-[0.4em] uppercase text-bone/75 mb-8">
                    · signal interruption
                  </div>
                  <h2 className="text-display text-[12vw] md:text-[8vw] leading-[0.9] font-light glitch-rgb">
                    interference
                  </h2>
                  <p className="text-bone/85 text-sm md:text-base mt-6 max-w-md mx-auto font-light">
                    The frame breaks. The sequence persists.
                  </p>
                </div>
              </div>
            </>
          }
        >
          <TransitionEdges topHeight={0} bottomHeight={180} />
          <Scrim direction="bl" />
          <Scrim direction="bottom" opacity={0.6} />
          <Letterbox />
          <ChapterMeta chapter="01 · origin" label="seq · A" id="hlx-001" />
          <div className="absolute inset-0 flex flex-col justify-end p-6 md:p-12 pb-24 z-10">
            <div className="max-w-5xl">
              <div className="text-mono text-[11px] tracking-[0.4em] uppercase text-amber mb-6">
                · live · sequence 01
              </div>
              <h1 className="text-display text-[14vw] md:text-[10vw] leading-[0.9] font-light tracking-tighter drop-shadow-[0_4px_24px_rgba(0,0,0,0.6)]">
                Every brand
                <br />
                <span className="italic font-normal text-amber">has a sequence.</span>
              </h1>
              <p className="text-bone/80 text-sm md:text-base mt-8 max-w-md font-light leading-relaxed">
                HELIX is a four-chapter motion study by Velico Studio.
              </p>
            </div>
            <ScrollHint />
          </div>
        </FrameSection>

        {/* CHAPTER 02 — FORM
            intro: chapter title · main: form copy · outro: multiply echo + four takes */}
        <FrameSection
          segment="b"
          pinDistance="+=620%"
          scaleStart={1}
          scaleEnd={1.1}
          flashColor="rgba(232,224,212,0.4)"
          intro={<ChapterIntro number="02" word="FORM" accent="text-bone" />}
          introEnd={0.14}
          outroEffect="multiply"
          outroStart={0.66}
          outro={
            <>
              <Scrim direction="center" opacity={0.5} />
              <ChapterMeta chapter="02.5 · iteration" label="variation" id="hlx-004" />
              <div className="absolute inset-0 flex items-center justify-center px-6 text-center">
                <div className="bg-ink/45 backdrop-blur-sm px-10 py-8 rounded-sm">
                  <div className="text-mono text-[11px] tracking-[0.4em] uppercase text-bone/85 mb-6">
                    · variation
                  </div>
                  <h2 className="text-display text-[12vw] md:text-[7vw] leading-[0.9] font-light tracking-tighter">
                    <span className="italic">four</span> takes
                    <br />
                    one truth.
                  </h2>
                </div>
              </div>
            </>
          }
        >
          <TransitionEdges topHeight={180} bottomHeight={180} />
          <Scrim direction="left" />
          <Scrim direction="right" />
          <Letterbox />
          <ChapterMeta chapter="02 · form" label="seq · B" id="hlx-003" />
          <div className="absolute inset-0 grid grid-cols-12 gap-6 px-6 md:px-12 py-24 z-10">
            <div className="col-span-12 md:col-span-5 flex flex-col justify-center">
              <div className="text-mono text-[11px] tracking-[0.4em] uppercase text-amber/95 mb-4">
                · sequence 02 / form
              </div>
              <h2 className="text-display text-[10vw] md:text-[5.5vw] leading-[0.95] font-light tracking-tighter drop-shadow-[0_4px_24px_rgba(0,0,0,0.7)]">
                Form
                <br />
                emerges in
                <br />
                <span className="italic">motion.</span>
              </h2>
            </div>
            <div className="hidden md:block md:col-span-2" />
            <div className="col-span-12 md:col-span-5 flex flex-col justify-end gap-6">
              <div className="text-bone/80 text-sm leading-relaxed font-light max-w-sm md:ml-auto md:text-right">
                A brand is not a logo. It is a rhythm. A way of moving. A signal that travels at the speed of attention and lands with weight.
              </div>
              <div className="grid grid-cols-3 gap-3 text-mono text-[10px] uppercase tracking-[0.2em] text-bone/65 md:ml-auto md:text-right">
                <div><div className="text-bone text-xl">00.4s</div><div className="mt-1">first impression</div></div>
                <div><div className="text-bone text-xl">07s</div><div className="mt-1">attention window</div></div>
                <div><div className="text-bone text-xl">∞</div><div className="mt-1">memory loop</div></div>
              </div>
            </div>
          </div>
        </FrameSection>

        {/* CHAPTER 03 — RELEASE
            intro: chapter title · main: ignite copy · outro: editorial reflect (heavy darken + quote) */}
        <FrameSection
          segment="c"
          pinDistance="+=620%"
          scaleStart={1}
          scaleEnd={1.18}
          hueStart={0}
          hueEnd={-15}
          flashColor="rgba(255,122,69,0.6)"
          intro={<ChapterIntro number="03" word="RELEASE" accent="text-ember" />}
          introEnd={0.14}
          outroEffect="darken"
          outroDarken={0.78}
          outroStart={0.62}
          outro={
            <>
              <ChapterMeta chapter="03.5 · reflect" label="inter" id="hlx-006" />
              <div className="absolute inset-0 flex flex-col justify-center px-6 md:px-16 max-w-6xl mx-auto">
                <div className="text-mono text-[11px] tracking-[0.4em] uppercase text-bone/55 mb-10">
                  · inter / reflect
                </div>
                <blockquote className="text-display text-[8vw] md:text-[4.5vw] leading-[1.1] font-light tracking-tight text-bone/95">
                  <span className="text-amber italic">"</span>
                  The mistake is to think a brand is what you make.
                  <br className="hidden md:block" />
                  A brand is what survives the sequence.
                  <span className="text-amber italic">"</span>
                </blockquote>
                <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-6 text-mono text-[10px] uppercase tracking-[0.2em] text-bone/65 max-w-3xl">
                  <div><div className="text-bone text-xl mb-1">04</div><div>chapters</div></div>
                  <div><div className="text-bone text-xl mb-1">326</div><div>frames</div></div>
                  <div><div className="text-bone text-xl mb-1">24</div><div>fps native</div></div>
                  <div><div className="text-bone text-xl mb-1">∞</div><div>iterations</div></div>
                </div>
              </div>
            </>
          }
        >
          <TransitionEdges topHeight={180} bottomHeight={180} />
          <Scrim direction="center" opacity={0.4} />
          <ChapterMeta chapter="03 · release" label="seq · C" id="hlx-005" />
          <div className="absolute inset-0 flex items-center justify-center px-6 z-10">
            <div className="text-center max-w-3xl">
              <div className="text-mono text-[11px] tracking-[0.4em] uppercase text-amber mb-8 drop-shadow-[0_2px_12px_rgba(0,0,0,0.8)]">
                · sequence 03 / release
              </div>
              <h2 className="text-display text-[14vw] md:text-[9vw] leading-[0.9] font-light tracking-tighter drop-shadow-[0_6px_30px_rgba(0,0,0,0.7)]">
                <span className="italic">ignite.</span>
              </h2>
              <p className="text-bone text-sm md:text-base mt-8 max-w-md mx-auto font-light leading-relaxed drop-shadow-[0_2px_12px_rgba(0,0,0,0.8)]">
                Energy released along the right axis. Not noise. Inevitability.
              </p>
            </div>
          </div>
        </FrameSection>

        {/* CHAPTER 04 — RESOLVE
            intro: chapter title · main: signal measured · outro: CTA */}
        <FrameSection
          segment="d"
          pinDistance="+=620%"
          scaleStart={1.12}
          scaleEnd={1}
          flashColor="rgba(126,232,255,0.5)"
          intro={<ChapterIntro number="04" word="RESOLVE" accent="text-cyan" />}
          introEnd={0.14}
          outroEffect="darken"
          outroDarken={0.86}
          outroStart={0.6}
          outro={
            <>
              <ChapterMeta chapter="end · credits" label="07 / 07" id="hlx-009" />
              <div className="absolute inset-0 flex items-center justify-center px-6">
                <div className="text-center max-w-3xl">
                  <div className="text-mono text-[11px] tracking-[0.4em] uppercase text-bone/55 mb-10">
                    · helix · 2026 · velico studio
                  </div>
                  <h2 className="text-display text-[10vw] md:text-[5.5vw] leading-[0.95] font-light tracking-tighter">
                    Want a sequence
                    <br />
                    <span className="italic text-amber">like this?</span>
                  </h2>
                  <div className="mt-12 flex flex-col md:flex-row items-center justify-center gap-4 pointer-events-auto">
                    <a
                      href="https://velicostudio.com"
                      target="_blank"
                      rel="noreferrer"
                      className="group inline-flex items-center gap-3 border border-bone/40 hover:border-amber hover:bg-amber/10 px-8 py-4 text-mono text-xs tracking-[0.3em] uppercase transition-all"
                    >
                      <span>commission a study</span>
                      <span className="group-hover:translate-x-1 transition-transform">→</span>
                    </a>
                    <a
                      href="mailto:hello@velicostudio.com"
                      className="text-mono text-xs tracking-[0.3em] uppercase text-bone/65 hover:text-bone px-4 py-4"
                    >
                      hello@velicostudio.com
                    </a>
                  </div>
                  <div className="mt-20 text-mono text-[10px] tracking-[0.3em] uppercase text-bone/35">
                    direction · velico studio · motion · helix · 326 frames
                  </div>
                </div>
              </div>
            </>
          }
        >
          <TransitionEdges topHeight={180} bottomHeight={0} />
          <Scrim direction="bl" />
          <Scrim direction="bottom" opacity={0.7} />
          <Letterbox />
          <ChapterMeta chapter="04 · resolve" label="seq · D" id="hlx-008" />
          <div className="absolute inset-0 flex flex-col justify-end p-6 md:p-12 pb-24 z-10">
            <div className="max-w-5xl">
              <div className="text-mono text-[11px] tracking-[0.4em] uppercase text-cyan mb-6">
                · sequence 04 / resolve
              </div>
              <h2 className="text-display text-[12vw] md:text-[7vw] leading-[0.9] font-light tracking-tighter drop-shadow-[0_4px_24px_rgba(0,0,0,0.7)]">
                The signal,
                <br />
                <span className="italic font-normal text-cyan">measured.</span>
              </h2>
              <p className="text-bone/85 text-sm md:text-base mt-8 max-w-md font-light leading-relaxed">
                A brand, examined, becomes a study. A study, repeated, becomes a category.
              </p>
            </div>
          </div>
        </FrameSection>
      </main>
      <CaptionTicker items={TICKER_ITEMS} />
    </FramesProvider>
  )
}
