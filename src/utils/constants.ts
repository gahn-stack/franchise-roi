import type { InvestmentInputs } from '@/models/Investment';
import type { RevenueInputs } from '@/models/Revenue';

export const DEFAULT_INVESTMENT: InvestmentInputs = {
  rentMonthly: 3500,
  renovation: 80000,
  equipment: 45000,
  marketingLaunch: 8000,
  staffCount: 3,
  staffCostMonthly: 2800,
  insuranceMiscMonthly: 800,
  franchiseFee: 25000,
};

export const INVESTMENT_RANGES: Record<
  keyof InvestmentInputs,
  { min: number; max: number; step: number }
> = {
  rentMonthly: { min: 1000, max: 10000, step: 100 },
  renovation: { min: 20000, max: 200000, step: 5000 },
  equipment: { min: 10000, max: 100000, step: 5000 },
  marketingLaunch: { min: 2000, max: 25000, step: 500 },
  staffCount: { min: 1, max: 8, step: 1 },
  staffCostMonthly: { min: 1800, max: 4500, step: 100 },
  insuranceMiscMonthly: { min: 200, max: 2000, step: 50 },
  franchiseFee: { min: 15000, max: 50000, step: 1000 },
};

export const DEFAULT_REVENUE: RevenueInputs = {
  visitorsPerMonth: 150,
  averageTicket: 89,
  occupancyRateYear1: 40,
  occupancyRateYear2: 60,
  occupancyRateYear3: 75,
  monthlyGrowthRate: 3,
  fbUpliftPercent: 15,
};

export const REVENUE_RANGES: Record<
  keyof RevenueInputs,
  { min: number; max: number; step: number }
> = {
  visitorsPerMonth: { min: 50, max: 500, step: 5 },
  averageTicket: { min: 49, max: 199, step: 1 },
  occupancyRateYear1: { min: 10, max: 80, step: 1 },
  occupancyRateYear2: { min: 20, max: 95, step: 1 },
  occupancyRateYear3: { min: 30, max: 100, step: 1 },
  monthlyGrowthRate: { min: 0, max: 10, step: 0.5 },
  fbUpliftPercent: { min: 0, max: 40, step: 1 },
};

export const COMPETITOR_RADIUS_KM = 30;
