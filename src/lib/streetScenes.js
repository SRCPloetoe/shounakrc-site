// The streets a home page visit can load, built from streetModels.js. The car
// with the sensor drives down the middle of its lane, which is always x = 0, with
// oncoming traffic on the left. Each function returns that car's speed. To add a street, write a function like the ones
// below and add it to SCENES.

import * as model from './streetModels'

const { between, pick } = model

export const LENGTH = 144 // meters before a street repeats
export const EYE = 1.9 // sensor height
const LANE = 3.6
const CHUNK = 12 // the road is built in stretches this long
const ONCOMING = Math.PI // a pen's `turn` for traffic coming the other way

const open = () => false

// Plants at a random size, for lists that would pass "side" as the size.
const tree = (pen) => model.tree(pen)
const bush = (pen) => model.bush(pen)

const chunks = (visit) => {
  for (let z = CHUNK / 2; z < LENGTH; z += CHUNK) visit(z)
}

/**
 * The road from x = `left` to `right`. `lines` are lane markings, `inside(z)` says
 * where an intersection interrupts them, and `speed` is the sensor car's own.
 */
function road(cloud, { left, right, lines, inside = open, speed, curbs = true, reach = 0 }) {
  chunks((center) => {
    const pen = cloud.at(0, center)
    for (let d = -CHUNK / 2; d < CHUNK / 2; d += 0.12) {
      const z = center + d
      if (inside(z)) continue
      for (const [x, type] of lines) {
        if (type === 'dash' && (d + CHUNK / 2) % 12 > 3.2) continue
        for (const offset of type === 'double' ? [-0.2, -0.1, 0.1, 0.2] : [-0.06, 0.06]) {
          pen.dot(x + offset, 0, d + between(-0.03, 0.03), 1)
        }
      }
      if (curbs) {
        for (const x of [left, right]) {
          pen.dot(x, 0.02, d, 0.7)
          pen.dot(x, 0.16, d, 0.95)
        }
      }
    }
    // Loose returns from the asphalt, which show how fast it's going by.
    const count = (right - left) * CHUNK * 1.1
    for (let i = 0; i < count; i += 1) {
      pen.dot(between(left, right), 0, between(-CHUNK / 2, CHUNK / 2), between(0.2, 0.5))
    }
  })

  // The rings a spinning sensor leaves on flat ground. They travel with the car.
  const rings = cloud.at(0, 0, { speed })
  for (let down = 31; down > 1.3; down *= 0.925) {
    const distance = EYE / Math.tan((down * Math.PI) / 180)
    for (let angle = -80; angle <= 80; angle += Math.max(0.3, 2.6 / distance)) {
      const x = distance * Math.sin((angle * Math.PI) / 180)
      if (x < left - reach || x > right + reach) continue
      const raised = curbs && (x < left || x > right)
      rings.dot(x, raised ? 0.15 : 0, distance * Math.cos((angle * Math.PI) / 180), 0.45)
    }
  }
}

/** A crosswalk across the road, as bars along the direction of travel. */
function crosswalk(cloud, z, left, right) {
  const pen = cloud.at(0, z)
  for (let x = left + 0.5; x < right - 0.4; x += 1.2) {
    pen.panel([x, 0, -1.4], [0.55, 0, 0], [0, 0, 2.8], 0.9, 0.12, 0.16)
  }
}

/** Traffic in one lane. All of it moves at one speed, so nothing collides. */
function traffic(cloud, x, speed, { spacing = [22, 40], turn = 0, start = between(4, 20), big = 0 } = {}) {
  for (let z = start; z < LENGTH - 14; z += between(...spacing)) {
    const pen = cloud.at(x + between(-0.2, 0.2), z, { speed, turn })
    if (Math.random() < big) {
      pick([model.bus, model.truck])(pen)
      z += 9
    } else model.car(pen)
  }
}

function parked(cloud, x, { turn = 0, skip = open, chance = 0.7 } = {}) {
  for (let z = 4; z < LENGTH - 3; z += 6.9) {
    if (skip(z) || Math.random() > chance) continue
    model.car(cloud.at(x + between(-0.08, 0.08), z + between(-0.3, 0.3), { turn }))
  }
}

