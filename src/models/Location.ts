export interface AgeDistribution {
  '18_30': number;
  '30_45': number;
  '45_60': number;
  '60_plus': number;
}

export interface CityDemographics {
  id: string;
  name: string;
  postalCode: string;
  population: number;
  populationDensity: number;
  area: number;
  disposableIncome: number;
  bundesland: string;
  bundeslandCode: string;
  lat: number;
  lng: number;
  ageDistribution: AgeDistribution;
}

export interface MySpaLocation {
  id: string;
  name: string;
  city: string;
  lat: number;
  lng: number;
  plz: string;
}

export type CompetitorType = 'premium_spa' | 'thermal_bath' | 'day_spa' | 'sauna' | 'fitness_spa';

export interface Competitor {
  name: string;
  chain: string;
  city: string;
  lat: number;
  lng: number;
  type: CompetitorType;
}

export type MarketFit = 'HIGH' | 'MEDIUM' | 'LOW';

export const MarketFitValues: Record<MarketFit, string> = {
  HIGH: 'HIGH',
  MEDIUM: 'MEDIUM',
  LOW: 'LOW',
};
