export interface Transaction {
  row: number;
  date: string;
  expense: string;
  amount: number;
  category: string;
  card: string;
  notes: string;
  tentative?: boolean;
}

export interface TransactionInput {
  date: string;
  expense: string;
  amount: number;
  category: string;
  card: string;
  notes: string;
  updateExisting?: boolean;
  tentative?: boolean;
}

export interface SummaryCard {
  label: string;
  categories: string[];
}

export interface MonthSummary {
  total: number;
  cards: { label: string; amount: number; count: number }[];
}

export interface CategoryBreakdown {
  category: string;
  amount: number;
}

export interface CardBreakdown {
  card: string;
  amount: number;
}

export interface MonthlyData {
  title: string;
  transactions: Transaction[];
  summary: MonthSummary;
  categories: CategoryBreakdown[];
  cards: CardBreakdown[];
  income: IncomeSource[];
  totalIncome: number;
}

export interface AnnualRow {
  category: string;
  months: (number | null)[];
  average: number | null;
  total: number | null;
  percentage: number | null;
}

export interface MonthAllocation {
  label: string;
  amount: number;
}

export interface AnnualData {
  year: number;
  rows: AnnualRow[];
  totals: {
    months: (number | null)[];
    average: number | null;
    total: number | null;
  };
  totalIncome: number;
  totalEsppIncome: number;
  totalRsuIncome: number;
  totalIncomeWithoutEquity: number;
  totalSavings: number;
  monthIncome: Record<number, number>;
  monthIncomeWithoutEquity: Record<number, number>;
  monthAllocations: Record<number, MonthAllocation[]>;
  monthSheetTitles: Record<number, string>;
}

export interface SheetInfo {
  sheetId: number;
  title: string;
  type: "monthly" | "annual" | "vacation" | "settings" | "other";
  monthIndex?: number;
  year?: number;
}

export interface CategoryItem {
  name: string;
  color: string;
}

export interface RecurringExpense {
  name: string;
  amount: number;
  category: string;
  card: string;
  keywords: string;
  tentative?: boolean;
}

export interface CategoryMapping {
  expenseName: string;
  category: string;
}

export interface ExpenseRenameRule {
  keywords: string; // pipe-separated keywords, e.g. "שופרסל|רמי לוי|סופר"
  targetName: string; // renamed expense, e.g. "סופרמרקט"
}

export interface CardLastFourMapping {
  card: string;
  lastFour: string;
}

export interface IncomeSource {
  name: string;
  amount: number;
}

export interface AppConfig {
  monthlyCategories: CategoryItem[];
  vacationCategories: CategoryItem[];
  cardsEinor: string[];
  cardsZiv: string[];
  cardsShared: string[];
  summaryCards: SummaryCard[];
  recurringExpenses: RecurringExpense[];
  categoryMappings: CategoryMapping[];
  expenseRenameRules: ExpenseRenameRule[];
  cardLastFourMappings: CardLastFourMapping[];
  incomeSources: IncomeSource[];
  annualGoals: Record<string, number>;
  irregularExpenseCategoriesByYear: Record<string, string[]>;
}

export interface VacationMonthRow {
  vacationName: string;
  vacationSheetTitle: string;
  vacationSheetId: number;
  amount: number;
}

export interface VacationData {
  title: string;
  transactions: Transaction[];
  total: number;
  totalWithoutFlights: number;
  countWithoutFlights: number;
  categories: CategoryBreakdown[];
  monthBreakdown: { month: string; amount: number }[];
}

export interface YearGroup {
  year: number;
  fullYear: number;
  months: SheetInfo[];
  vacations: SheetInfo[];
  hasAnnual: boolean;
}

// ── Stock types ──

export type TransactionType = "קניה" | "מכירה";
export type InvestmentTerm = "קצר" | "בינוני" | "ארוך" | "לימבו";
export type StockCurrency = "ILS" | "USD";
export type PriceSource = "funder" | "yahoo" | "manual";

export interface StockDefinition {
  symbol: string;
  displayName: string;
  source: PriceSource;
  currency: StockCurrency;
  label: string;
}

export interface StockTransaction {
  row: number;
  date: string;
  type: TransactionType;
  symbol: string;
  quantity: number;
  pricePerUnitILS: number;
  currency: StockCurrency;
  term: InvestmentTerm;
  bank: string;
  purchaseFee: number;
  notes: string;
}

export interface StockGoal {
  term: InvestmentTerm;
  label: string;
  targetAmount: number;
}

export interface BrokerConfig {
  name: string;
  managementFeePercent: number;
  purchaseFeePercent: number;
}

export interface LabelAllocation {
  label: string;
  targetPercent: number;
  selectedStock?: string;
  color?: string;
}

export interface StockConfig {
  stocks: StockDefinition[];
  goals: StockGoal[];
  brokers: BrokerConfig[];
  labelAllocations: LabelAllocation[];
  /** Cached annual TWR by year, for completed calendar years. year → returnPercent */
  savedYearReturns: Record<number, number>;
}