/** Things along the sidewalk. `kinds` are functions of (pen, side). */
function alongside(cloud, x, side, kinds, { skip = open, spacing = [5, 10] } = {}) {
  for (let z = between(1, 5); z < LENGTH - 2; z += between(...spacing)) {
    if (!skip(z)) pick(kinds)(cloud.at(x, z, { y: 0.15 }), side)
  }
}

function walkers(cloud, x, count, skip = open) {
  for (let i = 0; i < count; i += 1) {
    const z = between(0, LENGTH)
    const direction = pick([-1, 1])
    // Kept out of the crossing street only at the start, since they walk on.
    if (!skip(z)) model.person(cloud.at(x + between(-0.7, 0.7), z, { speed: direction * between(0.7, 1.3), y: 0.15 }))
  }
}

/* Streets ------------------------------------------------------------------ */

/** Four lanes and two rows of parking between city blocks. */
function downtown(cloud) {
  const speed = 3
  const [left, right] = [-12.6, 7.8]
  const from = 66
  const to = 82
  const crossing = (z) => z > from - 3.5 && z < to + 3.5
  const inside = (z) => z > from - 4.6 && z < to + 4.6

  road(cloud, {
    left,
    right,
    speed,
    inside,
    reach: 3.5,
    lines: [[-LANE * 2.5, 'solid'], [-LANE * 1.5, 'dash'], [-LANE / 2, 'double'], [LANE / 2, 'dash'], [LANE * 1.5, 'solid']],
  })
  crosswalk(cloud, from - 2.4, left, right)
  crosswalk(cloud, to + 2.4, left, right)
  const stop = cloud.at(0, from - 5)
  stop.panel([-1.6, 0, -0.2], [right - 0.6, 0, 0], [0, 0, 0.4], 1, 0.08, 0.1)

  traffic(cloud, LANE, speed + 0.7, { big: 0.25, start: 11 })
  traffic(cloud, -LANE, -speed, { turn: ONCOMING, big: 0.12 })
  traffic(cloud, -LANE * 2, -speed * 0.8, { turn: ONCOMING, big: 0.3 })
  parked(cloud, right - 1.15, { skip: inside })
  parked(cloud, left + 1.15, { skip: inside, turn: ONCOMING })
  // Cars waiting on the street that crosses.
  for (const x of [13, 19]) model.car(cloud.at(x, 77.5, { turn: -Math.PI / 2 }))
  for (const x of [-18, -24]) model.car(cloud.at(x, 70.5, { turn: Math.PI / 2 }))
  model.trafficLight(cloud.at(right + 0.8, to + 1), 1, 9)
  model.trafficLight(cloud.at(left - 0.8, from - 1), -1, 9)
  const crossers = cloud.at(0, from - 2.4)
  for (const x of [-7.4, -5.9, 5.8]) model.person(crossers, x, between(-0.8, 0.8))

  for (const side of [-1, 1]) {
    const curb = side > 0 ? right : left
    // Blocks on both sides of the intersection, with an alley here and there.
    for (const [start, end] of [[0, from - 1], [to + 1, LENGTH]]) {
      for (let z = start; z < end - 7; ) {
        const length = Math.min(between(11, 19), end - z)
        const height = pick([between(8, 14), between(14, 26)])
        model.building(cloud.at(curb + side * 4.2, z + length / 2), side, length, height)
        z += length + (Math.random() < 0.3 ? 3 : 0.3)
      }
    }
    const { streetLight, hydrant, trashCan, bench, sign } = model
    alongside(cloud, curb + side * 0.8, side, [streetLight, tree, tree, hydrant, trashCan, (pen) => sign(pen, 'round')], {
      skip: crossing,
    })
    alongside(cloud, curb + side * 3.4, side, [bench, trashCan], { skip: crossing, spacing: [16, 30] })
    walkers(cloud, curb + side * 2.2, 9, crossing)
  }
  model.busStop(cloud.at(right + 2, between(28, 48), { y: 0.15 }), 1)

  // Roadwork in the parking lane past the intersection.
  for (let i = 0; i < 6; i += 1) model.cone(cloud.at(right - 2.4, to + 9 + i * 2))
  model.barricade(cloud.at(right - 1.2, to + 7.5))
  return speed
}

