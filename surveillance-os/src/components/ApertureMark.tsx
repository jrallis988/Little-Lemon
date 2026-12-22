export function ApertureMark({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <circle cx="16" cy="16" r="12.2" stroke="#38BDF8" strokeWidth="1.35" />
      <circle cx="16" cy="16" r="4.4" stroke="#E6EDF3" strokeWidth="1.35" />
      <path
        d="M16 3.8v4.1M16 24.1v4.1M3.8 16h4.1M24.1 16h4.1M7.4 7.4l2.9 2.9M21.7 21.7l2.9 2.9M24.6 7.4l-2.9 2.9M10.3 21.7l-2.9 2.9"
        stroke="#3B82A6"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
    </svg>
  )
}
