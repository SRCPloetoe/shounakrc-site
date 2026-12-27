// What the Stats page shows. The numbers themselves come from
// public/stats.json; `key` is the matching field in that file and `windows` are
// the selectable ranges, in days. `scale` lists the chart color's setpoints in
// ascending hours: level 0 is red, level 1 is green, and hours in between are
// blended. Values past either end keep that end's color. `averageSpans` maps a
// range to the trailing averages the viewer can pick from there; ranges not
// listed always use the default. `note` is shown in a box under the title.
export const statSections = [
  {
    key: 'sleep',
    title: 'Daily sleep duration',
    note: 'This is static past data. It will update live once I’ve fully integrated the site with my Notion database.',
    windows: [5, 14, 30, 90, 360],
    scale: [
      { hours: 4.5, level: 0 },
      { hours: 7.5, level: 1 },
      { hours: 10.5, level: 0 },
    ],
    defaultWindow: 30,
    averageSpans: { 90: [5, 14], 360: [5, 14] },
  },
  {
    key: 'exercise',
    title: 'Daily exercise duration',
    windows: [5, 14],
    scale: [
      { hours: 0, level: 0 },
      { hours: 1.5, level: 1 },
    ],
    defaultWindow: 14,
  },
  {
    key: 'work',
    title: 'Daily work duration',
    blurb: 'This includes coursework, extracurriculars, chores, etc.',
    windows: [5, 14],
    scale: [
      { hours: 2, level: 0 },
      { hours: 8, level: 1 },
      { hours: 14, level: 0 },
    ],
    defaultWindow: 14,
  },
]
