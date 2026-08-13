// Projects page content. PLACEHOLDER DATA — replace with real projects.
//
// Images live in  public/media/projects/<slug>/<slug>-NN.png
// The first three are used on the grid card; up to 15 show in the modal.

const img = (slug, n, caption) => ({
  src: `/media/projects/${slug}/${slug}-${String(n).padStart(2, '0')}.png`,
  caption,
})

const lorem = [
  'Placeholder body text. Replace this with the build log: what you set out to make, the constraints you were working against, and the first version that actually worked.',
  'A second paragraph of placeholder text. Projects read well when they include the part that went wrong — the tolerance that was off, the library that fought back, the assumption that turned out to be false.',
  'A third paragraph. What the finished thing does, how well it does it, and what you learned that transferred to the next build.',
]

export const projects = [
  {
    slug: 'cnc-fixture-toolkit',
    title: 'Modular CNC Fixture Toolkit',
    subtitle: 'Placeholder subtitle — personal build',
    blurb: 'A parametric workholding system for small-batch aluminum parts on a benchtop mill.',
    location: 'San Diego, CA',
    lab: 'Personal shop',
    collaborators: ['Solo build'],
    paper: null,
    links: [
      { label: 'CAD files', href: '#', icon: 'github' },
      { label: 'Build video', href: '#', icon: 'youtube' },
    ],
    skills: ['SOLIDWORKS', 'Fusion360', 'CNC', 'CAM'],
    summary:
      'A placeholder overview of roughly fifty words. Say what the thing is, who it is for, and what makes the design choice non-obvious. For hardware, material and tolerance decisions are usually the interesting part.',
    images: [
      img('cnc-fixture-toolkit', 1, 'Placeholder caption — assembled fixture on the table.'),
      img('cnc-fixture-toolkit', 2, 'Placeholder caption — CAM toolpath preview.'),
      img('cnc-fixture-toolkit', 3, 'Placeholder caption — finished part, first article.'),
    ],
    body: lorem,
  },
  {
    slug: 'beamng-scenario-suite',
    title: 'BeamNG Scenario Suite',
    subtitle: 'Placeholder subtitle — simulation tooling',
    blurb: 'Scripted edge-case driving scenarios for stress-testing perception stacks in simulation.',
    location: 'San Diego, CA',
    lab: 'Personal project',
    collaborators: ['Placeholder Collaborator'],
    paper: null,
    links: [
      { label: 'Repository', href: '#', icon: 'github' },
      { label: 'Demo reel', href: '#', icon: 'youtube' },
    ],
    skills: ['Python', 'BeamNG.tech', 'Linux', 'Git'],
    summary:
      'A placeholder overview of roughly fifty words. Describe the scenario grammar, how many cases it generates, and what class of bug it surfaced that manual testing missed.',
    images: [
      img('beamng-scenario-suite', 1, 'Placeholder caption — scenario editor view.'),
      img('beamng-scenario-suite', 2, 'Placeholder caption — cut-in event at speed.'),
      img('beamng-scenario-suite', 3, 'Placeholder caption — batch run summary output.'),
    ],
    body: lorem,
  },
  {
    slug: 'fpv-drone-frame',
    title: 'FPV Drone Frame Revision',
    subtitle: 'Placeholder subtitle — personal build',
    blurb: 'Iterating a carbon frame for stiffness and crash survivability without adding mass.',
    location: 'San Diego, CA',
    lab: 'Personal shop',
    collaborators: ['Solo build'],
    paper: null,
    links: [{ label: 'Flight footage', href: '#', icon: 'youtube' }],
    skills: ['Onshape', 'CAD', 'Arduino', 'C++'],
    summary:
      'A placeholder overview of roughly fifty words. Frame revisions are a good place to show quantitative iteration: mass, deflection under load, and how many crashes each version survived before delamination.',
    images: [
      img('fpv-drone-frame', 1, 'Placeholder caption — revision 3 vs. revision 4 arms.'),
      img('fpv-drone-frame', 2, 'Placeholder caption — FEA deflection plot.'),
      img('fpv-drone-frame', 3, 'Placeholder caption — assembled quad, ready to fly.'),
    ],
    body: lorem,
  },
  {
    slug: 'telemetry-dashboard',
    title: 'Live Telemetry Dashboard',
    subtitle: 'Placeholder subtitle — software',
    blurb: 'A browser dashboard streaming vehicle telemetry with sub-second latency over websockets.',
    location: 'San Diego, CA',
    lab: 'Personal project',
    collaborators: ['Solo build'],
    paper: null,
    links: [
      { label: 'Repository', href: '#', icon: 'github' },
      { label: 'Live demo', href: '#', icon: 'external' },
    ],
    skills: ['React', 'JavaScript', 'Python', 'HTML', 'CSS'],
    summary:
      'A placeholder overview of roughly fifty words. For software, the interesting part is usually the constraint: the update rate you had to hit, the payload size you had to fit in, or the device it had to run on.',
    images: [
      img('telemetry-dashboard', 1, 'Placeholder caption — main dashboard view.'),
      img('telemetry-dashboard', 2, 'Placeholder caption — latency profiling under load.'),
      img('telemetry-dashboard', 3, 'Placeholder caption — mobile layout.'),
    ],
    body: lorem,
  },
]

export const projectTools = [
  'computer-aided design (CAD)',
  'computer-aided manufacturing (CAM)',
  'computer numerical control (CNC)',
  'Python',
  'C++',
  'React.js',
  'Java',
  'JavaScript',
  'HTML/CSS',
  'MATLAB',
  'BeamNG.tech',
  'Carla Simulator',
  'SOLIDWORKS',
  'Fusion360',
  'Blender',
  'Onshape',
]
