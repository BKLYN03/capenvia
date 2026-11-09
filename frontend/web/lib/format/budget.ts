// Indicative EUR per unit of local currency; not live exchange rates.
// Keep aligned with BudgetFitService.eurRate; guarded by the currency regression test.
const EUR_CONVERSION_RATES: Record<string, number> = {
  EUR: 1,
  CAD: 0.68,
  JPY: 0.0062,
  MAD: 0.092,
  ISK: 0.0067,
  GBP: 1.17,
  CHF: 1.05,
  DKK: 0.13,
  THB: 0.025,
  VND: 0.000037,
  KRW: 0.00067,
  IDR: 0.000056,
  ZAR: 0.050,
  TZS: 0.00034,
  TRY: 0.029,
  JOD: 1.30,
  MXN: 0.050,
  ARS: 0.0010,
  USD: 0.92,
  COP: 0.00023,
  AUD: 0.6,
  CZK: 0.04,
  NOK: 0.086,
  TWD: 0.028,
  SGD: 0.68,
  MYR: 0.2,
  LAK: 0.000043,
  EGP: 0.018,
  OMR: 2.39,
  ILS: 0.25,
  AED: 0.25,
  PEN: 0.25,
  BRL: 0.16,
  CLP: 0.00088,
  NZD: 0.55,
};

const BUDGET_LEVEL_LABELS: Record<string, string> = {
  low: "Budget doux",
  medium: "Budget modéré",
  high: "Budget confort",
  premium: "Budget premium",
};

export function formatMoney(amount: number, currencyCode: string) {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: currencyCode,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatBudgetLabel(budgetLevel: string | null) {
  if (!budgetLevel) {
    return "Budget à préciser";
  }

  return BUDGET_LEVEL_LABELS[budgetLevel] ?? budgetLevel;
}

export function convertToEuro(
  amount: number | null,
  currencyCode: string | null
) {
  if (amount === null || !currencyCode) {
    return null;
  }

  const conversionRate = EUR_CONVERSION_RATES[currencyCode];

  if (!conversionRate) {
    return null;
  }

  return amount * conversionRate;
}

export function formatApproxEuroAmount(
  amount: number | null,
  currencyCode: string | null
) {
  if (amount === null || !currencyCode || currencyCode === "EUR") {
    return null;
  }

  const eurAmount = convertToEuro(amount, currencyCode);

  if (eurAmount === null) {
    return null;
  }

  return `≈ ${formatMoney(eurAmount, "EUR")}`;
}

export function formatApproxEuroRange(
  minAmount: number | null,
  maxAmount: number | null,
  currencyCode: string | null
) {
  if (!currencyCode || currencyCode === "EUR") {
    return null;
  }

  const minEur = convertToEuro(minAmount, currencyCode);
  const maxEur = convertToEuro(maxAmount, currencyCode);

  if (minEur !== null && maxEur !== null) {
    return `≈ ${formatMoney(minEur, "EUR")} - ${formatMoney(maxEur, "EUR")}`;
  }

  if (minEur !== null) {
    return `≈ à partir de ${formatMoney(minEur, "EUR")}`;
  }

  if (maxEur !== null) {
    return `≈ jusqu'à ${formatMoney(maxEur, "EUR")}`;
  }

  return null;
}

export function formatDailyBudget(
  averageDailyCost: number | null,
  currencyCode: string | null,
  budgetLevel: string | null
) {
  if (!averageDailyCost || !currencyCode) {
    return formatBudgetLabel(budgetLevel);
  }

  const localAmount = formatMoney(averageDailyCost, currencyCode);

  if (currencyCode === "EUR") {
    return `${localAmount}/jour`;
  }

  const eurAmount = formatApproxEuroAmount(averageDailyCost, currencyCode);

  if (!eurAmount) {
    return `${localAmount}/jour`;
  }

  return `${localAmount}/jour · env. ${eurAmount.replace("≈ ", "")}/jour`;
}

export function formatDailyBudgetExcludingTransport(
  averageDailyCost: number | null,
  currencyCode: string | null,
  budgetLevel: string | null
) {
  const dailyBudget = formatDailyBudget(
    averageDailyCost,
    currencyCode,
    budgetLevel
  );

  if (dailyBudget === formatBudgetLabel(budgetLevel)) {
    return dailyBudget;
  }

  return `${dailyBudget} · hors transport international`;
}
