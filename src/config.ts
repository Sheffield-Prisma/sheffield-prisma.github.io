import image from './assets/hero-real.jpg';

export const SITE = {
  labName: 'PRISMA Lab',
  university: 'University of Sheffield',
  description: 'PRISMA Lab at the University of Sheffield develops computer vision and machine learning methods for satellite, UAV and geospatial imagery.',
  hero: {
    image,
    title: 'Advancing Visual Intelligence for Earth Observation.',
    subtitle: 'Computer Vision · Geospatial AI · Remote Sensing',
  },
};

export const nav = ['Home', 'Research', 'Publications', 'People', 'Contact'].map(text => ({
  text, link: text === 'Home' ? '/' : `/${text.toLowerCase()}/`,
}));

export const groups = ['Principal Investigator', 'Research Staff', 'PhD Students', 'Collaborators'] as const;
