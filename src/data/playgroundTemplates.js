import { WEB_TEMPLATES } from './playground/web.js';
import { CODE_TEMPLATES } from './playground/languages.js';

export const TEMPLATE_TIERS = ['basics', 'intermediate', 'project'];

export const TIER_LABELS = {
  basics: 'Basics',
  intermediate: 'Intermediate',
  project: 'Mini-Project',
};

const ALL_RAW = {
  ...WEB_TEMPLATES,
  ...CODE_TEMPLATES,
};

export const PLAYGROUND_TEMPLATES = Object.fromEntries(
  Object.entries(ALL_RAW).map(([key, entry]) => [
    key,
    {
      ...entry,
      starter: entry.tiers.basics.code,
      companionCss: entry.tiers.basics.companionCss,
      companionHtml: entry.tiers.basics.companionHtml,
    },
  ])
);
