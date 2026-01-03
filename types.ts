
export interface CivilizationState {
  innovation: number;
  socialCohesion: number;
  resourceManagement: number;
  inequality: number;
  environmentalImpact: number;
  politicalStability: number;
}

export interface SimulationResult {
  year: number;
  stability: number;
  resilience: number;
  population: number;
}

export interface ChatMessage {
  role: 'user' | 'model' | 'system';
  content: string;
}

export interface SystemEvent {
  id: string;
  timestamp: number;
  type: 'info' | 'warning' | 'critical' | 'success';
  message: string;
  year: number;
}

export enum FactorType {
  Innovation = 'innovation',
  SocialCohesion = 'socialCohesion',
  ResourceManagement = 'resourceManagement',
  Inequality = 'inequality',
  EnvironmentalImpact = 'environmentalImpact',
  PoliticalStability = 'politicalStability'
}
