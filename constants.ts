
import { CivilizationState } from './types';

export const INITIAL_STATE: CivilizationState = {
  innovation: 70,
  socialCohesion: 80,
  resourceManagement: 60,
  inequality: 30,
  environmentalImpact: 40,
  politicalStability: 75,
};

export const FACTOR_METADATA = {
  innovation: { label: 'Innovation', icon: 'fa-microchip', color: 'text-blue-400', bg: 'bg-blue-400/10' },
  socialCohesion: { label: 'Social Cohesion', icon: 'fa-users', color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
  resourceManagement: { label: 'Resource Management', icon: 'fa-box-open', color: 'text-amber-400', bg: 'bg-amber-400/10' },
  inequality: { label: 'Social Inequality', icon: 'fa-scale-unbalanced', color: 'text-rose-400', bg: 'bg-rose-400/10' },
  environmentalImpact: { label: 'Env. Impact', icon: 'fa-leaf', color: 'text-lime-400', bg: 'bg-lime-400/10' },
  politicalStability: { label: 'Gov. Stability', icon: 'fa-building-columns', color: 'text-purple-400', bg: 'bg-purple-400/10' },
};
