// Projects page content. PLACEHOLDER DATA — replace with real projects.
//
// Images live in  public/media/projects/<slug>/<slug>-NN.png
// The first three are used on the grid card; up to 15 show in the modal.
//
// An unfinished project sets `ongoing: true` and needs only a slug, visible,
// dateRange, blurb, and one 4:3 `image`, which the card blurs. The blur is only
// visual: the original file is public, so don't use a confidential image.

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
    slug: 'project-1',
    visible: true,
    title: 'Digital Twin Construction and Multi-Modal Sensor Simulation for a Custom Autonomous Driving Platform in BeamNG.tech',
    subtitle: 'Presented at GSDSEF 2025, CSEF 2025, GSDSEF 2026, CSEF 2026, and ISEF 2026',
    blurb: 'Used BeamNG.tech to generate synthetic data, evaluate vehicle orientation, and test autonomous navigation through dense simulated traffic.',
    dateRange: 'Nov 2025 to May 2026',
    institution: 'Science Fair',
    location: 'San Diego, CA',
    lab: 'Independent Project',
    collaborators: ['Shounak Ray Chaudhuri'],
    paper: null,
    links: [
      { label: 'ISEF 2026 Project', href: 'https://isef.net/project/etsd040-novel-autonomous-vehicle-systems-for-new-markets', icon: 'document' },
    ],
    skills: ['BeamNG.tech', 'Fusion360', 'Blender', 'Python', 'Lua', 'NumPy'],
    summary:
      'A placeholder overview of roughly fifty words. Say what the thing is, who it is for, and what makes the design choice non-obvious. For hardware, material and tolerance decisions are usually the interesting part.',
    images: [
      img('project-1', 1, 'Live collection of synthetic radar data in BeamNG.tech'),
      img('project-1', 2, 'Custom scenario creation in BeamNG.tech'),
      img('project-1', 3, 'Vehicle collision testing in BeamNG.tech'),
      img('project-1', 4, 'Location and type of virtual sensors on vehicle model'),
      img('project-1', 5, 'Path-planning and navigation'),
      img('project-1', 6, 'Test models of real cars popular in India'),
    ],
    body: [
      'I evaluated BeamNG.tech as a virtual testing environment for autonomous driving in dense, variable traffic.',
      'I modeled diverse vehicles, including sedans, crossovers, sport utility vehicles, and passenger cars, to expose perception systems to different geometries and dynamics.',
      'Synthetic images were generated across varied viewing angles, distances, lighting, and weather conditions for vehicle orientation and distance estimation.',
      'Approximately 1,200 labeled images trained a You Only Look Once (YOLO) model for vehicle orientation prediction.',
      'On 100 evaluation images, 95% of predicted orientations were within 13 degrees of ground truth heading.',
      'I then created randomized multi-vehicle scenarios and processed camera, LiDAR, radar, and inertial measurements through perception and planning software.',
      'The resulting motion vectors and driveable-space representations produced navigation paths that allowed the simulated vehicle to avoid obstacles and respond to surrounding traffic.',
    ],
  },
  {
    slug: 'project-2',
    visible: true,
    title: 'Scaled Autonomous Vehicle Testbed for Real-World System Validation and Prototyping',
    subtitle: 'Presented at JSHS 2025 (CA Southern), GSDSEF 2025, CSEF 2025, GSDSEF 2026, CSEF 2026, and ISEF 2026',
    blurb: 'Used SolidWorks, CNC machining, Raspberry Pis, and custom control software to build and test scaled autonomous vehicle platform.',
    dateRange: 'Dec 2024 to May 2026',
    institution: 'Science Fair',
    location: 'San Diego, CA',
    lab: 'Independent Project',
    collaborators: ['Shounak Ray Chaudhuri'],
    paper: null,
    links: [
      { label: 'Technical Paper (ResearchGate) (slightly outdated)', href: 'https://www.researchgate.net/publication/399277102_Scaled_Autonomous_Vehicle_Testbed_for_Real-World_System_Validation_and_Prototyping', icon: 'document' },
      { label: 'ISEF 2026 Project', href: 'https://isef.net/project/etsd040-novel-autonomous-vehicle-systems-for-new-markets', icon: 'document' },
    ],
    skills: ['SOLIDWORKS', 'Onshape', 'CAM', 'CNC', '3D Printing', 'C++', 'Linux', 'NumPy', 'Python', 'Raspberry Pi', 'Soldering', 'WebSockets', 'HTML'],
    summary:
      'A placeholder overview of roughly fifty words. Describe the scenario grammar, how many cases it generates, and what class of bug it surfaced that manual testing missed.',
    images: [
      img('project-2', 1, 'Scaled robot autonomous car'),
      img('project-2', 2, 'Rear view of car without protective covers'),
      img('project-2', 3, 'Front dimensions (inches)'),
      img('project-2', 4, 'Side dimensions (inches)'),
      img('project-2', 5, 'Bird\'s-eye turning geometry'),
      img('project-2', 6, 'Electronics subsystem'),
      img('project-2', 7, 'Mounts/brackets subsystem'),
      img('project-2', 8, 'Turning subsystem'),
      img('project-2', 9, 'Comprehensive electrical/wiring diagram'),
      img('project-2', 10, 'Blind spot testing in early design phase'),
      img('project-2', 11, 'Aluminum plate CAM geometry for CNC machining'),
      img('project-2', 12, 'CNC milling aluminum square tube for frame'),
      img('project-2', 13, '3D printing mounts and brackets'),
    ],
    body: [
      'I designed and built an 18-inch robotic vehicle to physically test autonomous driving perception and control systems.',
      'The chassis used aluminum tubing, with custom steering components and brackets fabricated through CNC machining and 3D printing.',
      'After identifying low-speed torque and steering limitations in the first version, I redesigned the drivetrain with higher-torque brushed gearmotors and added Ackermann steering, protective covers, lighting, and an inertial measurement unit.',
      'I developed control software integrating motor control, steering, sensors, and wireless communication for both manual and autonomous operation.',
      'Perception outputs were converted into motion vectors that generated throttle and steering commands.',
      'The vehicle reached 6.40 MPH under load, accelerated from 0 to 5 MPH in 3.012 seconds, and traveled 1.77 km across wood, concrete, carpet, dirt, and plastic surfaces.',
    ],
  },
  {
    slug: 'project-3',
    visible: true,
    title: 'Low-Cost Multimodal Data Acquisition Systems for Autonomous Vehicle Training in Emerging Markets',
    subtitle: 'Presented at JSHS 2025 (CA Southern), GSDSEF 2025, CSEF 2025, GSDSEF 2026, CSEF 2026, and ISEF 2026',
    blurb: 'Used low-cost Raspberry Pi modules, cameras, microphones, and IMUs to collect synchronized driving data in complex Kolkata traffic.',
    dateRange: 'Sep 2024 to Feb 2026',
    institution: 'Science Fair',
    location: 'Kolkata, India; San Diego, CA',
    lab: 'Independent Project',
    collaborators: ['Shounak Ray Chaudhuri'],
    paper: null,
    links: [{ label: 'Technical Paper (ResearchGate)', href: 'https://www.researchgate.net/publication/399277297_Low-Cost_Multimodal_Data_Acquisition_Systems_for_Autonomous_Vehicle_Training_in_Emerging_Markets', icon: 'document' },
      { label: 'ISEF 2026 Project', href: 'https://isef.net/project/etsd040-novel-autonomous-vehicle-systems-for-new-markets', icon: 'document' },
    ],
    skills: ['SOLIDWORKS', 'OpenCV', 'Linux', 'NumPy', 'Raspberry Pi', 'TensorFlow', 'CAM', 'CNC', '3D Printing'],
    summary:
      'A placeholder overview of roughly fifty words. Frame revisions are a good place to show quantitative iteration: mass, deflection under load, and how many crashes each version survived before delamination.',
    images: [
      img('project-3', 1, 'Four data collection modules on car in India'),
      img('project-3', 2, 'Side data collection module on car in India'),
      img('project-3', 3, 'Side data collection module CAD (orthogonal)'),
      img('project-3', 4, 'Front/back data collection module CAD (side)'),
      img('project-3', 5, 'Concurrent vision testing'),
      img('project-3', 6, 'Concurrent deployment of modules'),
      img('project-3', 7, 'Live data collection in India'),
      img('project-3', 8, 'Side data collection module viewed from inside car'),
      img('project-3', 9, 'Sample output of data collection modules'),
      img('project-3', 10, 'Blind spot diagram around the vehicle (green = 2 cameras, blue = 3-4 cameras)'),
    ],
    body: [
      'I designed and built a low-cost modular sensing system to collect autonomous vehicle training data in underrepresented driving environments.',
      'The first-generation system used four vehicle-mounted Raspberry Pi modules with cameras and microphones, revealing blind spots, power instability, and limited calibration.',
      'I redesigned the system with improved aluminum frames, 3D-printed mounts, eight cameras, eight Raspberry Pi boards, microphones, and inertial sensors.',
      'After calibrating the cameras and developing automated recording and synchronization software, I deployed the system in Kolkata, India.',
      'Across two collection campaigns, the systems recorded more than 540 GB of multimodal data across highways, residential streets, alleyways, and congested traffic.',
      'I then used the data for object detection, road segmentation, geometric projection, stereo distance estimation, and sound localization, demonstrating its usefulness for studying complex traffic conditions.',
    ],
  },
  {
    slug: 'project-4',
    visible: true,
    title: 'Using Computer Vision for Object Detection/Classification on Roads of Developing Countries',
    subtitle: 'Presented at GSDSEF 2024 and CSEF 2024',
    blurb: 'Developed AI software using camera data to help autonomous vehicles navigate diverse, unstructured roads in developing countries.',
    dateRange: 'Aug 2023 to Apr 2024',
    institution: 'Science Fair',
    location: 'San Diego, CA',
    lab: 'Independent Project',
    collaborators: ['Shounak Ray Chaudhuri'],
    paper: null,
    links: [
      { label: 'CSEF 2024 Slideshow', href: 'https://docs.google.com/presentation/d/e/2PACX-1vQNAiLoBuVo-3SpZCHVyWUXBiaXLfmFw5xv3TcDjAhBwQHNwoDW5f--xCWB-L9lt24OagFQeXX3cBov/pub?start=false&loop=true&delayms=15000', icon: 'document' },
      { label: 'CSEF 2024 Notebook', href: 'https://docs.google.com/document/d/e/2PACX-1vTZ7gySGkwXecWgU59NSxSALG2N8h3f6GQlkwWjQbH1Riwytw4GITYj-oLuG8YWPvqMXFNRszfEjrwy/pub', icon: 'document' },
    ],
    skills: ['Python', 'PyTorch', 'TensorFlow', 'OpenCV', 'CUDA', 'ffmpeg'],
    summary:
      'A placeholder overview of roughly fifty words. For software, the interesting part is usually the constraint: the update rate you had to hit, the payload size you had to fit in, or the device it had to run on.',
    images: [
      img('project-4', 1, 'Full image output of the project'),
      img('project-4', 2, 'Processing flowchart of each feature'),
      img('project-4', 3, 'Manual data annotation with CVAT.ai'),
    ],
    body: [
      'I developed a computer vision system designed around the challenges autonomous vehicles face on roads in developing countries.',
      'Using videos of Indian roads, I manually annotated about 2,000 images and trained YOLOv8 models to recognize vehicle types common in these environments.',
      'The system also used vehicle positions across frames to predict future movement with a TensorFlow model.',
      'Additional models identified whether the vehicle was approaching an intersection or traveling on a narrow road without relying on maps, lane markings, or traffic signals.',
      'I combined these models into a single pipeline that processed each video frame and produced visual predictions for an autonomous vehicle.',
      'Testing reached 34 frames per second on an RTX 4070, while movement predictions averaged 93.8 pixels from actual positions one second later.',
      'The results showed that a relatively lightweight, camera-based approach can provide useful information for autonomous driving in more complex road environments.'
    ],
  },
  {
    slug: 'ongoing-1',
    visible: true,
    ongoing: true,
    dateRange: 'Placeholder timeframe',
    blurb: 'Placeholder description of the first ongoing project.',
    image: '/media/projects/ongoing-1/ongoing-1-01.png',
  },
  {
    slug: 'ongoing-2',
    visible: true,
    ongoing: true,
    dateRange: 'Placeholder timeframe',
    blurb: 'Placeholder description of the second ongoing project.',
    image: '/media/projects/ongoing-2/ongoing-2-01.png',
  },
]

export const projectTools = [
  'CAD',
  'CAM',
  'CNC',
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
