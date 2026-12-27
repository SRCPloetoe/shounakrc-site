import ConfettiSpot from './ConfettiSpot'
import Icon from './Icon'
import { popPixels, popWords } from '../lib/confetti'

/** The page-with-a-plus icon on "coming soon" items. It throws pixels. */
export function ComingSoonIcon({ className }) {
  return (
    <ConfettiSpot pop={popPixels} className="-m-2 inline-block p-2">
      <Icon name="filePlus" className={className} />
    </ConfettiSpot>
  )
}

/** "More … coming soon." The last two words throw copies of themselves. */
export function ComingSoonText({ what }) {
  return (
    <>
      More {what}{' '}
      <ConfettiSpot pop={popWords} className="-my-2 inline-block py-2">
        coming soon
      </ConfettiSpot>
      .
    </>
  )
}
