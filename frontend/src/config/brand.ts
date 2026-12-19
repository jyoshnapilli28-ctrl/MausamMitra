export const BRAND = {
  name: 'MausamMitra',
  nativeName: 'मौसम मित्र',
  tagline: 'Every journey. Every season. Bharat.',
  description:
    'Explore weather along your journey across India.',
  researchName: 'MausamMitra Research',
  legacyName: 'FrostRoute',
  locale: 'en-IN',
  timezone: 'Asia/Kolkata',
} as const;

export const CONSUMER_ROUTES = {
  home: '/',
  journeyPlanner: '/journey-planner',
  weatherExplorer: '/weather-explorer',
  research: '/research',
} as const;

export const RESEARCH_ROUTES = {
  overview: '/research',
  winter: '/research/winter-intelligence',
  spatial: '/research/spatial',
  scenarios: '/research/scenarios',
  mlLab: '/research/ml-lab',
  data: '/research/data',
  methodology: '/research/methodology',
} as const;
