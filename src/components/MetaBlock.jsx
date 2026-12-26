/** Small labelled group of details, used in the project popup and research cards. */
export default function MetaBlock({ label, children }) {
  if (!children) return null
  return (
    <div>
      <h3 className="font-mono text-[11px] tracking-wider text-faint uppercase">{label}</h3>
      <div className="mt-2 text-sm leading-relaxed text-muted">{children}</div>
    </div>
  )
}
