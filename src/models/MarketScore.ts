import type { CityDemographics } from '@/models/Location';

export interface MarketScoreInput {
  city: CityDemographics;
  competitorsNearby: number;
  nearestMySpaDistanceKm: number | null;
}

export interface MarketScoreResult {
  totalScore: number;
  populationScore: number;
  incomeScore: number;
  competitionScore: number;
  proximityScore: number;
}