export interface StockHolding {
  symbol: string;
  displayName: string;
  term: InvestmentTerm;
  totalShares: number;
  avgCostPerShareILS: number;
  totalInvestedILS: number;
  totalSoldILS: number;
  totalPurchaseFee: number;
  currentPriceILS: number;
  currentPriceRaw: number;
  /** True when live providers failed and the last purchase price is displayed. */
  priceIsFallback: boolean;
  /** Price per share in ILS at the start of the current year. */
  ytdStartPriceILS: number | null;
  /** Opening value plus the actual cost of purchases made this year. */
  ytdBasisILS: number | null;
  /** Current value + YTD sale proceeds - YTD basis. */
  ytdProfitLossILS: number | null;
  currentValueILS: number;
  profitLoss: number;
  profitLossPercent: number;
  ytdChangePercent: number | null;
  bank: string;
  currency: StockCurrency;
  label: string;
  transactions: StockTransaction[];
}

export interface StockTermGroup {
  term: InvestmentTerm;
  holdings: StockHolding[];
  totalValueILS: number;
  totalInvestedILS: number;
  profitLoss: number;
  profitLossPercent: number;
  allocationPercent: number;
  ytdProfitLossILS: number;
  ytdBasisILS: number;
  ytdChangePercent: number | null;
  goals: StockGoal[];
}

// ── NVIDIA Compensation types ──

export interface RsuVest {
  row: number;
  grantDate: string;
  totalSharesInGrant: number;
  vestDate: string;
  shares: number;
  vestPriceUsd: number | null;
  notes: string;
  grantName: string;
  sold: boolean;
}

export interface RsuGrant {
  grantDate: string;
  grantName: string;
  totalShares: number;
  vests: RsuVest[];
  vestedShares: number;
  unvestedShares: number;
}

export interface NvidiaPortfolioSummary {
  unvestedValueIls: number;
  vestedValueIls: number;
  holdableValueIls: number;
  totalValueIls: number;
  estimatedTaxIfSoldToday: number;
}

export interface NvidiaCompensationData {
  grants: RsuGrant[];
  currentNvdaPriceUsd: number;
  usdToIls: number;
  usdToIlsError: boolean;
  summary: NvidiaPortfolioSummary;
  grossSoFar: number;
  monthlySalary: number;
  esppMonthlyContribution: number;
  esppPurchasePrice: number;
  lastUpdated: string;
}

// ── Pension types ──

export type PensionFundType = "פנסיה" | "קרן השתלמות";
export type PensionOwner = "עינור" | "זיו";

export interface PensionFund {
  row: number;
  owner: PensionOwner;
  name: string;
  type: PensionFundType;
  track: string;
  balance: number;
  lastUpdated: string;
  company: string;
}

export interface PensionData {
  funds: PensionFund[];
}

export type ChartRange = "1M" | "6M" | "YTD" | "1Y" | "Max";

export interface PortfolioHistoryPoint {
  date: string; // YYYY-MM-DD
  value: number; // portfolio value in ILS
  invested: number; // cumulative net contributions (buys minus sales) in ILS
}

export interface PortfolioPeriodPerformance {
  label: string;
  startDate: string;
  endDate: string;
  openingValueILS: number | null;
  purchasesILS: number | null;
  salesILS: number | null;
  closingValueILS: number | null;
  profitLossILS: number | null;
  basisILS: number | null;
  returnPercent: number | null;
  missingSymbols: string[];
}

export type AnnualPerformanceStatus =
  | "draft"
  | "final"
  | "needs_recalculation";

export interface AnnualPortfolioPerformance
  extends PortfolioPeriodPerformance {
  year: number;
  scope: InvestmentTerm | "all";
  status: AnnualPerformanceStatus;
  transactionFingerprint: string;
  calculatedAt: string;
}

export interface PortfolioReturns {
  periods: PortfolioPeriodPerformance[];
  annual: AnnualPortfolioPerformance[];
}

export interface StockYearEndPrices {
  /** Prices in each instrument's quote currency. */
  prices: Map<string, number>;
  usdToIls: number | null;
}

export interface StockPortfolioTotals {
  totalValueILS: number;
  totalInvestedILS: number;
  totalProfitLoss: number;
  totalProfitLossPercent: number;
  estimatedCapitalGainsTax: number;
  ytdProfitLossILS: number;
  ytdBasisILS: number;
  ytdChangePercent: number | null;
}

export interface CurrencyExposure {
  usd: { amountILS: number; percent: number };
  ils: { amountILS: number; percent: number };
}

export interface StockDashboardData {
  holdings: StockHolding[];
  byTerm: StockTermGroup[];
  totals: StockPortfolioTotals;
  currencyExposure: CurrencyExposure;
  usdToIls: number;
  usdToIlsError: boolean;
  /** Live price in ILS for every configured stock symbol */
  priceBySymbolILS: Record<string, number>;
  lastUpdated: string;
}
