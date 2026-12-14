export function Backdrop({ subtle = false }: { subtle?: boolean }) {
  return (
    <div
      aria-hidden
      className={`pointer-events-none fixed inset-0 -z-10 overflow-hidden ${subtle ? 'opacity-40' : ''}`}
    >
      <div className="absolute -left-24 -top-24 h-96 w-96 rounded-full bg-[#9fd4b4] opacity-60 blur-3xl" />
      <div className="absolute -right-20 top-1/3 h-80 w-80 rounded-full bg-[#f8d98a] opacity-55 blur-3xl" />
      <div className="absolute -bottom-32 left-1/4 h-96 w-96 rounded-full bg-[#a9c8e6] opacity-50 blur-3xl" />
    </div>
  )
}
