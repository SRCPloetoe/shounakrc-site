/** Red bar fixed to the top of the window. Layout decides when to show it. */
export default function AnnouncementBar({ children }) {
  return (
    <div
      role="status"
      className="fixed inset-x-0 top-0 z-50 flex h-9 items-center justify-center bg-accent px-3 text-center font-mono text-[11px] leading-tight text-white sm:text-sm"
    >
      {children}
    </div>
  )
}
