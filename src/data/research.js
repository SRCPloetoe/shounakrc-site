// Research page content. PLACEHOLDER DATA — replace with real projects.
//
// Images live in  public/media/research/<slug>/<slug>-NN.png
// The first three are used on the grid card; up to 15 show in the modal.
//
// `conference` is shown on the card: { name, detail }. Leave it out until there
// is one.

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
    slug: 'research-1',
    visible: true,
    title: 'Enhancing Road Safety Through Multi-Camera Image Segmentation with Post-Encroachment Time Analysis',
    subtitle: 'Presented at IEEE VTC2026-Fall',
    conference: { name: 'IEEE VTC2026-Fall', detail: 'Presented in Boston, MA' },
    blurb: 'Used multi-camera video and pixel-level PET analysis to identify high-risk intersection zones and reveal previously overlooked traffic conflicts.',
    dateRange: 'Jan 2024 to Mar 2026',
    institution: 'SDSU IoT Lab',
    location: 'San Diego, CA',
    lab: 'Internet of Things (IoT) Lab, San Diego State University',
    collaborators: ['Shounak Ray Chaudhuri', 'Arash Jahangiri', 'Christopher Paolini'],
    paper: { href: 'https://ieeexplore.ieee.org/document/11758075', label: 'Read the paper' },
    links: [
      { label: 'Paper (IEEE Xplore)', href: 'https://ieeexplore.ieee.org/document/11758075', icon: 'document' },
      { label: 'Preprint (arXiv)', href: 'https://arxiv.org/abs/2511.12018', icon: 'document' },
      { label: 'Code', href: '#', icon: 'github' },
      { label: 'Talk', href: 'https://www.youtube.com/watch?v=MKdICnVbdpQ', icon: 'youtube' },
    ],
    skills: ['Python', 'OpenCV', 'YOLO', 'Ubuntu'],
    summary:
      'A placeholder overview of roughly fifty words. Describe the system in plain terms: what goes in, what comes out, and why the fusion step matters. Name the dataset and the headline result so a reader skimming the rail gets the gist without opening the paper.',
    images: [
      img('research-1', 1, 'Placeholder caption — calibration target setup.'),
      img('research-1', 2, 'Placeholder caption — projected point cloud overlay.'),
      img('research-1', 3, 'Placeholder caption — failure case in heavy occlusion.'),
      img('research-1', 4, 'Placeholder caption — qualitative comparison against baseline.'),
      img('research-1', 5, 'Placeholder caption — sensor rig on the test vehicle.'),
      img('research-1', 6, 'Placeholder caption — additional figure.'),
    ],
    body: [
      'I developed a computer-vision framework to evaluate intersection safety using four synchronized traffic cameras in Chula Vista, California.',
      'YOLOv11 segmentation and overlapping camera views enabled vehicle localization across a shared bird’s-eye map.',
      'A pixel-level approach to Post-Encroachment Time (PET) generated high-resolution heatmaps identifying hazardous areas and previously overlooked traffic conflict patterns.',
      'The system achieved 2.68 FPS and revealed elevated risk around left turns and adjacent straight-moving lanes.',
      'This work demonstrates a scalable, low-cost approach for identifying dangerous traffic patterns before crashes occur, with potential applications in road design, signal timing, and other safety interventions.',
    ],
  },
  {
    slug: 'research-2',
    visible: false,
    title: 'Detection Under Adverse Weather',
    subtitle: 'Placeholder subtitle — venue or status goes here',
    blurb: 'Measuring how rain and fog degrade 3D object detection, and what recovers the most.',
    dateRange: 'Placeholder date range',
    institution: 'Placeholder Institution',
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
      img('research-2', 1, 'Placeholder caption — simulated fog at varying density.'),
      img('research-2', 2, 'Placeholder caption — precision/recall degradation curve.'),
      img('research-2', 3, 'Placeholder caption — real vs. synthetic rain samples.'),
    ],
    body: lorem,
  },
  {
    slug: 'research-3',
    visible: false,
    title: 'Loop Closure in Repetitive Environments',
    subtitle: 'Placeholder subtitle — venue or status goes here',
    blurb: 'Reducing false loop closures in SLAM when corridors and facades look nearly identical.',
    dateRange: 'Placeholder date range',
    institution: 'Placeholder Institution',
    location: 'Pasadena, CA',
    lab: 'Placeholder Lab, Caltech',
    collaborators: ['Placeholder Collaborator'],
    paper: null,
    links: [{ label: 'Code', href: '#', icon: 'github' }],
    skills: ['C++', 'ROS', 'Python', 'Git'],
    summary:
      'A placeholder overview of roughly fifty words. Perceptual aliasing is the enemy here; describe the descriptor or verification step that reduces it, the sequences you tested on, and the drift numbers before and after.',
    images: [
      img('research-3', 1, 'Placeholder caption — trajectory before correction.'),
      img('research-3', 2, 'Placeholder caption — trajectory after correction.'),
      img('research-3', 3, 'Placeholder caption — candidate match pairs.'),
    ],
    body: lorem,
  },
  {
    slug: 'research-4',
    visible: false,
    title: 'Pedestrian Intent Estimation',
    subtitle: 'Placeholder subtitle — venue or status goes here',
    blurb: 'Predicting crossing intent from pose and scene context a few seconds ahead of the act.',
    dateRange: 'Placeholder date range',
    institution: 'Placeholder Institution',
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
      img('research-4', 1, 'Placeholder caption — pose keypoints on a crossing sequence.'),
      img('research-4', 2, 'Placeholder caption — attention over scene context.'),
      img('research-4', 3, 'Placeholder caption — timing histogram of correct predictions.'),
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
  'SLAM',
  'perception',
  'path planning',
]
