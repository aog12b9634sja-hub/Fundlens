// ─── Core Fund Types ──────────────────────────────────────────────────────────

export interface FundManager {
  initials: string
  name: string
  since: string
}

export interface Holding {
  name: string
  sector: string
  prevPct: number | null
  currPct: number | null
  status: 'new' | 'exit' | 'held'
}

export interface SectorWeight {
  name: string
  prevPct: number
  currPct: number
}

export interface PerformanceRow {
  label: string
  type: 'fund' | 'category' | 'index'
  returns: {
    '1M': number; '3M': number; '6M': number
    '1Y': number; '3Y': number; '5Y': number
  }
}

export interface Fund {
  id: string
  name: string
  abbr: string
  category: string
  amc: string
  aum: string
  expenseRatio: string
  nav: number
  oneYearReturn: number
  investedAmount: number
  hasAlert: boolean
  managers: FundManager[]
  objective: string
  holdings: Holding[]
  sectorWeights: SectorWeight[]
  performance: PerformanceRow[]
  changeHistory: ChangeEvent[]
  lastUpdated: string
}

export interface ChangeEvent {
  type: 'manager_change' | 'category_change' | 'objective_change' | 'aum_change' | 'expense_change'
  title: string
  description: string
  date: string
  severity: 'info' | 'warning' | 'danger'
}

// ─── Alert Types ──────────────────────────────────────────────────────────────

export interface Alert {
  id: string
  fundId?: string
  fundName?: string
  type: 'manager_change' | 'category_change' | 'objective_change' | 'factsheet' | 'performance'
  severity: 'info' | 'warning' | 'danger'
  title: string
  description: string
  timestamp: string
  read: boolean
}

// ─── News Types ───────────────────────────────────────────────────────────────

export interface NewsItem {
  id: string
  fundTag: string
  fundId: string
  headline: string
  source: string
  url: string
  publishedAt: string
  summary?: string
}

// ─── AI Chat Types ────────────────────────────────────────────────────────────

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
  timestamp: string
}

export interface AnalysisRequest {
  type: 'factsheet' | 'portfolio' | 'news' | 'performance'
  fundId?: string
  question?: string
  context: Record<string, unknown>
}

// ─── Alert Preferences ────────────────────────────────────────────────────────

export interface AlertPreferences {
  managerChange: boolean
  categoryChange: boolean
  objectiveChange: boolean
  newFactsheet: boolean
  aumChange: boolean
  expenseChange: boolean
  newStockAbove2Pct: boolean
  fullExit: boolean
  benchmarkChange: boolean
  riskometer: boolean
}

// ─── Portfolio State ───────────────────────────────────────────────────────────

export interface Portfolio {
  arn: string
  funds: Fund[]
  alerts: Alert[]
  alertPreferences: AlertPreferences
  chatHistory: ChatMessage[]
  lastSynced: string
}

// ─── API Response Types ────────────────────────────────────────────────────────

export interface ApiResponse<T> {
  data?: T
  error?: string
  status: 'ok' | 'error'
}

export interface AnalysisResponse {
  analysis: string
  model: string
  tokens: number
}
