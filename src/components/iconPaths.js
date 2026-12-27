import {
  siArduino,
  siAutodesk,
  siBlender,
  siC,
  siCplusplus,
  siCss,
  siDassaultsystemes,
  siDiscord,
  siDocker,
  siFfmpeg,
  siGit,
  siGithub,
  siGooglescholar,
  siHtml5,
  siInstagram,
  siJavascript,
  siLinux,
  siLua,
  siNumpy,
  siNvidia,
  siOpencv,
  siOpenjdk,
  siOrcid,
  siPython,
  siPytorch,
  siRaspberrypi,
  siReact,
  siRos,
  siSpotify,
  siTensorflow,
  siUbuntu,
  siUnity,
  siUnrealengine,
  siYolo,
  siYoutube,
} from 'simple-icons'

// Brand marks come from simple-icons (24x24, single filled path). LinkedIn was
// removed from that set upstream, so its mark is inlined here.
const brand = (icon) => ({
  paths: [icon.path],
  viewBox: '0 0 24 24',
  filled: true,
  color: `#${icon.hex}`,
})

const BRAND_ICONS = {
  // GitHub's mark is near-black, which vanishes on the dark ground. The ink token
  // is near-white there and near-black in light mode, like GitHub's own two marks.
  github: { ...brand(siGithub), color: 'var(--color-ink)' },
  youtube: brand(siYoutube),
  scholar: brand(siGooglescholar),
  orcid: brand(siOrcid),
  discord: brand(siDiscord),
  spotify: brand(siSpotify),
  instagram: brand(siInstagram),
  linkedin: {
    viewBox: '0 0 16 16',
    filled: true,
    color: '#0A66C2',
    paths: [
      'M0 1.146C0 .513.526 0 1.175 0h13.65C15.474 0 16 .513 16 1.146v13.708c0 .633-.526 1.146-1.175 1.146H1.175C.526 16 0 15.487 0 14.854zm4.943 12.248V6.169H2.542v7.225zm-1.2-8.212c.837 0 1.358-.554 1.358-1.248-.015-.709-.52-1.248-1.342-1.248S2.4 3.226 2.4 3.934c0 .694.521 1.248 1.327 1.248zm4.908 8.212V9.359c0-.216.016-.432.08-.586.173-.431.568-.878 1.232-.878.869 0 1.216.662 1.216 1.634v3.865h2.401V9.25c0-2.22-1.184-3.252-2.764-3.252-1.274 0-1.845.7-2.165 1.193v.025h-.016l.016-.025V6.169h-2.4c.03.678 0 7.225 0 7.225z',
    ],
  },
}

// Skill chips. Anything not listed here falls back to the generic 'skill' mark,
// so unknown tools still render cleanly.
const SKILL_ICONS = {
  // Drawn for this site, as outlines like the UI icons below: these are
  // techniques or protocols, or have no mark in simple-icons.
  // A printer's frame and nozzle over a part in layers.
  '3dprinting': {
    paths: ['M4 20V3h16v17', 'M2 20h20', 'M9.5 3v4l2.5 3 2.5-3V3', 'M9.5 13.5h5', 'M8 16.75h8'],
  },
  // An end mill cutting a slot.
  cnc: {
    paths: [
      'M7.5 2.5h9v4h-9z',
      'M9.5 6.5v10h5v-10',
      'M9.5 11.5l5-3',
      'M9.5 15.5l5-3',
      'M2 12.5h4.5v8h11v-8H22',
    ],
  },
  // A toolpath going back and forth, with the tool at its end.
  cam: {
    paths: ['M3 4h18v6.5H3V17h10.5', 'M17.25 13.25a3.75 3.75 0 1 0 0 7.5 3.75 3.75 0 0 0 0-7.5Z'],
  },
  // An iron touching a joint on a board.
  soldering: {
    paths: [
      'M13 8l5.5-5.5 3 3L16 11z',
      'M14.5 9.5L9 15',
      'M2 20.5h20',
      'M4 20.5c.4-3.6 1.8-5.5 4-5.5s3.6 1.9 4 5.5',
      'M6 11.5c-1.8-1.6 1.6-3.2 0-5',
    ],
  },
  // Messages both ways over one open connection.
  websockets: {
    paths: ['M3 4v16', 'M21 4v16', 'M7 8.5h10', 'M14 5.5l3 3-3 3', 'M17 15.5H7', 'M10 12.5l-3 3 3 3'],
  },
  python: brand(siPython),
  'c++': brand(siCplusplus),
  c: brand(siC),
  pytorch: brand(siPytorch),
  opencv: brand(siOpencv),
  ros: brand(siRos),
  blender: brand(siBlender),
  react: brand(siReact),
  docker: brand(siDocker),
  linux: brand(siLinux),
  nvidia: brand(siNvidia),
  numpy: brand(siNumpy),
  javascript: brand(siJavascript),
  html: brand(siHtml5),
  css: brand(siCss),
  java: brand(siOpenjdk),
  git: brand(siGit),
  arduino: brand(siArduino),
  raspberrypi: brand(siRaspberrypi),
  unity: brand(siUnity),
  unreal: brand(siUnrealengine),
  autodesk: brand(siAutodesk),
  fusion360: brand(siAutodesk),
  solidworks: brand(siDassaultsystemes),
  ubuntu: brand(siUbuntu),
  tensorflow: brand(siTensorflow),
  lua: brand(siLua),
  ffmpeg: brand(siFfmpeg),
  yolo: brand(siYolo),
  // No official CUDA mark in simple-icons — CUDA is NVIDIA's platform, so it
  // borrows the NVIDIA glyph.
  cuda: brand(siNvidia),
  // No Onshape mark in simple-icons either. A generic CAD/solid outline
  // stands in until a real brand icon is available.
  onshape: {
    paths: [
      'M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3Z',
      'M12 3v9',
      'M4 7.5l8 4.5',
      'M20 7.5l-8 4.5',
    ],
  },
  // No BeamNG.tech mark in simple-icons either. The real logo is three
  // differently-sized connected nodes, traced here as a stand-in.
  beamng: {
    viewBox: '0 0 280 280',
    filled: true,
    paths: [
      'M129.8 119.3L169.6 88.6L158.6 74.2L118.8 104.9Z',
      'M184.1 95.9L189.7 158.1L211.7 156.1L206.1 93.9Z',
      'M163.9 178.9L135.2 166.8L129.0 181.6L157.7 193.7Z',
      'M13 150a62 62 0 1 0 124 0a62 62 0 1 0 -124 0',
      'M157 60a35 35 0 1 0 70 0a35 35 0 1 0 -70 0',
      'M157 205a48 48 0 1 0 96 0a48 48 0 1 0 -96 0',
    ],
  },
}

