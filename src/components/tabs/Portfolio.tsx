'use client'
import { useState } from 'react'
import { Fund } from '@/src/types'
import { KPI, Chip, SL, Btn, Input, Sel } from '@/src/components/ui/primitives'
import { fmtINR, fmtPct, initials } from '@/src/lib/utils'
import { cn } from '@/src/lib/utils'

interface Props {
  funds: Fund[]
  onAdd: (f: Fund) => void
  onRemove: (id: string) => void
}

const CATEGORIES = ['Flexi Cap','Large Cap','Mid Cap','Small Cap','ELSS','Index Fund','Hybrid','Sectoral/Thematic']

export default function Portfolio({ funds, onAdd, onRemove }: Props) {
  const [modal, setModal] = useState(false)
  const [selected, setSelected] = useState<string | null>(funds[0]?.id ?? null)
  const [form, setForm] = useState({
    name: '', category: 'Flexi Cap', amc: '',
    invested: '', nav: '', ret: '', exp: '',
  })

  const totalInvested = funds.reduce((s, f) => s + (f.investedAmount ?? 0), 0)
  const currentValue  = funds.reduce((s, f) => s + (f.investedAmount ?? 0) * (1 + (f.oneYearReturn ?? 0) / 100), 0)
  const alertCount    = funds.filter(f => f.hasAlert).length

  function handleAdd() {
    if (!form.name.trim()) return
    const fund: Fund = {
      id: `fund-${Date.now()}`,
      name: form.name.trim(),
      abbr: initials(form.name.trim()),
      category: form.category,
      amc: form.amc || 'Unknown AMC',
      aum: '—',
      expenseRatio: form.exp ? `${form.exp}%` : '—',
      nav: parseFloat(form.nav) || 100,
      oneYearReturn: parseFloat(form.ret) || 0,
      investedAmount: parseFloat(form.invested) || 0,
      hasAlert: false,
      managers: [],
      objective: '',
      holdings: [],
      sectorWeights: [],
      performance: [],
      changeHistory: [],
      lastUpdated: new Date().toISOString().slice(0, 10),
    }
    onAdd(fund)
    setModal(false)
    setForm({ name: '', category: 'Flexi Cap', amc: '', invested: '', nav: '', ret: '', exp: '' })
  }

  return (
    <div className="animate-in">
      {/* KPI row */}
      <div className="grid grid-cols-4 gap-2 mb-5">
        <KPI label="Invested"       value={fmtINR(totalInvested)} />
        <KPI label="Current value"  value={fmtINR(Math.round(currentValue))} valueClass="text-[#3B6D11] font-mono text-lg font-medium" />
        <KPI label="Abs. return"    value={fmtPct(totalInvested ? (currentValue - totalInvested) / totalInvested * 100 : 0)} valueClass="text-[#3B6D11] font-mono text-lg font-medium" />
        <KPI label="Active alerts"  value={String(alertCount)} valueClass={alertCount > 0 ? 'text-[#BA7517] font-mono text-lg font-medium' : 'font-mono text-lg font-medium'} />
      </div>

      <SL>Your funds</SL>

      {/* Fund rows */}
      <div className="flex flex-col gap-1.5">
        {funds.map((f, i) => (
          <div
            key={f.id}
            onClick={() => setSelected(f.id)}
            className={cn(
              'flex items-center gap-3 px-4 py-3 rounded-lg border cursor-pointer transition-all duration-150 active:scale-[0.99] animate-in',
              i === 0 ? 'stagger-1' : i === 1 ? 'stagger-2' : 'stagger-3',
              selected === f.id
                ? 'border-[#185FA5] bg-[#E6F1FB]/10'
                : 'border-[#1e2535] hover:border-[#2d3748] hover:bg-[#111827]',
            )}
          >
            {/* Abbr icon */}
            <div className={cn(
              'w-9 h-9 rounded-lg flex items-center justify-center text-xs font-medium shrink-0 border',
              selected === f.id
                ? 'bg-[#E6F1FB]/20 border-transparent text-[#B5D4F4]'
                : 'bg-[#111827] border-[#1e2535] text-[#64748b]',
            )}>
              {f.abbr}
            </div>

            {/* Name + chips */}
            <div className="flex-1 min-w-0">
              <p className={cn('text-[13px] font-medium truncate mb-1', selected === f.id ? 'text-[#B5D4F4]' : 'text-[#e2e8f0]')}>
                {f.name}
              </p>
              <div className="flex gap-1 flex-wrap">
                <Chip color="blue">{f.category}</Chip>
                {f.hasAlert && <Chip color="amber">⚠ Alert</Chip>}
              </div>
            </div>

            {/* NAV + return */}
            <div className="text-right shrink-0">
              <p className="font-mono text-[14px] font-medium text-[#e2e8f0] mb-0.5">₹{f.nav.toFixed(2)}</p>
              <p className={cn('text-xs font-mono', f.oneYearReturn >= 0 ? 'text-[#3B6D11]' : 'text-[#A32D2D]')}>
                {fmtPct(f.oneYearReturn)} (1Y)
              </p>
            </div>

            {/* Delete */}
            <button
              onClick={e => { e.stopPropagation(); onRemove(f.id) }}
              aria-label={`Remove ${f.name}`}
              className="w-7 h-7 flex items-center justify-center rounded-md border border-transparent text-[#475569] hover:border-[#2d3748] hover:bg-[#FCEBEB] hover:text-[#A32D2D] active:scale-[0.93] transition-all shrink-0"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/></svg>
            </button>
          </div>
        ))}

        {funds.length === 0 && (
          <div className="text-center py-8 text-xs text-[#475569]">No funds added yet. Click below to start.</div>
        )}

        {/* Add fund row */}
        <button
          onClick={() => setModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 mt-1 rounded-lg border border-dashed border-[#2d3748] text-[#64748b] text-[12.5px] hover:text-[#e2e8f0] hover:bg-[#111827] active:scale-[0.99] transition-all w-full"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Add fund
        </button>
      </div>

      {/* Add fund modal (in-flow) */}
      {modal && (
        <div className="mt-3 border border-[#2d3748] rounded-lg p-5 animate-in bg-[#0f1624]">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm font-medium text-[#e2e8f0]">Add a fund</p>
            <button
              onClick={() => setModal(false)}
              className="w-7 h-7 flex items-center justify-center text-[#475569] hover:text-[#e2e8f0] rounded-md hover:bg-[#1e2535] active:scale-[0.95] transition-all"
              aria-label="Close"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>

          <div className="flex flex-col gap-3 mb-4">
            <div>
              <p className="text-[11.5px] text-[#64748b] mb-1">Fund name *</p>
              <Input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="e.g. Mirae Asset Large Cap" />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <p className="text-[11.5px] text-[#64748b] mb-1">Category</p>
                <Sel className="w-full" value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))}>
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </Sel>
              </div>
              <div>
                <p className="text-[11.5px] text-[#64748b] mb-1">AMC</p>
                <Input value={form.amc} onChange={e => setForm(p => ({ ...p, amc: e.target.value }))} placeholder="e.g. Mirae Asset" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <p className="text-[11.5px] text-[#64748b] mb-1">Invested (₹)</p>
                <Input type="number" value={form.invested} onChange={e => setForm(p => ({ ...p, invested: e.target.value }))} placeholder="100000" />
              </div>
              <div>
                <p className="text-[11.5px] text-[#64748b] mb-1">Current NAV (₹)</p>
                <Input type="number" value={form.nav} onChange={e => setForm(p => ({ ...p, nav: e.target.value }))} placeholder="80.00" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <p className="text-[11.5px] text-[#64748b] mb-1">1Y return (%)</p>
                <Input type="number" value={form.ret} onChange={e => setForm(p => ({ ...p, ret: e.target.value }))} placeholder="18.5" />
              </div>
              <div>
                <p className="text-[11.5px] text-[#64748b] mb-1">Expense ratio (%)</p>
                <Input type="number" value={form.exp} onChange={e => setForm(p => ({ ...p, exp: e.target.value }))} placeholder="0.60" />
              </div>
            </div>
          </div>

          <div className="flex gap-2 justify-end">
            <Btn variant="outline" onClick={() => setModal(false)}>Cancel</Btn>
            <Btn variant="primary" onClick={handleAdd}>Add fund</Btn>
          </div>
        </div>
      )}
    </div>
  )
}
