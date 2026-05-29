export type FilingStatus = "single" | "married" | "hoh";

export interface TaxInput {
  grossEarnings: number;
  miles: number;
  otherExpenses: number;
  filingStatus: FilingStatus;
  stateRate: number; // as decimal e.g. 0.05
  quarterNumber: 1 | 2 | 3 | 4;
}

export interface TaxResult {
  netSEIncome: number;
  mileageDeduction: number;
  totalDeductions: number;
  seTax: number;
  seDeduction: number;
  federalIncomeTax: number;
  stateTax: number;
  totalAnnualTax: number;
  quarterlyPayment: number;
  effectiveRate: number;
  nextDueDate: string;
  nextDueLabel: string;
}

// 2025 federal tax brackets
const BRACKETS: Record<FilingStatus, { limit: number; rate: number }[]> = {
  single: [
    { limit: 11925, rate: 0.10 },
    { limit: 48475, rate: 0.12 },
    { limit: 103350, rate: 0.22 },
    { limit: 197300, rate: 0.24 },
    { limit: 250525, rate: 0.32 },
    { limit: 626350, rate: 0.35 },
    { limit: Infinity, rate: 0.37 },
  ],
  married: [
    { limit: 23850, rate: 0.10 },
    { limit: 96950, rate: 0.12 },
    { limit: 206700, rate: 0.22 },
    { limit: 394600, rate: 0.24 },
    { limit: 501050, rate: 0.32 },
    { limit: 751600, rate: 0.35 },
    { limit: Infinity, rate: 0.37 },
  ],
  hoh: [
    { limit: 17000, rate: 0.10 },
    { limit: 64850, rate: 0.12 },
    { limit: 103350, rate: 0.22 },
    { limit: 197300, rate: 0.24 },
    { limit: 250500, rate: 0.32 },
    { limit: 626350, rate: 0.35 },
    { limit: Infinity, rate: 0.37 },
  ],
};

const STANDARD_DEDUCTION: Record<FilingStatus, number> = {
  single: 15000,
  married: 30000,
  hoh: 22500,
};

const MILEAGE_RATE = 0.70; // 2025 IRS standard mileage rate

const QUARTERLY_DUE_DATES = [
  { label: "Q1 — Due April 15, 2026", date: "April 15, 2026" },
  { label: "Q2 — Due June 16, 2026", date: "June 16, 2026" },
  { label: "Q3 — Due September 15, 2026", date: "September 15, 2026" },
  { label: "Q4 — Due January 15, 2027", date: "January 15, 2027" },
];

function calcFederalTax(taxableIncome: number, status: FilingStatus): number {
  if (taxableIncome <= 0) return 0;
  const brackets = BRACKETS[status];
  let tax = 0;
  let prev = 0;
  for (const bracket of brackets) {
    if (taxableIncome <= prev) break;
    const taxable = Math.min(taxableIncome, bracket.limit) - prev;
    tax += taxable * bracket.rate;
    prev = bracket.limit;
  }
  return tax;
}

export function calculateTax(input: TaxInput): TaxResult {
  const mileageDeduction = input.miles * MILEAGE_RATE;
  const totalDeductions = mileageDeduction + input.otherExpenses;
  const netSEIncome = Math.max(0, input.grossEarnings - totalDeductions);

  // Self-employment tax (15.3% on 92.35% of net SE income)
  const seTaxBase = netSEIncome * 0.9235;
  const seTax = seTaxBase * 0.153;

  // Half of SE tax is deductible
  const seDeduction = seTax / 2;

  // Federal taxable income
  const federalTaxableIncome = Math.max(
    0,
    netSEIncome - seDeduction - STANDARD_DEDUCTION[input.filingStatus]
  );
  const federalIncomeTax = calcFederalTax(federalTaxableIncome, input.filingStatus);

  // State income tax
  const stateTax = netSEIncome * input.stateRate;

  const totalAnnualTax = seTax + federalIncomeTax + stateTax;
  const quarterlyPayment = totalAnnualTax / 4;
  const effectiveRate = netSEIncome > 0 ? totalAnnualTax / netSEIncome : 0;

  const dueInfo = QUARTERLY_DUE_DATES[input.quarterNumber - 1];

  return {
    netSEIncome,
    mileageDeduction,
    totalDeductions,
    seTax,
    seDeduction,
    federalIncomeTax,
    stateTax,
    totalAnnualTax,
    quarterlyPayment,
    effectiveRate,
    nextDueDate: dueInfo.date,
    nextDueLabel: dueInfo.label,
  };
}

