export function HenMark({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="egg-gradient" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffe08a" />
          <stop offset="1" stopColor="#f5b83d" />
        </linearGradient>
      </defs>
      <path
        d="M16 3C10.5 3 6 11.5 6 18a10 10 0 0020 0C26 11.5 21.5 3 16 3z"
        fill="url(#egg-gradient)"
      />
      <ellipse
        cx="12.5"
        cy="12"
        rx="2.2"
        ry="3.4"
        fill="#fff"
        opacity="0.55"
        transform="rotate(20 12.5 12)"
      />
    </svg>
  )
}
