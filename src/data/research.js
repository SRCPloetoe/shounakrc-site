// Research page content. PLACEHOLDER DATA — replace with real projects.
//
// Images live in  public/media/research/<slug>/<slug>-NN.png
// The first three are used on the grid card; up to 15 show in the modal.

const img = (slug, n, caption) => ({
  src: `/media/research/${slug}/${slug}-${String(n).padStart(2, '0')}.png`,
  caption,
})

const lorem = [
  'Placeholder body text. Replace this with the full write-up: the problem, why existing approaches fall short, and what the contribution actually is. This panel scrolls, so length is not a constraint — a few thousand words reads fine here.',
  'A second paragraph of placeholder text. Consider walking through the method at the level of detail a first-year grad student in an adjacent subfield could follow: the setup, the key insight, and the part that took the longest to get right.',
  'A third paragraph. Results, limitations, and what you would do differently. Concrete numbers land better than adjectives — report the metric, the baseline, and the delta.',
  'A closing paragraph. What this opens up next, and what you are actively looking for collaborators on.',
]

export const researchProjects = [
  {
    slug: 'lidar-camera-fusion',
    title: 'LiDAR–Camera Fusion for Urban Perception',
    subtitle: 'Placeholder subtitle — venue or status goes here',
    blurb: 'Extrinsic calibration and late fusion of LiDAR and camera streams for dense urban scenes.',
    location: 'Pasadena, CA',
    lab: 'Placeholder Lab, Caltech',
    collaborators: ['Placeholder Collaborator', 'Second Collaborator', 'Third Collaborator'],
    paper: { href: '#', label: 'Read the paper' },
    links: [
      { label: 'Preprint (arXiv)', href: '#', icon: 'document' },
      { label: 'Code', href: '#', icon: 'github' },
      { label: 'Talk', href: '#', icon: 'youtube' },
    ],
    skills: ['Python', 'PyTorch', 'ROS', 'OpenCV', 'C++'],
    summary:
      'A placeholder overview of roughly fifty words. Describe the system in plain terms: what goes in, what comes out, and why the fusion step matters. Name the dataset and the headline result so a reader skimming the rail gets the gist without opening the paper.',
    images: [
      img('lidar-camera-fusion', 1, 'Placeholder caption — calibration target setup.'),
      img('lidar-camera-fusion', 2, 'Placeholder caption — projected point cloud overlay.'),
      img('lidar-camera-fusion', 3, 'Placeholder caption — failure case in heavy occlusion.'),
      img('lidar-camera-fusion', 4, 'Placeholder caption — qualitative comparison against baseline.'),
      img('lidar-camera-fusion', 5, 'Placeholder caption — sensor rig on the test vehicle.'),
    ],
    body: lorem,
  },
  {
    slug: 'adverse-weather-detection',
    title: 'Detection Under Adverse Weather',
    subtitle: 'Placeholder subtitle — venue or status goes here',
    blurb: 'Measuring how rain and fog degrade 3D object detection, and what recovers the most.',
    location: 'San Diego, CA',
    lab: 'Placeholder Research Group',
    collaborators: ['Placeholder Collaborator', 'Second Collaborator'],
    paper: { href: '#', label: 'Read the paper' },
    links: [
      { label: 'Project page', href: '#', icon: 'external' },
      { label: 'Dataset', href: '#', icon: 'github' },
    ],
    skills: ['Python', 'PyTorch', 'NumPy', 'CARLA', 'Linux'],
    summary:
      'A placeholder overview of roughly fifty words. State the question, the experimental design, and the finding. If the contribution is an evaluation rather than a new model, say so directly — that framing is a feature, not a hedge.',
    images: [
      img('adverse-weather-detection', 1, 'Placeholder caption — simulated fog at varying density.'),
      img('adverse-weather-detection', 2, 'Placeholder caption — precision/recall degradation curve.'),
      img('adverse-weather-detection', 3, 'Placeholder caption — real vs. synthetic rain samples.'),
    ],
    body: lorem,
  },
  {
    slug: 'slam-loop-closure',
    title: 'Loop Closure in Repetitive Environments',
    subtitle: 'Placeholder subtitle — venue or status goes here',
    blurb: 'Reducing false loop closures in SLAM when corridors and facades look nearly identical.',
    location: 'Pasadena, CA',
    lab: 'Placeholder Lab, Caltech',
    collaborators: ['Placeholder Collaborator'],
    paper: null,
    links: [{ label: 'Code', href: '#', icon: 'github' }],
    skills: ['C++', 'ROS', 'Python', 'Git'],
    summary:
      'A placeholder overview of roughly fifty words. Perceptual aliasing is the enemy here; describe the descriptor or verification step that reduces it, the sequences you tested on, and the drift numbers before and after.',
    images: [
      img('slam-loop-closure', 1, 'Placeholder caption — trajectory before correction.'),
      img('slam-loop-closure', 2, 'Placeholder caption — trajectory after correction.'),
      img('slam-loop-closure', 3, 'Placeholder caption — candidate match pairs.'),
    ],
    body: lorem,
  },
  {
    slug: 'pedestrian-intent',
    title: 'Pedestrian Intent Estimation',
    subtitle: 'Placeholder subtitle — venue or status goes here',
    blurb: 'Predicting crossing intent from pose and scene context a few seconds ahead of the act.',
    location: 'San Diego, CA',
    lab: 'Placeholder Research Group',
    collaborators: ['Placeholder Collaborator', 'Second Collaborator'],
    paper: { href: '#', label: 'Read the paper' },
    links: [
      { label: 'Preprint (arXiv)', href: '#', icon: 'document' },
      { label: 'Poster', href: '#', icon: 'external' },
    ],
    skills: ['Python', 'PyTorch', 'OpenCV', 'NumPy'],
    summary:
      'A placeholder overview of roughly fifty words. Say what signal the model keys on, how far ahead the prediction is useful, and where it breaks — occlusion, group behavior, unusual gait. Reviewers care about the failure analysis.',
    images: [
      img('pedestrian-intent', 1, 'Placeholder caption — pose keypoints on a crossing sequence.'),
      img('pedestrian-intent', 2, 'Placeholder caption — attention over scene context.'),
      img('pedestrian-intent', 3, 'Placeholder caption — timing histogram of correct predictions.'),
    ],
    body: lorem,
  },
]

export const researchInterests = [
  'autonomous vehicles',
  'computer vision',
  'manufacturing',
  'robotics',
  'sensor fusion',
  'simultaneous localization and mapping (SLAM)',
  'perception',
  'path planning',
]
