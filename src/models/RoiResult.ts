export interface MonthlyProjection {
  month: number;
  revenue: number;
  costs: number;
  profit: number;
  cumulativeProfit: number;
}

export interface RoiMetrics {
  totalInvestment: number;
  monthlyFixedCosts: number;
  monthlyRevenueYear1Avg: number;
  monthlyProfitYear1Avg: number;
  breakEvenMonth: number | null;
  paybackPeriodMonths: number | null;
  threeYearNetProfit: number;
  threeYearROI: number;
  annualROI: number;
}
