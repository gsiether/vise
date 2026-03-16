/**
 * Australian 2024-25 income tax + 2% Medicare levy
 */

export function calculateIncomeTax(income: number): number {
  if (income <= 18200) return 0;
  if (income <= 45000) return (income - 18200) * 0.19;
  if (income <= 120000) return 5092 + (income - 45000) * 0.325;
  if (income <= 180000) return 29467 + (income - 120000) * 0.37;
  return 51667 + (income - 180000) * 0.45;
}

export function calculateMedicareLevy(income: number): number {
  return income * 0.02;
}

export function calculateTotalTax(income: number): number {
  return calculateIncomeTax(income) + calculateMedicareLevy(income);
}

export function calculateTakeHome(income: number, hecsRepayment: number = 0): number {
  const tax = calculateTotalTax(income);
  return income - tax - hecsRepayment;
}