/** Houses along a road with a turn lane in the middle. */
function neighborhood(cloud) {
  const speed = 2.8
  const [left, right] = [-LANE * 2.5 - 1.6, LANE / 2 + 4]
  road(cloud, {
    left,
    right,
    speed,
    reach: 2.4,
    lines: [[LANE / 2, 'solid'], [LANE / 2 + 1.5, 'solid'], [-LANE / 2, 'solid'], [-LANE / 2 - 0.35, 'dash'], [-LANE * 1.5, 'solid'], [-LANE * 1.5 + 0.35, 'dash'], [-LANE * 2.5, 'solid']],
  })
  traffic(cloud, -LANE * 2, -speed, { turn: ONCOMING, spacing: [24, 46], big: 0.06 })
  model.car(cloud.at(-LANE, between(34, 60)), 'suv')
  parked(cloud, right - 1.1, { chance: 0.5 })
  for (let z = between(8, 16); z < LENGTH; z += between(38, 60)) {
    model.cyclist(cloud.at(LANE / 2 + 0.75, z, { speed: speed + 0.9 }))
  }

  for (const side of [-1, 1]) {
    const curb = side > 0 ? right : left
    const front = curb + side * 8.5
    for (let z = 9; z < LENGTH - 6; z += 18) {
      model.house(cloud.at(front, z), side)
      if (Math.random() < 0.6) model.car(cloud.at(curb + side * 5.4, z + 7.6, { turn: side * (Math.PI / 2) }))
      if (Math.random() < 0.55) model.fence(cloud.at(curb + side * 2.6, z), 11)
      else for (const d of [-4, -2.6, -1.2, 0.2]) model.bush(cloud.at(front - side * 0.9, z + d))
      model.mailbox(cloud.at(curb + side * 0.5, z + 5.6, { y: 0.15 }))
      // Taller trees in the back yards, over the roofs.
      model.tree(cloud.at(front + side * between(11, 14), z + between(-6, 6)), between(1.5, 2))
    }
    alongside(cloud, curb + side * 3.6, side, [tree, tree, bush], { spacing: [9, 16] })
    alongside(cloud, curb + side * 0.7, side, [model.trashCan, model.hydrant, (pen) => model.sign(pen, pick(['stop', 'diamond', 'square']))], {
      spacing: [16, 30],
    })
    walkers(cloud, curb + side * 1.7, 4)
  }
  // One every 28.8 m, so the wires still meet where the street repeats.
  for (let z = 14; z < LENGTH; z += LENGTH / 5) model.utilityPole(cloud.at(right + 1.2, z))
  return speed
}

/** Three lanes each way with a divider, under signs and a bridge. */
function freeway(cloud) {
  const speed = 6
  const median = -LANE * 1.5 - 1.7
  const left = median - 1.7 - LANE * 3 - 2.2
  const right = LANE * 1.5 + 3
  const oncoming = (lane) => median - 1.7 - LANE * (lane + 0.5)
  road(cloud, {
    left,
    right,
    speed,
    curbs: false,
    lines: [
      [-LANE * 1.5, 'solid'], [-LANE / 2, 'dash'], [LANE / 2, 'dash'], [LANE * 1.5, 'solid'],
      ...[0, 1, 2, 3].map((n) => [median - 1.7 - LANE * n, n === 0 || n === 3 ? 'solid' : 'dash']),
    ],
  })
  traffic(cloud, LANE, speed - 0.9, { big: 0.4, start: 14, spacing: [20, 34] })
  traffic(cloud, -LANE, speed + 1.3, { spacing: [24, 42] })
  model.car(cloud.at(0, between(26, 36), { speed }))
  for (const lane of [0, 1, 2]) {
    traffic(cloud, oncoming(lane), -speed - 1.5 + lane, { turn: ONCOMING, big: lane * 0.2, spacing: [20, 40] })
  }

  chunks((z) => {
    model.divider(cloud.at(median, z), CHUNK)
    model.guardRail(cloud.at(right + 0.5, z), 1, CHUNK)
    model.soundWall(cloud.at(right + 5.5, z), CHUNK, 4.4)
    model.soundWall(cloud.at(left - 3, z), CHUNK, 4.4)
    for (let i = 0; i < 3; i += 1) {
      model.bush(cloud.at(right + between(1.8, 4.6), z + between(-6, 6)), between(0.5, 1))
      model.bush(cloud.at(left - between(0.8, 2.4), z + between(-6, 6)))
    }
    const plant = pick([model.palm, model.tree, model.tree])
    for (const x of [right + between(8, 12), left - between(6, 9)]) {
      plant(cloud.at(x, z + between(-4, 4)), plant === model.palm ? between(9, 13) : between(1.6, 2.2))
    }
  })
  for (let z = 10; z < LENGTH; z += LENGTH / 4) {
    model.streetLight(cloud.at(median, z), -1, 9.5)
    model.streetLight(cloud.at(median, z), 1, 9.5)
  }
  model.gantry(cloud.at(0, 40), median, right + 1.2)
  model.overpass(cloud.at(0, 104), left - 14, right + 16, [left - 1.6, median, right + 1.8])
  return speed
}

