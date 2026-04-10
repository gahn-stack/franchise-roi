import type { InvestmentInputs } from '@/models/Investment';
import type { RevenueInputs } from '@/models/Revenue';

const INVESTMENT_KEYS: ReadonlyArray<keyof InvestmentInputs> = [
  'rentMonthly',
  'renovation',
  'equipment',
  'marketingLaunch',
  'staffCount',
  'staffCostMonthly',
  'insuranceMiscMonthly',
  'franchiseFee',
];

const REVENUE_KEYS: ReadonlyArray<keyof RevenueInputs> = [
  'visitorsPerMonth',
  'averageTicket',
  'occupancyRateYear1',
  'occupancyRateYear2',
  'occupancyRateYear3',
  'monthlyGrowthRate',
  'fbUpliftPercent',
];

function toBase64Url(json: string): string {
  return btoa(json).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(encoded: string): string {
  let base64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
  const pad = base64.length % 4;
  if (pad === 2) base64 += '==';
  else if (pad === 3) base64 += '=';
  return atob(base64);
}

function isValidInvestment(obj: unknown): obj is InvestmentInputs {
  if (typeof obj !== 'object' || obj === null) return false;
  for (const key of INVESTMENT_KEYS) {
    if (typeof (obj as Record<string, unknown>)[key] !== 'number') return false;
  }
  return true;
}

function isValidRevenue(obj: unknown): obj is RevenueInputs {
  if (typeof obj !== 'object' || obj === null) return false;
  for (const key of REVENUE_KEYS) {
    if (typeof (obj as Record<string, unknown>)[key] !== 'number') return false;
  }
  return true;
}

export function encodeShareUrl(
  investment: InvestmentInputs,
  revenue: RevenueInputs,
  cityId?: string,
): string {
  const payload: Record<string, unknown> = { i: investment, r: revenue };
  if (cityId) payload.c = cityId;
  const json = JSON.stringify(payload);
  const config = toBase64Url(json);
  const base = `${window.location.origin}/calculator`;
  return `${base}?config=${config}`;
}

export function decodeShareUrl(): {
  investment: InvestmentInputs | null;
  revenue: RevenueInputs | null;
  cityId: string | null;
} {
  const params = new URLSearchParams(window.location.search);
  const config = params.get('config');
  if (!config) return { investment: null, revenue: null, cityId: null };

  try {
    const json = fromBase64Url(config);
    const parsed = JSON.parse(json);
    return {
      investment: isValidInvestment(parsed.i) ? parsed.i : null,
      revenue: isValidRevenue(parsed.r) ? parsed.r : null,
      cityId: typeof parsed.c === 'string' ? parsed.c : null,
    };
  } catch {
    return { investment: null, revenue: null, cityId: null };
  }
}

export async function copyShareUrl(
  investment: InvestmentInputs,
  revenue: RevenueInputs,
  cityId?: string,
): Promise<boolean> {
  const url = encodeShareUrl(investment, revenue, cityId);
  try {
    await navigator.clipboard.writeText(url);
    return true;
  } catch {
    const textarea = document.createElement('textarea');
    textarea.value = url;
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    let success = false;
    try {
      success = document.execCommand('copy');
    } finally {
      document.body.removeChild(textarea);
    }
    return success;
  }
}

export function useShareUrl() {
  return { encodeShareUrl, decodeShareUrl, copyShareUrl };
}
