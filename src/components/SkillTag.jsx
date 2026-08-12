import Icon from './Icon'
import { skillIconName } from './iconPaths'

export default function SkillTag({ label }) {
  return (
    <li className="inline-flex items-center gap-1.5 rounded-sm border border-edge bg-raised px-2 py-1 font-mono text-[11px] text-muted">
      <Icon name={skillIconName(label)} className="h-3.5 w-3.5" />
      {label}
    </li>
  )
}
