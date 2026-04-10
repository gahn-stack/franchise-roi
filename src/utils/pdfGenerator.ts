import type { InvestmentInputs } from '@/models/Investment';
import type { RevenueInputs } from '@/models/Revenue';
import type { MonthlyProjection, RoiMetrics } from '@/models/RoiResult';

/* eslint-disable @typescript-eslint/no-explicit-any -- jsPDF dynamic imports require flexible typing */

export interface PdfGeneratorOptions {
  metrics: RoiMetrics;
  projections: MonthlyProjection[];
  investment: InvestmentInputs;
  revenue: RevenueInputs;
  breakEvenChartCanvas: HTMLCanvasElement | null;
  revenueChartCanvas: HTMLCanvasElement | null;
  locale: 'de' | 'en';
  cityName?: string;
}

function fmtCurrency(value: number, locale: 'de' | 'en'): string {
  const formatted = value.toLocaleString(locale === 'de' ? 'de-DE' : 'en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
  return locale === 'de' ? `${formatted} €` : `€ ${formatted}`;
}

function fmtMonth(value: number | null, locale: 'de' | 'en'): string {
  if (value === null) return locale === 'de' ? 'Nicht in 3 J.' : 'Not in 3 yrs';
  return locale === 'de' ? `Monat ${value}` : `Month ${value}`;
}

export async function generatePdfReport(options: PdfGeneratorOptions): Promise<void> {
  const {
    metrics,
    projections,
    investment,
    breakEvenChartCanvas,
    revenueChartCanvas,
    locale,
    cityName,
  } = options;

  // Lazy-load jsPDF and autotable
  const jspdfModule = await import('jspdf');
  const JsPDF = jspdfModule.default ?? jspdfModule.jsPDF;
  const autotableModule = await import('jspdf-autotable');
  const autoTableFn = autotableModule.default ?? autotableModule.autoTable;

  const doc = new JsPDF({ unit: 'mm', format: 'a4' });

  function table(_options: unknown) {
    autoTableFn(doc, _options as any);
  }

  // Header (40mm height, MySpa navy)
  doc.setFillColor(28, 43, 110);
  doc.rect(0, 0, 210, 40, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(24);
  doc.text('MySpa', 15, 26);
  doc.setFontSize(12);
  doc.text('Franchise ROI Report', 15, 34);
  if (cityName) {
    doc.setFontSize(10);
    doc.text(cityName, 110, 26);
  }
  const dateStr = new Date().toLocaleDateString(locale === 'de' ? 'de-DE' : 'en-US', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  doc.setFontSize(12);
  doc.text(dateStr, 170, 26);

  // Executive Summary labels
  const labels =
    locale === 'de'
      ? [
          'Gesamtinvestition',
          'Monatl. Fixkosten',
          'Ø Umsatz Y1/Mon',
          'Ø Gewinn Y1/Mon',
          'Break-Even',
          'Amortisation',
          '3-J. Nettogewinn',
          '3-J. ROI',
        ]
      : [
          'Total Investment',
          'Monthly Fixed Costs',
          'Avg Revenue Y1/Mo',
          'Avg Profit Y1/Mo',
          'Break-Even',
          'Payback Period',
          '3-Yr Net Profit',
          '3-Yr ROI',
        ];
  const m = metrics;
  const values = [
    fmtCurrency(m.totalInvestment, locale),
    fmtCurrency(m.monthlyFixedCosts, locale),
    fmtCurrency(m.monthlyRevenueYear1Avg, locale),
    fmtCurrency(m.monthlyProfitYear1Avg, locale),
    fmtMonth(m.breakEvenMonth, locale),
    fmtMonth(m.paybackPeriodMonths, locale),
    fmtCurrency(m.threeYearNetProfit, locale),
    `${m.threeYearROI} %`,
  ];
  table({
    startY: 50,
    head: [[locale === 'de' ? 'Kennzahl' : 'Metric', locale === 'de' ? 'Wert' : 'Value']],
    body: labels.map((label, i) => [label, values[i]]),
    theme: 'grid',
    styles: { fontSize: 10 },
    headStyles: { fillColor: [28, 43, 110] },
  });

  // Investment Breakdown Table
  const investmentLabel = locale === 'de' ? 'Investitionsaufschlüsselung' : 'Investment Breakdown';
  doc.setFontSize(13);
  doc.setTextColor(28, 43, 110);
  doc.text(investmentLabel, 15, (doc as any).lastAutoTable.finalY + 12);

  const items: Array<[string, string]> = [
    [
      locale === 'de' ? 'Renovierung & Umbau' : 'Renovation & Conversion',
      fmtCurrency(investment.renovation, locale),
    ],
    [
      locale === 'de' ? 'Ausstattung & Möblierung' : 'Equipment & Furnishing',
      fmtCurrency(investment.equipment, locale),
    ],
    [
      locale === 'de' ? 'Marketing-Eröffnungsbudget' : 'Marketing Launch Budget',
      fmtCurrency(investment.marketingLaunch, locale),
    ],
    [
      locale === 'de' ? 'Franchisegebühr' : 'Franchise Fee',
      fmtCurrency(investment.franchiseFee, locale),
    ],
    [
      locale === 'de' ? 'Monatliche Miete' : 'Monthly Rent',
      fmtCurrency(investment.rentMonthly, locale),
    ],
    [
      locale === 'de' ? 'Monatliche Personalkosten' : 'Monthly Staff Costs',
      fmtCurrency(investment.staffCostMonthly * investment.staffCount, locale),
    ],
    [
      locale === 'de' ? 'Versicherung & Sonstiges' : 'Insurance & Misc',
      fmtCurrency(investment.insuranceMiscMonthly, locale),
    ],
  ];
  table({
    startY: (doc as any).lastAutoTable.finalY + 16,
    head: [[locale === 'de' ? 'Position' : 'Item', locale === 'de' ? 'Betrag' : 'Amount']],
    body: items,
    theme: 'grid',
    styles: { fontSize: 10 },
    headStyles: { fillColor: [28, 43, 110] },
  });

  // Revenue Projections Table (3 years)
  const revLabel = locale === 'de' ? 'Umsatzprognosen' : 'Revenue Projections';
  doc.setFontSize(13);
  doc.setTextColor(28, 43, 110);
  doc.text(revLabel, 15, (doc as any).lastAutoTable.finalY + 12);

  const yearly = [
    { revenue: 0, costs: 0, profit: 0 },
    { revenue: 0, costs: 0, profit: 0 },
    { revenue: 0, costs: 0, profit: 0 },
  ];
  for (const p of projections) {
    const yearIdx = Math.ceil(p.month / 12) - 1;
    if (yearIdx >= 0 && yearIdx < 3) {
      yearly[yearIdx].revenue += p.revenue;
      yearly[yearIdx].costs += p.costs;
      yearly[yearIdx].profit += p.profit;
    }
  }
  table({
    startY: (doc as any).lastAutoTable.finalY + 16,
    head: [
      locale === 'de'
        ? ['Jahr', 'Umsatz', 'Kosten', 'Gewinn']
        : ['Year', 'Revenue', 'Costs', 'Profit'],
    ],
    body: yearly.map((yr, i) => [
      locale === 'de' ? `Jahr ${i + 1}` : `Year ${i + 1}`,
      fmtCurrency(Math.round(yr.revenue), locale),
      fmtCurrency(Math.round(yr.costs), locale),
      fmtCurrency(Math.round(yr.profit), locale),
    ]),
    theme: 'grid',
    styles: { fontSize: 10 },
    headStyles: { fillColor: [28, 43, 110] },
  });

  // Charts: render as a multi-page layout with proper flow control
  // We render each chart in its own section. If space on the current page is insufficient,
  // a new page is added. We also add a final disclaimer + CTA on the last page.
  // Root assumptions: we have two canvases provided: breakEvenChartCanvas and revenueChartCanvas.
  // If they exist, convert to images and place them with section titles.

  const isGermanLocale = (locale ?? 'en').toString().toLowerCase().startsWith('de');

  // Determine starting Y after the revenue table
  let currentY = (doc as any).lastAutoTable?.finalY ?? 190;
  const _pageHeight = doc.internal.pageSize.getHeight ? doc.internal.pageSize.getHeight() : 297;
  const pageBottomY = 270; // keep some bottom margin for disclaimer/CTA

  // Section title
  const sectionTitle = isGermanLocale ? 'Diagramme' : 'Charts';
  if (currentY + 6 > pageBottomY) {
    doc.addPage();
    currentY = 20;
  } else {
    currentY += 8;
  }
  doc.setFontSize(13);
  doc.setTextColor(28, 43, 110);
  doc.text(sectionTitle, 15, currentY);
  currentY += 8;

  const chartTitles = isGermanLocale
    ? ['Break-Even-Analyse', 'Umsatz vs Kosten']
    : ['Break-even analysis', 'Revenue vs Costs'];

  // Helper to render a single chart image with a label
  const renderChart = (canvas: HTMLCanvasElement, title: string, posY: number): number => {
    const imgData = canvas.toDataURL('image/png');
    const printWidth = 180;
    const aspectRatio = canvas.width / canvas.height;
    const imgHeight = printWidth / aspectRatio;
    // If not enough space, add a new page
    let y = posY;
    if (y + imgHeight + 14 > pageBottomY) {
      doc.addPage();
      y = 20;
      // New page: redraw section title on new page
      doc.setFontSize(13);
      doc.setTextColor(28, 43, 110);
      doc.text(sectionTitle, 15, y);
      y += 8;
    }
    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.text(title, 15, y);
    y += 6;
    doc.addImage(imgData, 'PNG', 15, y, printWidth, imgHeight);
    return y + imgHeight;
  };

  if (breakEvenChartCanvas) {
    currentY = renderChart(breakEvenChartCanvas, chartTitles[0], currentY);
  }
  if (revenueChartCanvas) {
    currentY = renderChart(revenueChartCanvas, chartTitles[1], currentY);
  }

  // DISCLAIMER + CTA on the final page
  if (currentY + 30 > pageBottomY) {
    doc.addPage();
    currentY = 20;
  }
  doc.setFontSize(8);
  doc.setTextColor(120, 120, 120);
  const disclaimer =
    locale === 'de'
      ? 'Hinweis: Diese Schätzung basiert auf den eingegebenen Annahmen. Die tatsächlichen Ergebnisse können abweichen. Diese Berechnung ist keine Finanzberatung.'
      : 'Disclaimer: This is an estimate based on your assumptions. Actual results may vary. This calculation does not constitute financial advice.';
  doc.text(disclaimer, 15, currentY, { maxWidth: 180 });
  currentY += 10;

  doc.setTextColor(0, 0, 255);
  doc.setFontSize(12);
  const ctaText = isGermanLocale ? 'Jetzt Franchisepartner werden' : 'Become a Franchise Partner';
  doc.text(ctaText, 15, currentY);
  // Add a clickable link region (works across environments where clickable links may be supported)
  doc.setTextColor(0, 0, 255);
  doc.link(15, currentY - 2, doc.getTextWidth(ctaText), 10, {
    url: 'https://www.myspa.me/franchise/form',
  });
  // Print the URL as plain text below the CTA for reliability
  currentY += 8;
  doc.setTextColor(150, 150, 150);
  doc.setFontSize(9);
  doc.text('https://www.myspa.me/franchise/form', 15, currentY);

  doc.save('myspa-franchise-roi-report.pdf');
}
