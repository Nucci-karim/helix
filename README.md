<div align="center">

# Helix

### Scroll-controlled cinematic reel · React 19 + GSAP + Lenis + WebP frame sequences

A motion study built on the same technique Apple uses for product pages: pre-rendered video, exported as a numbered WebP frame sequence, mapped 1:1 to scroll position. The result is a film-quality narrative that reacts to the user's wheel with zero playback latency.

</div>

---

## What it demonstrates

| Capability | Implementation |
|---|---|
| **Scroll-controlled video** | 326 WebP frames split across 4 chapters, decoded ahead of time, blitted on every scroll tick |
| **Smooth scroll physics** | Lenis with custom cubic easing, GSAP ScrollTrigger as the source of truth for chapter pinning |
| **Chapter narrative** | 4 segments (A/B/C/D), each with bridges, chapter intros, scrims, captions, and progress rails |
| **Performance** | All frames preloaded into memory on splash, then drawn synchronously to canvas - never drops below 60fps even on mid-tier laptops |
| **Type safety** | Strict TypeScript, segment IDs are union-typed, frame paths generated through pure helpers |

## Stack

- **React 19** + **TypeScript** (strict)
- **Vite 5** for dev/build
- **GSAP 3** + ScrollTrigger - chapter pinning, bridges, reveal sequences
- **Lenis** - inertia scroll with custom easing
- **Motion** (Framer Motion successor) - chrome UI animations
- **Split-Type** - per-line and per-char typography reveals
- **Tailwind v3** for chrome / UI styling

## Architecture

```
src/
├── App.tsx                  · Orchestrator: Lenis init, GSAP timeline, segment mounting
├── components/
│   ├── HeroIntro.tsx        · Splash and brand intro animation
│   ├── Sections.tsx         · FrameSection: scroll-mapped canvas renderer
│   ├── SectionCanvas.tsx    · Canvas blit logic (frame N for scroll Y)
│   ├── ChapterIntro.tsx     · Title cards between segments
│   ├── ChapterBridge.tsx    · Transition animations between chapters
│   ├── Scrims.tsx           · Letterbox bars and text overlays
│   ├── Chrome.tsx           · TopBar, ScrollHint, ChapterMeta, CaptionTicker, ScrollRail
│   └── Loader.tsx           · Progress bar during preload
├── lib/
│   ├── segments.ts          · Chapter manifest: counts, paths, frame helpers
│   ├── preload.ts           · Frame fetch and decode pipeline
│   └── frames-context.tsx   · Context provider for decoded frames
```

## The frame technique

Pre-rendered 3D content (Veo, Nanobanana, custom render) is exported as MP4, then converted to a numbered WebP sequence via ffmpeg:

```bash
ffmpeg -i input.mp4 -vf "fps=30,scale=1240:650" -q:v 80 frame_%04d.webp
```

On mount the app fetches every frame and stores it. On every scroll event the section's local progress is mapped to a frame index and that bitmap is rendered to its canvas. No `<video>` element. No buffering. No frame skipping under load.

## Get it running

```bash
npm install
npm run dev   # http://localhost:5173
```

Frames are not committed (large binaries). To run with your own assets, drop WebP sequences into `public/frames/{a,b,c,d}/` matching the counts in `src/lib/segments.ts`, then update `framePath()` if needed.

## Why this exists

Built as a reusable pattern for premium product sites (yacht reveals, luxury timepieces, perfume launches, ED&D campaigns) where the brand needs the feel of a film but the interactivity of the web. Replaces inline video with something the user *controls*.

Used as the foundation for [velicostudio.com](https://velicostudio.com) launch campaigns.

---

**Author** Karim Nucci · [linkedin.com/in/karimnucci](https://linkedin.com/in/karimnucci)
**Studio** [Velico Studio](https://velicostudio.com)
