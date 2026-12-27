/** Compact/wide switch for blog posts. Built like ThemeToggle. */
export default function ViewToggle({ wide, onToggle, className = '' }) {
  const label = (active) => `transition-colors duration-200 ${active ? 'text-ink' : 'text-faint'}`

  return (
    <button
      type="button"
      role="switch"
      aria-checked={wide}
      aria-label="Wide view"
      onClick={onToggle}
      className={`group flex items-center gap-2 font-display text-xs font-semibold ${className}`}
    >
      <span className={label(!wide)}>Compact</span>
      <span className="relative inline-flex h-5 w-9 shrink-0 items-center rounded-sm border border-edge-strong bg-raised transition-colors duration-200 group-hover:border-accent/60">
        <span
          className={`absolute h-3.5 w-3.5 rounded-xs bg-accent transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            wide ? 'translate-x-[1.125rem]' : 'translate-x-[0.125rem]'
          }`}
        />
      </span>
      <span className={label(wide)}>Wide</span>
    </button>
  )
}
