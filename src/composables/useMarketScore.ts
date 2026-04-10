import type { MarketScoreInput, MarketScoreResult } from '@/models/MarketScore';

export function calculateMarketScore(input: MarketScoreInput): MarketScoreResult {
  const { city, competitorsNearby, nearestMySpaDistanceKm } = input;

  // Population score (0-30): larger cities score higher
  const popScore = Math.min(30, (city.population / 500000) * 30);

  // Income score (0-25): higher disposable income scores higher
  const incomeScore = Math.min(25, (city.disposableIncome / 30000) * 25);

  // Competition score (0-25): fewer competitors is better
  const compScore = Math.max(0, 25 - competitorsNearby * 5);

  // Proximity score (0-20): further from existing MySpa is better (less cannibalization)
  const proxScore =
    nearestMySpaDistanceKm !== null ? Math.min(20, (nearestMySpaDistanceKm / 100) * 20) : 20;

  return {
    totalScore: Math.round((popScore + incomeScore + compScore + proxScore) * 10) / 10,
    populationScore: Math.round(popScore * 10) / 10,
    incomeScore: Math.round(incomeScore * 10) / 10,
    competitionScore: Math.round(compScore * 10) / 10,
    proximityScore: Math.round(proxScore * 10) / 10,
  };
}

export function useMarketScore() {
  return { calculateMarketScore };
}
