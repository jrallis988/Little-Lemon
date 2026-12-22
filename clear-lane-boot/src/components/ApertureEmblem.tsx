export function ApertureEmblem({ className = 'h-16 w-16' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <circle cx="32" cy="32" r="27" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="32" cy="32" r="9.5" stroke="currentColor" strokeWidth="1.4" />
      <path
        d="M32 5.2 39.4 22.8M55.6 18.6 41.8 29.2M55.6 45.4 39.6 36.6M32 58.8 24.6 41.2M8.4 45.4 22.2 34.8M8.4 18.6 24.4 27.4"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  )
}