// Approximate state income tax rates (top marginal or flat rate)
export const STATE_RATES: { name: string; abbr: string; rate: number }[] = [
  { name: "Alabama", abbr: "AL", rate: 0.05 },
  { name: "Alaska", abbr: "AK", rate: 0 },
  { name: "Arizona", abbr: "AZ", rate: 0.025 },
  { name: "Arkansas", abbr: "AR", rate: 0.044 },
  { name: "California", abbr: "CA", rate: 0.093 },
  { name: "Colorado", abbr: "CO", rate: 0.044 },
  { name: "Connecticut", abbr: "CT", rate: 0.065 },
  { name: "Delaware", abbr: "DE", rate: 0.066 },
  { name: "Florida", abbr: "FL", rate: 0 },
  { name: "Georgia", abbr: "GA", rate: 0.055 },
  { name: "Hawaii", abbr: "HI", rate: 0.11 },
  { name: "Idaho", abbr: "ID", rate: 0.058 },
  { name: "Illinois", abbr: "IL", rate: 0.0495 },
  { name: "Indiana", abbr: "IN", rate: 0.0305 },
  { name: "Iowa", abbr: "IA", rate: 0.057 },
  { name: "Kansas", abbr: "KS", rate: 0.057 },
  { name: "Kentucky", abbr: "KY", rate: 0.04 },
  { name: "Louisiana", abbr: "LA", rate: 0.03 },
  { name: "Maine", abbr: "ME", rate: 0.0715 },
  { name: "Maryland", abbr: "MD", rate: 0.0575 },
  { name: "Massachusetts", abbr: "MA", rate: 0.05 },
  { name: "Michigan", abbr: "MI", rate: 0.0425 },
  { name: "Minnesota", abbr: "MN", rate: 0.0985 },
  { name: "Mississippi", abbr: "MS", rate: 0.047 },
  { name: "Missouri", abbr: "MO", rate: 0.048 },
  { name: "Montana", abbr: "MT", rate: 0.059 },
  { name: "Nebraska", abbr: "NE", rate: 0.0664 },
  { name: "Nevada", abbr: "NV", rate: 0 },
  { name: "New Hampshire", abbr: "NH", rate: 0 },
  { name: "New Jersey", abbr: "NJ", rate: 0.0897 },
  { name: "New Mexico", abbr: "NM", rate: 0.059 },
  { name: "New York", abbr: "NY", rate: 0.0685 },
  { name: "North Carolina", abbr: "NC", rate: 0.045 },
  { name: "North Dakota", abbr: "ND", rate: 0.025 },
  { name: "Ohio", abbr: "OH", rate: 0.035 },
  { name: "Oklahoma", abbr: "OK", rate: 0.0475 },
  { name: "Oregon", abbr: "OR", rate: 0.099 },
  { name: "Pennsylvania", abbr: "PA", rate: 0.0307 },
  { name: "Rhode Island", abbr: "RI", rate: 0.0599 },
  { name: "South Carolina", abbr: "SC", rate: 0.064 },
  { name: "South Dakota", abbr: "SD", rate: 0 },
  { name: "Tennessee", abbr: "TN", rate: 0 },
  { name: "Texas", abbr: "TX", rate: 0 },
  { name: "Utah", abbr: "UT", rate: 0.0465 },
  { name: "Vermont", abbr: "VT", rate: 0.0875 },
  { name: "Virginia", abbr: "VA", rate: 0.0575 },
  { name: "Washington", abbr: "WA", rate: 0 },
  { name: "West Virginia", abbr: "WV", rate: 0.065 },
  { name: "Wisconsin", abbr: "WI", rate: 0.0765 },
  { name: "Wyoming", abbr: "WY", rate: 0 },
  { name: "Washington D.C.", abbr: "DC", rate: 0.0895 },
];
