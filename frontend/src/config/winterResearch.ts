export const WINTER_RESEARCH_SOURCE =
  'https://mausam.imd.gov.in/imd_latest/contents/pdf/forecasting_sop.pdf';

export const WINTER_REGIONS = [
  {
    name: 'Punjab',
    description:
      'Northwestern plains. Investigate winter fog, atmospheric moisture and visibility degradation.',
    cities: ['Amritsar', 'Ludhiana', 'Patiala'],
  },
  {
    name: 'Haryana',
    description:
      'Northwestern plains. Study relationships between cooling, humidity, wind and reduced visibility.',
    cities: ['Ambala', 'Hisar'],
  },
  {
    name: 'Delhi',
    description:
      'Urban winter visibility research and historical low-visibility observations.',
    cities: ['Delhi'],
  },
  {
    name: 'Chandigarh',
    description:
      'Existing pilot location for historical visibility modelling and regional comparison.',
    cities: ['Chandigarh'],
  },
  {
    name: 'Uttar Pradesh',
    description:
      'Gangetic plains. Investigate geographical variation in winter fog and visibility.',
    cities: ['Lucknow', 'Varanasi', 'Agra', 'Kanpur', 'Gorakhpur'],
  },
  {
    name: 'Bihar',
    description:
      'Eastern Gangetic plains. Candidate region for extending winter visibility experiments.',
    cities: ['Patna', 'Gaya'],
  },
  {
    name: 'Assam',
    description:
      'Northeastern valley conditions. Candidate region for evaluating geographical generalisation.',
    cities: ['Guwahati'],
  },
] as const;
