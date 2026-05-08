type Props = { progress: number }

export default function Loader({ progress }: Props) {
  const pct = Math.round(progress * 100)
  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-ink text-bone">
      <div className="text-mono text-xs tracking-[0.3em] uppercase opacity-60 mb-6">
        Helix · loading sequence
      </div>
      <div className="text-display text-7xl md:text-9xl font-light tabular-nums">
        {String(pct).padStart(3, '0')}
      </div>
      <div className="mt-8 h-px w-72 bg-bone/20 overflow-hidden">
        <div className="h-full bg-amber transition-[width] duration-150" style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}
