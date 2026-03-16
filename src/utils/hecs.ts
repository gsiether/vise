/**
 * HECS-HELP repayment thresholds and rates (2024-25 FY)
 * Source: ATO - https://www.ato.gov.au/tax-rates-and-codes/study-and-training-support-loans-rates-and-repayment-thresholds
 *
 * 2024-25: Threshold $54,435
 * 2025-26: Threshold $67,000 (new marginal system)
 * Using 2024-25 for wider applicability.
 */

const THRESHOLD_2024_25 = 54435;
const THRESHOLD_2025_26 = 67000;

export const HECS_THRESHOLD = THRESHOLD_2024_25;

// 2024-25 repayment rates: [income floor, rate]
const RATES_2024_25: [number, number][] = [
  [0, 0],
  [54435, 0.01],
  [62851, 0.02],
  [66621, 0.025],
  [70619, 0.03],
  [74856, 0.035],
  [79347, 0.04],
  [84108, 0.045],
  [89155, 0.05],
  [94504, 0.055],
  [100175, 0.06],
  [106186, 0.065],
  [112557, 0.07],
  [119310, 0.075],
  [126468, 0.08],
  [134057, 0.085],
  [142101, 0.09],
  [150627, 0.095],
  [159664, 0.1],
];

export function getHecsRepaymentRate(income: number): number {
  if (income < HECS_THRESHOLD) return 0;
  for (let i = RATES_2024_25.length - 1; i >= 0; i--) {
    if (income >= RATES_2024_25[i][0]) return RATES_2024_25[i][1];
  }
  return 0;
}

export function getHecsAnnualRepayment(income: number): number {
  const rate = getHecsRepaymentRate(income);
  return Math.round(income * rate);
}

export function getHecsMonthlyRepayment(income: number): number {
  return Math.round(getHecsAnnualRepayment(income) / 12);
}

export function isAboveRepaymentThreshold(income: number): boolean {
  return income >= HECS_THRESHOLD;
}

export function estimateHecsPayoffYears(
  debt: number,
  annualIncome: number
): number {
  const annualRepayment = getHecsAnnualRepayment(annualIncome);
  if (annualRepayment <= 0) return 999; // Never pay off at current income
  return Math.ceil(debt / annualRepayment);
}
