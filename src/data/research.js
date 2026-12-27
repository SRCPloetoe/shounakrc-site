// Research page content. Only entries with `visible: true` are shown, but hidden
// ones still ship in the site's public code.
//
// Images live in  public/media/research/<slug>/<slug>-NN.webp
// The first three are used on the grid card; up to 15 show in the modal.
//
// `conference` is shown on the card: { name, detail }. Leave it out until there
// is one.

const img = (slug, n, caption) => ({
  src: `/media/research/${slug}/${slug}-${String(n).padStart(2, '0')}.webp`,
  caption,
})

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
      { label: 'Talk', href: 'https://www.youtube.com/watch?v=MKdICnVbdpQ', icon: 'youtube' },
    ],
    skills: ['Python', 'OpenCV', 'YOLO', 'Ubuntu'],
    images: [
      img('research-1', 1, 'Known points of interest, used to create the homography matrix to convert between camera and bird\'s-eye coordinates.'),
      img('research-1', 2, 'Diagram explaining why multiple cameras are needed when homography matrices are used for coordinate conversion.'),
      img('research-1', 3, 'Display of global coordinate grid on top of camera view after calibration.'),
      img('research-1', 4, 'Diagram of regions of the intersection visible by each camera.'),
      img('research-1', 5, 'Perceived vehicle locations after coordinate conversion overlaid on a photo of the intersection.'),
      img('research-1', 6, 'Computed Post-Encroachment Time (PET) heatmap showing high-risk areas of the intersection.'),
    ],
    body: [
      'I developed a computer-vision framework to evaluate intersection safety using four synchronized traffic cameras in Chula Vista, California.',
      'YOLOv11 segmentation and overlapping camera views enabled vehicle localization across a shared bird’s-eye map.',
      'A pixel-level approach to Post-Encroachment Time (PET) generated high-resolution heatmaps identifying hazardous areas and previously overlooked traffic conflict patterns.',
      'The system achieved 2.68 FPS and revealed elevated risk around left turns and adjacent straight-moving lanes.',
      'This work demonstrates a scalable, low-cost approach for identifying dangerous traffic patterns before crashes occur, with potential applications in road design, signal timing, and other safety interventions.',
    ],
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
