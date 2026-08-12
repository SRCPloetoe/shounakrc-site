// Home hero carousel. PLACEHOLDER — drop 4:3 landscape images into
// public/media/home/carousel/ named home-carousel-NN.jpg and edit the captions.

const slide = (n, caption) => ({
  src: `/media/home/carousel/home-carousel-${String(n).padStart(2, '0')}.jpg`,
  caption,
})

export const heroSlides = [
  slide(1, 'Placeholder caption — presenting at a conference.'),
  slide(2, 'Placeholder caption — in the lab with the sensor rig.'),
  slide(3, 'Placeholder caption — testing on the vehicle.'),
  slide(4, 'Placeholder caption — team photo after the competition.'),
  slide(5, 'Placeholder caption — machining a part in the shop.'),
  slide(6, 'Placeholder caption — poster session.'),
  slide(7, 'Placeholder caption — field testing at dawn.'),
  slide(8, 'Placeholder caption — debugging the perception stack.'),
  slide(9, 'Placeholder caption — presenting to the research group.'),
  slide(10, 'Placeholder caption — drone build, mid-assembly.'),
  slide(11, 'Placeholder caption — on campus at Caltech.'),
  slide(12, 'Placeholder caption — workshop with collaborators.'),
]
