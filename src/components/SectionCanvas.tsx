import { useEffect, useRef } from 'react'
import { useFrames } from '../lib/frames-context'
import { FRAME_W, FRAME_H, type SegmentId } from '../lib/segments'

export type SectionCanvasState = {
  segment: SegmentId
  progress: number
  scale: number
  hueShift: number
  darken: number
  glitchAmount: number
  multiplyOpacity: number
  secondarySegment?: SegmentId
  secondaryProgress?: number
  blend?: number
  wipeRing?: number
  flashColor?: string
  flashAmount?: number
}

type Props = { state: SectionCanvasState }
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

export default function SectionCanvas({ state }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)
  const stateRef = useRef(state)
  stateRef.current = state
  const frames = useFrames()
  const ratio = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d', { alpha: false })
    if (!ctx) return

    let raf = 0
    let w = 0, h = 0
    const sm = {
      progress: state.progress,
      scale: state.scale,
      hue: state.hueShift,
      darken: state.darken,
      glitch: state.glitchAmount,
      multiply: state.multiplyOpacity,
      blend: state.blend ?? 0,
      sProgress: state.secondaryProgress ?? 0,
      wipeRing: state.wipeRing ?? 0,
      flashAmount: state.flashAmount ?? 0,
      lastSegment: state.segment as string,
      lastSecondary: state.secondarySegment as string | undefined,
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      w = Math.max(1, Math.floor(rect.width))
      h = Math.max(1, Math.floor(rect.height))
      canvas.width = Math.floor(w * ratio)
      canvas.height = Math.floor(h * ratio)
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    window.addEventListener('resize', resize)

    const drawFrame = (seg: SegmentId, progress: number, scale: number, hue: number, alpha: number) => {
      const segArr = frames[seg]
      if (!segArr || segArr.length === 0) return
      const idx = Math.max(0, Math.min(segArr.length - 1, Math.round(progress * (segArr.length - 1))))
      const img = segArr[idx]
      if (!img) return
      const cover = Math.max(w / FRAME_W, h / FRAME_H)
      const s = cover * scale
      const dw = FRAME_W * s, dh = FRAME_H * s
      const dx = (w - dw) / 2, dy = (h - dh) / 2
      ctx.save()
      ctx.globalAlpha = alpha
      ctx.filter = Math.abs(hue) > 0.5 ? `hue-rotate(${hue}deg) saturate(1.15)` : 'none'
      ctx.drawImage(img, dx, dy, dw, dh)
      ctx.filter = 'none'
      ctx.restore()
      return img
    }

    const draw = () => {
      const s = stateRef.current
      if (s.segment !== sm.lastSegment) {
        sm.progress = s.progress
        sm.lastSegment = s.segment
      } else {
        sm.progress = lerp(sm.progress, s.progress, 0.28)
      }
      const secKey = s.secondarySegment ?? null
      if (secKey !== (sm.lastSecondary ?? null)) {
        sm.sProgress = s.secondaryProgress ?? 0
        sm.lastSecondary = secKey ?? undefined
      } else if (s.secondarySegment) {
        sm.sProgress = lerp(sm.sProgress, s.secondaryProgress ?? 0, 0.28)
      }
      sm.scale = lerp(sm.scale, s.scale, 0.22)
      sm.hue = lerp(sm.hue, s.hueShift, 0.22)
      sm.darken = lerp(sm.darken, s.darken, 0.22)
      sm.glitch = lerp(sm.glitch, s.glitchAmount, 0.3)
      sm.multiply = lerp(sm.multiply, s.multiplyOpacity, 0.3)
      sm.blend = lerp(sm.blend, s.blend ?? 0, 0.25)
      sm.wipeRing = lerp(sm.wipeRing, s.wipeRing ?? 0, 0.25)
      sm.flashAmount = lerp(sm.flashAmount, s.flashAmount ?? 0, 0.35)

      ctx.fillStyle = '#0a0a0f'
      ctx.fillRect(0, 0, w, h)

      const primaryAlpha = 1 - sm.blend
      const primaryImg = drawFrame(s.segment, sm.progress, sm.scale, sm.hue, primaryAlpha)
      let secondaryImg: HTMLImageElement | undefined
      if (s.secondarySegment && sm.blend > 0.001) {
        secondaryImg = drawFrame(s.secondarySegment, sm.sProgress, sm.scale, 0, sm.blend) as HTMLImageElement | undefined
      }
      const activeImg = sm.blend > 0.5 ? secondaryImg : primaryImg
      if (!activeImg) {
        raf = requestAnimationFrame(draw)
        return
      }

      const cover = Math.max(w / FRAME_W, h / FRAME_H)
      const activeScale = cover * sm.scale
      const dw = FRAME_W * activeScale, dh = FRAME_H * activeScale
      const dx = (w - dw) / 2, dy = (h - dh) / 2

      // Glitch
      if (sm.glitch > 0.01) {
        const g = sm.glitch, ox = 14 * g
        ctx.globalCompositeOperation = 'screen'
        ctx.globalAlpha = 0.55 * g
        ctx.save()
        ctx.filter = 'hue-rotate(-30deg) saturate(2)'
        ctx.drawImage(activeImg, dx - ox, dy, dw, dh)
        ctx.filter = 'hue-rotate(170deg) saturate(2)'
        ctx.drawImage(activeImg, dx + ox, dy, dw, dh)
        ctx.restore()
        ctx.globalAlpha = 1
        ctx.globalCompositeOperation = 'source-over'
        for (let i = 0; i < 6; i++) {
          if (Math.random() > 0.7) {
            const sliceY = (i / 6) * h + Math.random() * (h / 6)
            const sliceH = (h / 6) * 0.4
            const off = (Math.random() - 0.5) * 80 * g
            ctx.drawImage(canvas, 0, sliceY * ratio, w * ratio, sliceH * ratio, off, sliceY, w, sliceH)
          }
        }
      }

      // Multiply grid
      if (sm.multiply > 0.01) {
        const mo = sm.multiply
        ctx.fillStyle = `rgba(10,10,15,${0.35 * mo})`
        ctx.fillRect(0, 0, w, h)
        const cellW = w / 2, cellH = h / 2
        const tints = [{ hue: 0 }, { hue: 90 }, { hue: 200 }, { hue: 290 }]
        const cellCover = Math.max(cellW / FRAME_W, cellH / FRAME_H) * 1.1
        const cdw = FRAME_W * cellCover, cdh = FRAME_H * cellCover
        for (let i = 0; i < 4; i++) {
          const cx = (i % 2) * cellW
          const cy = Math.floor(i / 2) * cellH
          ctx.save()
          ctx.beginPath()
          ctx.rect(cx + 4, cy + 4, cellW - 8, cellH - 8)
          ctx.clip()
          ctx.globalAlpha = 0.85 * mo
          ctx.filter = `hue-rotate(${tints[i].hue}deg) saturate(1.4) brightness(0.95)`
          ctx.drawImage(activeImg, cx + (cellW - cdw) / 2, cy + (cellH - cdh) / 2, cdw, cdh)
          ctx.restore()
        }
      }

      // Wipe ring
      if (sm.wipeRing > 0.01 && sm.wipeRing < 0.99) {
        const wp = sm.wipeRing
        const r = Math.hypot(w, h) * wp * 0.5
        ctx.save()
        ctx.strokeStyle = `rgba(232,224,212,${0.18 * (1 - Math.abs(wp - 0.5) * 2)})`
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.arc(w / 2, h / 2, r, 0, Math.PI * 2)
        ctx.stroke()
        ctx.restore()
      }

      // Color flash overlay (for chapter punches)
      if (sm.flashAmount > 0.01 && s.flashColor) {
        ctx.fillStyle = s.flashColor
        ctx.globalAlpha = sm.flashAmount
        ctx.globalCompositeOperation = 'screen'
        ctx.fillRect(0, 0, w, h)
        ctx.globalAlpha = 1
        ctx.globalCompositeOperation = 'source-over'
      }

      if (sm.darken > 0.001) {
        ctx.fillStyle = `rgba(10,10,15,${sm.darken})`
        ctx.fillRect(0, 0, w, h)
      }

      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      window.removeEventListener('resize', resize)
    }
  }, [frames, ratio])

  return <canvas ref={ref} className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden />
}
