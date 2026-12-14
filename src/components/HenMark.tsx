export function HenMark({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="16" fill="#2E7D5B" />
      <path d="M17 36C9 35 6 25 10 17C13 24 19 28 25 30Z" fill="#fff" />
      <path
        d="M14 37C14 28 22 23 31 23C40 23 47 29 47 38C47 46 40 51 31 51C21 51 14 46 14 37Z"
        fill="#fff"
      />
      <ellipse cx="41" cy="29" rx="6" ry="9" transform="rotate(-15 41 29)" fill="#fff" />
      <circle cx="45" cy="20" r="7" fill="#fff" />
      <path d="M20 37C22 31 30 30 36 34C34 42 26 44 20 37Z" fill="#CFE6DA" />
      <circle cx="42" cy="13.6" r="2.4" fill="#D9453D" />
      <circle cx="45.5" cy="12.4" r="2.7" fill="#D9453D" />
      <circle cx="49" cy="13.8" r="2.3" fill="#D9453D" />
      <path d="M51.5 18.5L58 21.5L51.5 24.5Z" fill="#F5B83D" />
      <ellipse cx="50" cy="27.5" rx="1.8" ry="2.7" fill="#D9453D" />
      <circle cx="48" cy="19.5" r="1.3" fill="#1E2B28" />
      <path
        d="M27 51V57M35 51V57M24 57H29M32 57H37"
        stroke="#F5B83D"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  )
}
