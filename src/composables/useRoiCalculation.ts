import type { InvestmentInputs } from '@/models/Investment';
import type { RevenueInputs } from '@/models/Revenue';
import type { MonthlyProjection, RoiMetrics } from '@/models/RoiResult';

export function calculateMonthlyProjection(
  investment: InvestmentInputs,
  revenue: RevenueInputs,
): MonthlyProjection[] {
  const monthlyFixedCosts =
    investment.rentMonthly +
    investment.staffCostMonthly * investment.staffCount +
    investment.insuranceMiscMonthly;

  const months: MonthlyProjection[] = [];
  let cumulative = 0;

  for (let m = 0; m < 36; m++) {
    const year = Math.floor(m / 12);
    const occupancyRates = [
      revenue.occupancyRateYear1,
      revenue.occupancyRateYear2,
      revenue.occupancyRateYear3,
    ];
    const occupancy = occupancyRates[year] / 100;
    const growth = (1 + revenue.monthlyGrowthRate / 100) ** m;
    const fbMultiplier = 1 + revenue.fbUpliftPercent / 100;

    const monthRevenue =
      revenue.visitorsPerMonth * revenue.averageTicket * occupancy * growth * fbMultiplier;
    const profit = monthRevenue - monthlyFixedCosts;
    cumulative += profit;

    months.push({
      month: m + 1,
      revenue: Math.round(monthRevenue * 100) / 100,
      costs: Math.round(monthlyFixedCosts * 100) / 100,
      profit: Math.round(profit * 100) / 100,
      cumulativeProfit: Math.round(cumulative * 100) / 100,
    });
  }

  return months;
}

export function calculateBreakEven(projections: MonthlyProjection[]): number | null {
  for (const p of projections) {
    if (p.cumulativeProfit >= 0) {
      return p.month;
    }
  }
  return null;
}

export function calculateAnnualROI(
  projections: MonthlyProjection[],
  totalInvestment: number,
): number {
  if (totalInvestment === 0) return 0;
  const year1Profit = projections.slice(0, 12).reduce((sum, p) => sum + p.profit, 0);
  return (year1Profit / totalInvestment) * 100;
}

export function calculateThreeYearROI(
  projections: MonthlyProjection[],
  totalInvestment: number,
): number {
  if (totalInvestment === 0) return 0;
  const totalProfit = projections[35]?.cumulativeProfit ?? 0;
  return (totalProfit / totalInvestment) * 100;
}

export function calculateRoiMetrics(
  investment: InvestmentInputs,
  revenue: RevenueInputs,
): RoiMetrics {
  const totalInvestment =
    investment.renovation +
    investment.equipment +
    investment.marketingLaunch +
    investment.franchiseFee;

  const monthlyFixedCosts =
    investment.rentMonthly +
    investment.staffCostMonthly * investment.staffCount +
    investment.insuranceMiscMonthly;

  const projections = calculateMonthlyProjection(investment, revenue);
  const breakEvenMonth = calculateBreakEven(projections);

  const year1Revenue = projections.slice(0, 12).reduce((sum, p) => sum + p.revenue, 0);
  const year1Profit = projections.slice(0, 12).reduce((sum, p) => sum + p.profit, 0);

  const monthlyRevenueYear1Avg = year1Revenue / 12;
  const monthlyProfitYear1Avg = year1Profit / 12;

  const threeYearNetProfit = projections[35]?.cumulativeProfit ?? 0;

  const paybackPeriodMonths =
    monthlyProfitYear1Avg > 0 ? Math.ceil(totalInvestment / monthlyProfitYear1Avg) : null;

  return {
    totalInvestment: Math.round(totalInvestment),
    monthlyFixedCosts: Math.round(monthlyFixedCosts),
    monthlyRevenueYear1Avg: Math.round(monthlyRevenueYear1Avg),
    monthlyProfitYear1Avg: Math.round(monthlyProfitYear1Avg),
    breakEvenMonth,
    paybackPeriodMonths,
    threeYearNetProfit: Math.round(threeYearNetProfit),
    threeYearROI: Math.round(calculateThreeYearROI(projections, totalInvestment) * 10) / 10,
    annualROI: Math.round(calculateAnnualROI(projections, totalInvestment) * 10) / 10,
  };
}
