'use client'
import { useState, useEffect } from 'react'
import { Fund, Alert, AlertPreferences, NewsItem } from '@/src/types'
import { Sel, Chip, SL, Panel, Divider, Btn, Pos } from '@/src/components/ui/primitives'
import AIPanel, { QuickQs } from '@/src/components/AIPanel'
import { cn, timeAgo } from '@/src/lib/utils'

// ──────────────────────────────────────────────────────────────────────────────
// SECTORS TAB
// ──────────────────────────────────────────────────────────────────────────────
export function SectorsTab({ funds }: { funds: Fund[] }) {
  const [idx, setIdx] = useState(0)
  const fund = funds[idx]

  if (!fund) return <p className="text-xs text-[#475569] py-8 text-center">No funds added yet.</p>

  const max = Math.max(...(fund.sectorWeights?.map(s => Math.max(s.prevPct, s.currPct)) ?? [1]))

  return (
    <div className="animate-in flex flex-col gap-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <Sel value={idx} onChange={e => setIdx(Number(e.target.value))}>
          {funds.map((f, i) => <option key={f.id} value={i}>{f.name}</option>)}
        </Sel>
        <div className="flex items-center gap-3 text-[11px] text-[#475569]">
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-2.5 rounded-sm bg-[#B5D4F4] inline-block" />Apr
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-2.5 rounded-sm bg-[#185FA5] inline-block" />May
          </span>
        </div>
      </div>

      {fund.sectorWeights?.length > 0 ? (
        <div className="flex flex-col gap-2.5">
          {fund.sectorWeights.map((s, i) => {
            const delta = (s.currPct - s.prevPct).toFixed(1)
            return (
              <div key={i} className="flex items-center gap-2">
                <span className="text-[11.5px] text-[#94a3b8] w-[120px] shrink-0">{s.name}</span>
                <div className="flex-1 h-[18px] bg-[#111827] rounded-sm relative overflow-hidden">
                  <div className="bar-prev absolute top-0 h-full bg-[#B5D4F4] rounded-sm" style={{ width: `${(s.prevPct / max * 100).toFixed(1)}%` }} />
                  <div className="bar-curr absolute top-[3px] h-3 bg-[#185FA5] rounded-sm" style={{ width: `${(s.currPct / max * 100).toFixed(1)}%` }} />
                </div>
                <span className="font-mono text-[11px] w-8 text-right text-[#94a3b8]">{s.currPct.toFixed(1)}%</span>
                <span className={cn('font-mono text-[11px] w-10 text-right', parseFloat(delta) >= 0 ? 'text-[#3B6D11]' : 'text-[#A32D2D]')}>
                  {parseFloat(delta) >= 0 ? '+' : ''}{delta}%
                </span>
              </div>
            )
          })}
        </div>
      ) : (
        <p className="text-xs text-[#475569] text-center py-6 border border-dashed border-[#1e2535] rounded-lg">
          No sector data for this fund yet.
        </p>
      )}
    </div>
  )
}

// ──────────────────────────────────────────────────────────────────────────────
// PERFORMANCE TAB
// ──────────────────────────────────────────────────────────────────────────────
const COLS = ['1M', '3M', '6M', '1Y', '3Y', '5Y'] as const
type Col = typeof COLS[number]

export function PerformanceTab({ funds }: { funds: Fund[] }) {
  const fundsWithPerf = funds.filter(f => f.performance?.length > 0)

  return (
    <div className="animate-in flex flex-col gap-4">
      {fundsWithPerf.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-xs">
            <thead>
              <tr>
                <th className="text-[10.5px] font-medium text-[#475569] pb-2 border-b border-[#1e2535] text-left">Fund / Benchmark</th>
                {COLS.map(c => (
                  <th key={c} className="text-[10.5px] font-medium text-[#475569] pb-2 border-b border-[#1e2535] text-right">{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {fundsWithPerf.flatMap(f =>
                f.performance.map((row, ri) => (
                  <tr key={`${f.id}-${ri}`} className="transition-colors hover:bg-[#111827]">
                    <td className={cn('py-[7px] border-b border-[#1e2535]',
                      row.type === 'fund'     ? 'text-[12.5px] font-medium text-[#e2e8f0]' :
                      row.type === 'category' ? 'text-[11.5px] text-[#185FA5] pl-2' :
                                                'text-[11.5px] text-[#475569] pl-2'
                    )}>
                      {row.label}
                    </td>
                    {COLS.map(c => (
                      <td key={c} className="py-[7px] border-b border-[#1e2535] text-right font-mono text-[11.5px]">
                        <Pos v={row.returns[c]} />
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-xs text-[#475569] text-center py-6">No performance data available.</p>
      )}

      <Divider />
      <div className="bg-[#111827] rounded-lg p-4 text-center">
        <svg className="w-5 h-5 text-[#475569] mx-auto mb-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
        <p className="text-xs text-[#64748b] mb-3">Rolling return charts require Value Research API access</p>
        <Btn variant="primary">Connect Value Research ↗</Btn>
      </div>
    </div>
  )
}

// ──────────────────────────────────────────────────────────────────────────────
// ALERTS TAB
// ──────────────────────────────────────────────────────────────────────────────
const PREF_KEYS: { key: keyof AlertPreferences; label: string }[] = [
  { key: 'managerChange',     label: 'Fund manager change' },
  { key: 'categoryChange',    label: 'Fund category change' },
  { key: 'objectiveChange',   label: 'Investment objective change' },
  { key: 'newFactsheet',      label: 'New factsheet available' },
  { key: 'aumChange',         label: 'AUM change ±20%' },
  { key: 'expenseChange',     label: 'Expense ratio change' },
  { key: 'newStockAbove2Pct', label: 'New stock > 2% added' },
  { key: 'fullExit',          label: 'Full exit from any stock' },
  { key: 'benchmarkChange',   label: 'Benchmark change' },
  { key: 'riskometer',        label: 'Riskometer change' },
]

const severityMap = {
  warning: 'alert-stripe-warning',
  danger:  'alert-stripe-danger',
  info:    'alert-stripe-info',
} as const

const iconColor = { warning: '#BA7517', danger: '#A32D2D', info: '#185FA5' } as const

interface AlertsProps {
  alerts: Alert[]
  prefs: AlertPreferences
  onDismiss: (id: string) => void
  onPrefChange: (prefs: AlertPreferences) => void
}

export function AlertsTab({ alerts, prefs, onDismiss, onPrefChange }: AlertsProps) {
  return (
    <div className="animate-in flex flex-col gap-4">
      <div>
        <SL>Active alerts</SL>
        <div className="flex flex-col gap-1.5">
          {alerts.length === 0 && (
            <p className="text-xs text-[#475569] text-center py-6">No active alerts.</p>
          )}
          {alerts.map(a => (
            <div key={a.id} className={cn('flex gap-3 items-start px-4 py-3 border border-[#1e2535] rounded-r-lg transition-colors hover:bg-[#111827]', severityMap[a.severity])}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={iconColor[a.severity]} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 mt-0.5" aria-hidden="true">
                {a.severity === 'info'
                  ? <><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></>
                  : a.severity === 'warning'
                  ? <><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></>
                  : <><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></>
                }
              </svg>
              <div className="flex-1 min-w-0">
                <p className="text-[12.5px] font-medium text-[#e2e8f0] mb-0.5">{a.title}</p>
                <p className="text-[11.5px] text-[#94a3b8] leading-snug">{a.description}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-[10.5px] text-[#475569]">{timeAgo(a.timestamp)}</span>
                <button onClick={() => onDismiss(a.id)} aria-label="Dismiss" className="text-[#475569] hover:text-[#e2e8f0] transition-colors active:scale-90">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Divider />

      <div>
        <SL>Alert preferences</SL>
        <div className="flex flex-col gap-2">
          {PREF_KEYS.map(({ key, label }) => (
            <label key={key} className="flex items-center gap-3 text-[12.5px] text-[#94a3b8] cursor-pointer hover:text-[#e2e8f0] transition-colors">
              <input
                type="checkbox"
                checked={prefs[key]}
                onChange={e => onPrefChange({ ...prefs, [key]: e.target.checked })}
                className="accent-[#185FA5] w-3.5 h-3.5"
              />
              {label}
            </label>
          ))}
        </div>
      </div>
    </div>
  )
}

// ──────────────────────────────────────────────────────────────────────────────
// NEWS TAB
// ──────────────────────────────────────────────────────────────────────────────
const STATIC_NEWS: NewsItem[] = [
  { id: 'n1', fundTag: 'PPFAS', fundId: 'ppfas-flexi-cap', headline: 'Parag Parikh Flexi Cap increases Coal India stake amid energy sector rerating', source: 'Moneycontrol', url: '#', publishedAt: '2h' },
  { id: 'n2', fundTag: 'HDFC MF', fundId: 'hdfc-midcap', headline: 'HDFC MF adds Persistent Systems as IT midcaps rally strongly in May', source: 'Economic Times', url: '#', publishedAt: '5h' },
  { id: 'n3', fundTag: 'PPFAS', fundId: 'ppfas-flexi-cap', headline: 'Rajeev Thakkar signals caution on valuations in latest shareholder letter', source: 'Value Research', url: '#', publishedAt: '1d' },
  { id: 'n4', fundTag: 'ICICI Pru', fundId: 'icici-bluechip', headline: 'ICICI Pru Bluechip adds Sun Pharma; healthcare allocation rises to 7.3%', source: 'Mint', url: '#', publishedAt: '2d' },
  { id: 'n5', fundTag: 'HDFC MF', fundId: 'hdfc-midcap', headline: 'HDFC Mid-Cap Opportunities AUM crosses ₹65,000 Cr milestone', source: 'Business Standard', url: '#', publishedAt: '3d' },
]

interface NewsProps { funds: Fund[] }

export function NewsTab({ funds }: NewsProps) {
  const [news, setNews] = useState<NewsItem[]>(STATIC_NEWS)
  const [loading, setLoading] = useState(false)

  async function refresh() {
    setLoading(true)
    try {
      const res = await fetch('/api/news', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ funds: funds.map(f => f.name) }),
      })
      const json = await res.json()
      if (json.data?.length > 0) setNews(json.data)
    } catch (_) {}
    setLoading(false)
  }

  return (
    <div className="animate-in flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <SL className="mb-0">Fund news</SL>
        <Btn variant="outline" size="sm" onClick={refresh} disabled={loading}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={loading ? 'animate-spin' : ''}><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/></svg>
          {loading ? 'Fetching…' : 'Refresh via Claude'}
        </Btn>
      </div>

      <div className="flex flex-col gap-1.5">
        {news.map(n => (
          <a
            key={n.id}
            href={n.url === '#' ? undefined : n.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex gap-3 px-4 py-3 border border-[#1e2535] rounded-lg hover:bg-[#111827] hover:border-[#2d3748] active:scale-[0.997] transition-all cursor-pointer no-underline"
          >
            <div className="w-8 h-8 bg-[#111827] border border-[#1e2535] rounded-md flex items-center justify-center shrink-0 text-[#475569]">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 22h16a2 2 0 002-2V4a2 2 0 00-2-2H8a2 2 0 00-2 2v16a2 2 0 01-2 2zm0 0a2 2 0 01-2-2v-9c0-1.1.9-2 2-2h2"/><path d="M18 14h-8M15 18h-5M10 6h8v4h-8z"/></svg>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[12.5px] font-medium text-[#e2e8f0] leading-snug mb-1.5">{n.headline}</p>
              <div className="flex items-center gap-2 text-[11px] text-[#475569] flex-wrap">
                <Chip color="blue">{n.fundTag}</Chip>
                <span>{n.source}</span>
                <span>{n.publishedAt} ago</span>
              </div>
            </div>
          </a>
        ))}
      </div>
    </div>
  )
}

// ──────────────────────────────────────────────────────────────────────────────
// FUND INFO TAB
// ──────────────────────────────────────────────────────────────────────────────
export function FundInfoTab({ funds }: { funds: Fund[] }) {
  const [idx, setIdx] = useState(0)
  const f = funds[idx]

  if (!f) return <p className="text-xs text-[#475569] py-8 text-center">No funds added yet.</p>

  return (
    <div className="animate-in flex flex-col gap-4">
      <Sel value={idx} onChange={e => setIdx(Number(e.target.value))} className="w-full">
        {funds.map((fund, i) => <option key={fund.id} value={i}>{fund.name}</option>)}
      </Sel>

      {/* Meta grid */}
      <div className="grid grid-cols-3 gap-2">
        {[
          { l: 'AUM', v: f.aum },
          { l: 'Expense ratio', v: f.expenseRatio },
          { l: 'Category', v: f.category },
        ].map(({ l, v }) => (
          <div key={l} className="bg-[#111827] rounded-md p-3">
            <p className="text-[10.5px] text-[#475569] mb-1">{l}</p>
            <p className="text-[13px] font-medium text-[#e2e8f0]">{v}</p>
          </div>
        ))}
      </div>

      {/* Two columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <Panel title={<><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg> Fund managers</>}>
          <div className="flex flex-col">
            {f.managers.length === 0 && <p className="text-xs text-[#475569]">No manager data.</p>}
            {f.managers.map((m, i) => (
              <div key={i} className={cn('flex items-center gap-2.5 py-2', i < f.managers.length - 1 && 'border-b border-[#1e2535]')}>
                <div className="w-[30px] h-[30px] rounded-full bg-[#E6F1FB]/20 flex items-center justify-center text-[11px] font-medium text-[#B5D4F4] shrink-0">
                  {m.initials}
                </div>
                <div>
                  <p className="text-[12.5px] font-medium text-[#e2e8f0]">{m.name}</p>
                  <p className="text-[11px] text-[#475569]">Since {m.since}</p>
                </div>
              </div>
            ))}
          </div>
        </Panel>

        <Panel title={<><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg> Investment objective</>}>
          <p className="text-xs text-[#94a3b8] leading-relaxed bg-[#111827] rounded-md p-3">
            {f.objective || 'No objective data available.'}
          </p>
        </Panel>
      </div>

      {/* Change history */}
      <Panel title={<><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3v5h5"/><path d="M3.05 13A9 9 0 1 0 6 5.3L3 8"/><path d="M12 7v5l4 2"/></svg> Change history</>}>
        {f.changeHistory?.length === 0 ? (
          <p className="text-xs text-[#475569]">No changes detected in last 12 months.</p>
        ) : f.changeHistory?.map((c, i) => (
          <div key={i} className={cn('flex gap-3 p-2.5 rounded-md', c.severity === 'danger' ? 'bg-[#FCEBEB]/10 border-l-2 border-[#A32D2D]' : c.severity === 'warning' ? 'bg-[#FAEEDA]/10 border-l-2 border-[#BA7517]' : 'bg-[#E6F1FB]/10 border-l-2 border-[#185FA5]')}>
            <div>
              <p className="text-[12.5px] font-medium text-[#e2e8f0] mb-0.5">{c.title}</p>
              <p className="text-[11.5px] text-[#94a3b8]">{c.description}</p>
              <p className="text-[10.5px] text-[#475569] mt-1">{c.date}</p>
            </div>
          </div>
        ))}
      </Panel>
    </div>
  )
}

// ──────────────────────────────────────────────────────────────────────────────
// AI ANALYSIS TAB
// ──────────────────────────────────────────────────────────────────────────────
const QUICK_QS = [
  'What is the sector overlap between my funds?',
  'Rate my fund managers by track record',
  'Am I overexposed to financials and IT?',
  'Which fund has the best risk-adjusted return?',
  'Should I add a small cap fund?',
  'What do the latest factsheet changes signal?',
]

export function AITab({ funds }: { funds: Fund[] }) {
  const [panelKey, setPanelKey] = useState(0)
  const [pendingQ, setPendingQ] = useState<string>('')

  const portfolioContext = funds.map(f =>
    `${f.name} (${f.category}, ${f.managers[0]?.name ?? 'unknown manager'}, 1Y: +${f.oneYearReturn}%, ₹${(f.investedAmount/100000).toFixed(1)}L invested)`
  ).join('\n')

  function buildPrompt(question: string) {
    return {
      type: 'portfolio',
      question,
      portfolioContext: `The investor's portfolio:\n${portfolioContext}\n\nARN registered. Recently got AMFI certification.`,
    }
  }

  function handleQuick(q: string) {
    setPendingQ(q)
    setPanelKey(k => k + 1)
  }

  return (
    <div className="animate-in flex flex-col gap-3">
      <SL>Ask Claude about your portfolio</SL>
      <AIPanel
        key={panelKey}
        title="Portfolio AI — Claude analysis engine"
        placeholder="e.g. Is there sector overlap between my funds?"
        initialMessages={pendingQ ? [{ role: 'user', content: pendingQ }] : [
          { role: 'assistant', content: 'Ask me about sector overlap, manager track records, category risks, when to rebalance, or how to read a factsheet. I know your portfolio.' }
        ]}
        buildPrompt={buildPrompt}
      />
      <QuickQs questions={QUICK_QS} onSelect={handleQuick} />
    </div>
  )
}

// ──────────────────────────────────────────────────────────────────────────────
// UPGRADES TAB
// ──────────────────────────────────────────────────────────────────────────────
const UPGRADES = [
  { icon: '📅', color: 'blue',  name: 'SIP tracker',          desc: 'Track SIP installments, missed payments, and projected corpus growth.', tag: 'Planned',     tagColor: 'blue' as const },
  { icon: '🔗', color: 'green', name: 'Value Research scraper', desc: 'Auto-pull monthly factsheet data from VRO without manual entry.',       tag: 'Needs API',   tagColor: 'amber' as const },
  { icon: '📈', color: 'amber', name: 'Rolling returns chart',  desc: '3Y/5Y rolling return visualization vs benchmark using historical NAV.', tag: 'In roadmap',  tagColor: 'gray' as const },
  { icon: '📧', color: 'blue',  name: 'Email digest',           desc: 'Weekly portfolio digest with changes, alerts, and news via email.',     tag: 'Planned',     tagColor: 'blue' as const },
  { icon: '📄', color: 'gray',  name: 'PDF report',             desc: 'One-click PDF of your portfolio snapshot for compliance records.',      tag: 'Easy win',    tagColor: 'green' as const },
  { icon: '📊', color: 'green', name: 'XIRR calculator',        desc: 'Auto-calculate XIRR from your SIP transaction history and NAV.',        tag: 'Planned',     tagColor: 'blue' as const },
  { icon: '💬', color: 'red',   name: 'WhatsApp alerts',        desc: 'Critical alerts (manager change, category change) via WhatsApp.',       tag: 'Needs API',   tagColor: 'amber' as const },
  { icon: '🔥', color: 'amber', name: 'Overlap analyser',       desc: 'Stock-level overlap heatmap across all your funds side by side.',       tag: 'High value',  tagColor: 'red' as const },
]

export function UpgradesTab() {
  const [featureInput, setFeatureInput] = useState('')

  function requestFeature() {
    if (!featureInput.trim()) return
    // Opens Claude in main chat
    const encoded = encodeURIComponent(`Build this feature for my FundLens mutual fund tracker: ${featureInput} — explain how to implement it, what APIs or data sources are needed, and write the React component.`)
    window.open(`https://claude.ai/chat?q=${encoded}`, '_blank')
  }

  return (
    <div className="animate-in flex flex-col gap-4">
      <SL>Upgrade roadmap</SL>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {UPGRADES.map((u, i) => (
          <div key={i} className="border border-[#1e2535] rounded-lg p-4 hover:border-[#2d3748] hover:bg-[#111827] transition-colors">
            <div className="text-xl mb-2">{u.icon}</div>
            <p className="text-[12.5px] font-medium text-[#e2e8f0] mb-1">{u.name}</p>
            <p className="text-[11.5px] text-[#64748b] leading-snug mb-2">{u.desc}</p>
            <Chip color={u.tagColor}>{u.tag}</Chip>
          </div>
        ))}
      </div>

      <Divider />

      <div className="bg-[#111827] rounded-lg p-4">
        <p className="text-[12.5px] font-medium text-[#e2e8f0] mb-1">Request a feature</p>
        <p className="text-xs text-[#64748b] mb-3">Describe any idea — Claude will explain how to build it and write the code.</p>
        <div className="flex gap-2">
          <input
            value={featureInput}
            onChange={e => setFeatureInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && requestFeature()}
            placeholder="e.g. Show rolling Sharpe ratio for each fund"
            className="flex-1 text-xs px-2.5 py-[5px] rounded-md border border-[#2d3748] bg-[#0a0d14] text-[#e2e8f0] placeholder:text-[#334155] focus:outline-none focus:border-[#185FA5]"
          />
          <Btn variant="primary" onClick={requestFeature}>Ask Claude ↗</Btn>
        </div>
      </div>
    </div>
  )
}
