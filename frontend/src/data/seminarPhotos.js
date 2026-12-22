const photo = (file, alt, portrait = false) => ({
  src: `/images/seminar/${file}.jpg`, alt, portrait,
});

export const communityPhotos = [
  photo('14-49-53', 'Seminar participants gathered around the Continua Research Center banner'),
  photo('14-49-47', 'The CoReCe community together outside the seminar venue'),
  photo('14-49-44', 'Participants sharing a moment together after the seminar'),
  photo('14-49-43', 'Seminar participants beside the CoReCe banner'),
  photo('14-49-51', 'A group portrait of the seminar participants'),
  photo('14-49-45', 'A closer view of participants gathered at the seminar'),
];

export const connectionPhotos = [
  photo('14-47-05', 'Two participants in CoReCe shirts beside the seminar banner', true),
  photo('14-49-41', 'Two seminar participants standing beside the CoReCe banner', true),
  photo('14-49-39', 'Participants in a suit and CoReCe shirt at the seminar', true),
  photo('14-49-38', 'Two guests beside the seminar banner', true),
  photo('14-49-37', 'Seminar participants posing beside the CoReCe banner', true),
];