// UI icons are stroked 24x24 outlines.
const UI_ICONS = {
  location: {
    paths: [
      'M12 21s7-5.686 7-11a7 7 0 1 0-14 0c0 5.314 7 11 7 11Z',
      'M12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z',
    ],
  },
  document: {
    paths: [
      'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z',
      'M14 3v5h5',
      'M9 13h6',
      'M9 17h4',
    ],
  },
  filePlus: {
    paths: [
      'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z',
      'M14 3v5h5',
      'M12 12.5v5',
      'M9.5 15h5',
    ],
  },
  wrench: {
    paths: [
      'M14.5 6.5a4 4 0 0 1-5.15 5.15L4 17l3 3l5.35-5.35A4 4 0 0 1 17.5 9.5l3-3l-3-3l-3 3Z',
    ],
  },
  user: {
    paths: [
      'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z',
      'M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6',
    ],
  },
  book: {
    paths: [
      'M5 4.5A2.5 2.5 0 0 1 7.5 2H19a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H7.5A2.5 2.5 0 0 0 5 22V4.5Z',
      'M5 17.5A2.5 2.5 0 0 1 7.5 15H20',
    ],
  },
  external: {
    paths: [
      'M14 4h6v6',
      'M20 4l-9 9',
      'M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4',
    ],
  },
  close: { paths: ['M6 6l12 12', 'M18 6L6 18'] },
  arrowRight: { paths: ['M4 12h15', 'M13 6l6 6-6 6'] },
  arrowLeft: { paths: ['M20 12H5', 'M11 6l-6 6 6 6'] },
  copy: { paths: ['M9 9h11v11H9z', 'M15 9V4H4v11h5'] },
  check: { paths: ['M5 13l4.5 4.5L19 7'] },
  chevronDown: { paths: ['M5 9l7 7 7-7'] },
  chevronLeft: { paths: ['M15 5l-7 7 7 7'] },
  chevronRight: { paths: ['M9 5l7 7-7 7'] },
  chart: { paths: ['M4 4v16h16', 'M8.5 16v-4', 'M13 16V7', 'M17.5 16v-6'] },
  download: { paths: ['M12 3v12', 'M7 11l5 5 5-5', 'M4 20h16'] },
  mail: { paths: ['M3 6h18v12H3z', 'M3 7l9 6 9-6'] },
  menu: { paths: ['M4 7h16', 'M4 12h16', 'M4 17h16'] },
  sun: {
    paths: [
      'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z',
      'M12 2v2',
      'M12 20v2',
      'M2 12h2',
      'M20 12h2',
      'M4.9 4.9l1.4 1.4',
      'M17.7 17.7l1.4 1.4',
      'M4.9 19.1l1.4-1.4',
      'M17.7 6.3l1.4-1.4',
    ],
  },
  moon: { paths: ['M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z'] },
  pause: { paths: ['M9 5v14', 'M15 5v14'] },
  play: { paths: ['M7 4.5v15l12-7.5-12-7.5Z'] },
  skill: { paths: ['M12 4l1.8 4.9L19 10.7l-5.2 1.8L12 17.4l-1.8-4.9L5 10.7l5.2-1.8L12 4Z'] },
}

export const ICONS = { ...UI_ICONS, ...SKILL_ICONS, ...BRAND_ICONS }

export const FALLBACK_ICON = UI_ICONS.skill

/** Official logo color for a brand icon; falls back to the site accent. */
export function brandColor(name) {
  return ICONS[name]?.color ?? 'var(--color-accent)'
}

/** Best-effort icon name for a skill label like "PyTorch" or "C++". */
export function skillIconName(label) {
  const key = label.toLowerCase().replace(/\s+/g, '')
  if (SKILL_ICONS[key]) return key
  if (key.includes('python')) return 'python'
  if (key.includes('c++')) return 'c++'
  if (key.includes('torch')) return 'pytorch'
  if (key.includes('opencv')) return 'opencv'
  if (key.includes('ros')) return 'ros'
  if (key.includes('solidworks')) return 'solidworks'
  if (key.includes('fusion')) return 'fusion360'
  if (key.includes('blender')) return 'blender'
  if (key.includes('react')) return 'react'
  if (key.includes('java') && !key.includes('script')) return 'java'
  if (key.includes('ubuntu')) return 'ubuntu'
  if (key.includes('tensorflow')) return 'tensorflow'
  if (key.includes('cuda')) return 'cuda'
  if (key.includes('onshape')) return 'onshape'
  if (key.includes('beamng')) return 'beamng'
  return 'skill'
}
