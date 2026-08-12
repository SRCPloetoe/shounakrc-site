import Icon from './Icon'
import useTheme from '../hooks/useTheme'
import { toggleTheme } from '../lib/theme'

/**
 * Light/dark switch. The knob carries the icon for the theme currently in
 * effect and slides to the matching end of the track. Uses role="switch" so
 * assistive tech announces the on/off state.
 */
export default function ThemeToggle({ className = '' }) {
  const theme = useTheme()
  const isLight = theme === 'light'

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isLight}
      aria-label="Light mode"
      onClick={toggleTheme}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-sm border border-edge bg-raised transition-colors duration-200 hover:border-accent/60 ${className}`}
    >
      <span
        className={`absolute flex h-[18px] w-[18px] items-center justify-center rounded-xs bg-accent text-ground transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isLight ? 'translate-x-[1.4rem]' : 'translate-x-[0.2rem]'
        }`}
      >
        <Icon name={isLight ? 'sun' : 'moon'} className="h-3 w-3" />
      </span>
    </button>
  )
}