/** A pass with a rock face on the right and a drop on the left. */
function mountain(cloud) {
  const speed = 3.4
  const [left, right] = [-LANE * 2.5 - 1.2, LANE / 2 + 1.6]
  road(cloud, {
    left,
    right,
    speed,
    curbs: false,
    lines: [[LANE / 2, 'solid'], [-LANE / 2, 'dash'], [-LANE * 1.5, 'double'], [-LANE * 2.5, 'solid']],
  })
  traffic(cloud, -LANE * 2, -speed, { turn: ONCOMING, spacing: [26, 48], big: 0.2 })
  traffic(cloud, -LANE, speed + 1, { spacing: [40, 70], start: 18 })
  model.cyclist(cloud.at(LANE / 2 + 0.6, between(20, 30), { speed: speed - 0.8 }))

  // Heights repeat along with the street, so the ends of the slope meet.
  const seed = between(0, 9)
  const turn = (Math.PI * 2) / LENGTH
  const rough = (x, z) =>
    Math.sin(z * turn * 5 + seed + x * 0.4) + 0.6 * Math.sin(z * turn * 13 + x * 1.1) + 0.35 * Math.sin(z * turn * 31 - x * 2)
  const cliff = (out, z) => Math.max(0, 9 * (1 - Math.exp(-out / 2.6)) + out * 0.45 + rough(out, z) * Math.min(1.1, out * 0.5))
  const drop = (out, z) => -out * 0.75 + rough(out, z) * Math.min(1, out * 0.3)

  chunks((center) => {
    const pen = cloud.at(0, center)
    for (const [edge, side, height, far] of [[right + 1.2, 1, cliff, 20], [left - 1, -1, drop, 24]]) {
      // Closer together where the ground is steep.
      const outs = []
      for (let out = 0; out < far; out += side > 0 ? 0.08 + out * 0.035 : 0.5) outs.push(out)
      for (const out of outs) {
        for (let d = -CHUNK / 2; d < CHUNK / 2; d += 0.32) {
          const [o, z] = [out + between(-0.05, 0.05), d + between(-0.1, 0.1)]
          pen.dot(edge + side * o, height(o, center + z), z, between(0.35, 0.75))
        }
      }
      for (let out = 0; out < far; out += 1) {
        for (let d = -CHUNK / 2; d < CHUNK / 2; d += 1) {
          const spot = (o, z) => [edge + side * o, height(o, center + z) - 0.25, z]
          pen.solid(spot(out, d), spot(out + 1, d), spot(out + 1, d + 1), spot(out, d + 1))
        }
      }
    }
    model.guardRail(cloud.at(left - 0.4, center), -1, CHUNK)
    // Pines above the rock face and on the way down.
    for (let i = 0; i < 2; i += 1) {
      const [up, down, z] = [between(6, 17), between(5, 20), between(-5, 5)]
      model.pine(cloud.at(right + 1.2 + up, center + z, { y: cliff(up, center + z) - 0.2 }))
      model.pine(cloud.at(left - 1 - down, center + z, { y: drop(down, center + z) - 0.2 }), between(9, 16))
    }
    // Rocks that came down onto the shoulder.
    if (Math.random() < 0.6) {
      const size = between(0.2, 0.5)
      cloud.at(right + 0.7, center + between(-5, 5)).blob(0, size * 0.6, 0, size, size * 0.7, size, 90, 0.8, 0.15)
    }
  })
  for (const z of [20, 66, 110]) model.sign(cloud.at(right + 0.7, z), 'diamond')
  for (let z = 6; z < LENGTH; z += 12) {
    const post = cloud.at(left - 0.1, z)
    post.pole(0, 0, 0, 1.1, 0.05, 1, 0.09)
  }
  return speed
}

export const SCENES = { downtown, neighborhood, freeway, mountain }
