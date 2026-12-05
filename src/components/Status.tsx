import type { Status } from '../data/subjects'

/**
 * A city window as a status mark: lit = completed, flickering = in progress, dark = planned.
 * Always shown next to its text label, so colour is never the only cue.
 */
export function WindowMark({ status, className = '' }: { status: Status; className?: string }) {
  if (status === 'completed') {
    return (
      <svg aria-hidden="true" viewBox="0 0 10 12" className={`h-3 w-2.5 shrink-0 ${className}`}>
        <rect x="0.5" y="0.5" width="9" height="11" rx="1.5" fill="#f5b544" />
        <path d="M5 0.5v11M0.5 6h9" stroke="#13233f" strokeWidth="0.9" opacity="0.55" />
      </svg>
    )
  }
  if (status === 'inProgress') {
    return (
      <svg aria-hidden="true" viewBox="0 0 10 12" className={`h-3 w-2.5 shrink-0 ${className}`}>
        <rect x="0.5" y="0.5" width="9" height="11" rx="1.5" fill="none" stroke="#f5b544" strokeWidth="1" />
        <rect x="1.3" y="6" width="7.4" height="4.7" rx="0.8" fill="#f5b544" className="window-flicker" />
      </svg>
    )
  }
  return (
    <svg aria-hidden="true" viewBox="0 0 10 12" className={`h-3 w-2.5 shrink-0 ${className}`}>
      <rect x="0.5" y="0.5" width="9" height="11" rx="1.5" fill="none" stroke="#b8c4d6" strokeWidth="1" />
    </svg>
  )
}

export function StatusBadge({ status, label }: { status: Status; label: string }) {
  const tone =
    status === 'planned' ? 'border-muted/30 text-muted' : 'border-amber/35 bg-amber/[0.07] text-amber'
  return (
    <span
      className={`inline-flex w-fit shrink-0 items-center gap-2 rounded-full border px-2.5 py-0.5 text-[0.8rem] leading-6 font-medium ${tone}`}
    >
      <WindowMark status={status} />
      {label}
    </span>
  )
}
