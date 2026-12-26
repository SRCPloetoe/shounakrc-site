import { between, drawSheet } from './pixels'

// The cat that sometimes peeks in from the right edge of the home page. The
// neck runs off the right side of each frame, so it looks attached to a body
// just out of view.
//
// The views are points on one turn of the head: at the viewer, then around
// through LEFT until it faces away, into the screen.
const LEFT = [
  '...#......#...........',
  '...##....###..........',
  '...#d#...#dd#.........',
  '..#dd####ddd##........',
  '..##############......',
  '..##############......',
  '..#oyy##########......',
  '..#oyy###########.....',
  't#################....',
  '####################..',
  '.ddd##################',
  '..####################',
  '...###################',
  '....##################',
  '........##############',
  '..........############',
]
const USER_TO_LEFT_2 = [
  '..#.........#.........',
  '..##.......##.........',
  '..#d#.....#dd#........',
  '.##dd#####ddd##.......',
  '.##############.......',
  '.###############......',
  '.oy###oyy#######......',
  '.oy###oyy########.....',
  '##################....',
  'tt##################..',
  '#dd#d#################',
  '.###d#################',
  '..####################',
  '....##################',
  '........##############',
  '..........############',
]
const USER_TO_LEFT_1 = [
  '..#..........#........',
  '..##........##........',
  '..#d#......#d#........',
  '.##dd######dd##.......',
  '################......',
  '################......',
  '#oyy#####oyy####......',
  '#oyy#####oyy#####.....',
  '##################....',
  '####tt##############..',
  '##d#dd#d##############',
  '.##d##d###############',
  '..####################',
  '....##################',
  '........##############',
  '..........############',
]
const USER = [
  '.#............#.......',
  '.##..........##.......',
  '.#d#........#d#.......',
  '.#dd########dd#.......',
  '################......',
  '################......',
  '##yoy######yoy##......',
  '##yoy######yoy###.....',
  '##################....',
  '#######tt###########..',
  '#####d#dd#d###########',
  '.#####d##d############',
  '..####################',
  '....##################',
  '........##############',
  '..........############',
]
const BLINK = USER.map((row, y) => {
  if (y === 6) return row.replaceAll('yoy', '###')
  if (y === 7) return row.replaceAll('yoy', 'ddd')
  return row
})
const LEFT_TO_AWAY_1 = [
  '..#.......#...........',
  '..##.....##...........',
  '..###...####..........',
  '..############........',
  '..######d##dd##d......',
  '..######d##dd##d......',
  '..#########dd###......',
  '.##########dd####.....',
  '###########dd#####....',
  '.###########dd######..',
  '.############dd#######',
  '..############ddd#####',
  '..##############dddd##',
  '....###############ddd',
  '........##############',
  '..........############',
]
const LEFT_TO_AWAY_2 = [
  '.#...........#........',
  '.##.........##........',
  '.###.......###........',
  '.#####d##d####........',
  '######d##dd##d##......',
  '######d##dd##d##......',
  '#########dd#####......',
  '#########dd######.....',
  '#########dd#######....',
  '##########dd########..',
  '.##########dd#########',
  '.###########ddd#######',
  '..#############dddd###',
  '....##############dddd',
  '........##############',
  '..........############',
]
const AWAY = [
  '.#............#.......',
  '.##..........##.......',
  '.###........###.......',
  '.###d##dd##d###.......',
  '####d##dd##d####......',
  '####d##dd##d####......',
  '#######dd#######......',
  '#######dd########.....',
  '#######dd#########....',
  '########dd##########..',
  '#########dd###########',
  '.#########ddd#########',
  '..##########ddddd#####',
  '....############dddddd',
  '........##############',
  '..........############',
]

const hold = (view, count) => Array(count).fill(view)
const userToLeft = [USER_TO_LEFT_1, USER_TO_LEFT_2]
const leftToUser = [USER_TO_LEFT_2, USER_TO_LEFT_1]
const leftToAway = [LEFT_TO_AWAY_1, LEFT_TO_AWAY_2]
const awayToLeft = [LEFT_TO_AWAY_2, LEFT_TO_AWAY_1]

// The whole visit, one entry per tick. It slides in and out during the first
// and last holds.
const TICK = 0.1 // seconds
const SEQUENCE = [
  ...hold(LEFT, 14),
  ...leftToUser,
  ...hold(USER, 10),
  BLINK,
  ...hold(USER, 6),
  ...userToLeft,
  ...hold(LEFT, 3),
  ...leftToAway,
  ...hold(AWAY, 12),
  ...awayToLeft,
  ...hold(LEFT, 6),
  ...leftToUser,
  ...hold(USER, 8),
  BLINK,
  USER,
  BLINK,
  ...hold(USER, 4),
  ...userToLeft,
  ...hold(LEFT, 2),
  ...leftToAway,
  ...hold(AWAY, 9),
  ...awayToLeft,
  ...hold(LEFT, 12),
]

const SCALE = 5

/**
 * Has the cat peek in once, looking around before it leaves. Returns a function
 * that removes it early. All movement is CSS (.cat in index.css), so under
 * reduced motion it ends at once and no cat appears.
 */
export function peekCat() {
  const cat = document.createElement('div')
  cat.className = 'cat'
  cat.setAttribute('aria-hidden', 'true')
  cat.style.width = `${LEFT[0].length * SCALE}px`
  cat.style.height = `${LEFT.length * SCALE}px`
  // Near the top, but always clear of the navbar.
  cat.style.top = `max(7rem, ${between(12, 26)}%)`
  cat.style.setProperty('--cat-steps', SEQUENCE.length)
  cat.style.setProperty('--cat-duration', `${SEQUENCE.length * TICK}s`)
  cat.append(drawSheet(SEQUENCE))
  cat.addEventListener('animationend', (event) => {
    if (event.target === cat) cat.remove()
  })
  document.body.append(cat)
  return () => cat.remove()
}
