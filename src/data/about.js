// Carousels in the About text, placed by <Gallery images={...} /> in
// src/content/about.mdx. Images are 4:3 landscape, in
// public/media/about/<name>/ named <name>-NN.webp. `alt` is for screen readers;
// add a `caption` to show text under the carousel.

const slide = (name, n, alt, caption = '') => ({
  src: `/media/about/${name}/${name}-${String(n).padStart(2, '0')}.webp`,
  alt: alt ?? caption,
  caption,
})

/** Beside the paragraph on driving in India. */
export const indiaRoads = [
  slide('india-roads', 1, 'Pedestrians, cyclists, a yellow taxi, and cars sharing an intersection', 'An unstructured intersection in India with pedestrians and bikes.'),
  slide('india-roads', 2, 'Motorcycles and auto rickshaws packed together beneath an elevated track', 'Vehicles waiting at a red light in India, filling the entire road.'),
  slide('india-roads', 3, 'A man carrying shopping bags walking across a wide, unmarked intersection', 'An unstructured signalized three-way intersection in India.'),
  slide('india-roads', 4, 'Taxis, buses, cars, and motorcycles at a crossing with tram tracks', 'Multiple modes of transport crossing an intersection with no lanes.'),
  slide('india-roads', 5, 'A scooter and cars in traffic beside people walking along the road', 'Vehicles overtaking each other on a busy motorway in India.'),
  slide('india-roads', 6, 'A red car and a motorcycle approaching on a narrow street', 'The perspective car and red car negotiate in real time to squeeze through a narrow street.'),
]

/** Beside the mention of Project NexTech. */
export const projectNexTech = [
  slide('project-nextech', 1, 'An instructor helping students with an electronics project at a table', 'Teaching a robotics class with Saikat San Diego.'),
  slide('project-nextech', 2, 'A class group photo in front of the last slide of a Python course', 'Running a [3.1] Intro to Python program with Project NexTech.'),
  slide('project-nextech', 3, 'An instructor teaching a coding class from a podium', 'Running a [3.1] Intro to Python program with Project NexTech.'),
  slide('project-nextech', 4, 'Children and volunteers building towers from spaghetti and marshmallows', 'Running a [1.1] Maker Space Workshops program with Project NexTech.'),
  slide('project-nextech', 5, 'Volunteers leading a science fair workshop in a library', 'Running a [2.3] Intro to Science Fair program with Project NexTech and the GSDSEF SLB.'),
]

/** Beside the mention of Speech and Debate. */
export const speechDebate = [
  slide('speech-debate', 1, 'A student in a suit holding a trophy at an awards ceremony', 'Winning 1st place at my first-ever speech tournament in 2022.'),
  slide('speech-debate', 2, 'Five students posing with trophies and a medal', 'Placing in the top 3 at a speech tournament.'),
  slide('speech-debate', 3, 'Competitors lined up on stage in front of an audience', 'Being presented an award at a speech tournament.'),
  slide('speech-debate', 4, 'Five members of the team holding 2025 trophies', 'Qualifying for the 2025 California State Speech and Debate tournament.'),
  slide('speech-debate', 5, 'Four students in suits outside a state senator’s office', 'Meeting with California legislators to advocate for STEM education funding.'),
]
