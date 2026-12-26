import { between, drawSheet } from './pixels'

// The little dog that runs along an upcoming blog post, or Home's latest post
// button, when it's clicked.
// Drawn facing left, one character per pixel. The gap in the head is the eye.
const BODY = [
  '.....#................',
  '....###.............##',
  '...#####...........##.',
  '..##.###...........#..',
  '########..........##..',
  '###################...',
  '....###############...',
  '....###############...',
  '....###############...',
  '.....#####..#######...',
]

// One stride: reaching, landing, gathered, pushing off. `lift` raises the dog
// off the ground by that many pixels.
const STRIDE = [
  {
    lift: 1,
    legs: [
      '...####........#####..',
      '..##.##..........#.##.',
      '.##.##............#.##',
      '##..................##',
    ],
  },
  {
    lift: 0,
    legs: [
      '....####.......####...',
      '....#.##.......##.##..',
      '...##..#........#..#..',
      '...#..##.......##.##..',
    ],
  },
  {
    lift: 1,
    legs: [
      '.....####.....#####...',
      '......###....####.....',
      '........##..##........',
      '.......##..##.........',
    ],
  },
  {
    lift: 0,
    legs: [
      '....####......#####...',
      '....##.##.....##.##...',
      '.....#..#....##...#...',
      '....##.##....#....##..',
    ],
  },
]

// Each frame gets a row of headroom for the lift, and an empty column on both
// sides, so that at fractional sizes a neighboring frame can't show at its edge.
const FRAMES = STRIDE.map(({ lift, legs }) => {
  const empty = '.'.repeat(BODY[0].length)
  const rows = [...BODY, ...legs]
  return (lift ? [...rows, empty] : [empty, ...rows]).map((row) => `.${row}.`)
})

/**
 * Sends one dog along the bottom of `track` from right to left, then removes it.
 * `track` must be a positioned element; if it clips its overflow, the dog appears
 * and disappears at its edges. Each has its own colors, size, and speed. The movement is CSS (.dog in index.css), so
 * under reduced motion it ends at once and no dog appears.
 */
export function runDog(track) {
  const scale = between(2.4, 3.6)
  const speed = between(260, 460) // px per second
  const width = FRAMES[0][0].length * scale

  const dog = document.createElement('div')
  dog.className = 'dog'
  dog.setAttribute('aria-hidden', 'true')
  dog.style.width = `${width}px`
  dog.style.height = `${FRAMES[0].length * scale}px`
  dog.style.setProperty('--dog-start', `${track.offsetWidth}px`)
  dog.style.setProperty('--dog-run', `${(track.offsetWidth + width) / speed}s`)
  // Faster dogs move their legs faster, so the feet don't seem to slide.
  dog.style.setProperty('--dog-stride', `${(width * 1.9) / speed}s`)
  dog.append(drawSheet(FRAMES))
  dog.addEventListener('animationend', () => dog.remove())
  track.append(dog)
}
