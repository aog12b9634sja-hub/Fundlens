'use client'
import { useState } from 'react'
import { Fund, Holding } from '@/src/types'
import { Sel, Chip, SL } from '@/src/components/ui/primitives'
import AIPanel from '@/src/components/AIPanel'
import { cn } from '@/src/lib/utils'

interface Props { funds: Fund[] }

function statusClass(s: Holding['status']) {
  if (s === 'new')  return 'bg-[#EAF3DE]/40 text-[#3B6D11]'
  if (s === 'exit') return 'bg-[#FCEBEB]/40 text-[#A32D2D] line-through'
  return ''
}

export default function FactsheetDiff({ funds }: Props) {
  const [idx, setIdx] = useState(0)
  const fund = funds[idx] ?? funds[0]

  if (!fund) return <p className="text-xs text-[#475569] py-8 text-center">No funds added yet.</p>

  function buildPrompt(_q: string) {
    const newS  = fund.holdings.filter(h => h.status === 'new').map(h => h.name).join(', ') || 'none'
    const exits = fund.holdings.filter(h => h.status === 'exit').map(h => h.name).join(', ') || 'none'
    const secs  = fund.sectorWeights.map(s => `${s.name}: ${s.prevPct}% → ${s.currPct}%`).join(', ')
    return {
      type: 'factsheet',
      fundName: fund.name,
      category: fund.category,
      holdings: fund.holdings,
      sectorWeights: fund.sectorWeights,
      question: `New entries: ${newS}. Exits: ${exits}. Sector changes: ${secs}.`,
    }
  }

  return (
    <div className="animate-in flex flex-col gap-4">
      {/* Controls */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <Sel value={idx} onChange={e => setIdx(Number(e.target.value))}>
            {funds.map((f, i) => <option key={f.id} value={i}>{f.name}</option>)}
          </Sel>
          <span className="text-[11px] text-[#475569]">Apr → May 2025</span>
        </div>
        <div className="flex items-center gap-3 text-[11px] text-[#475569]">
          <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#3B6D11] inline-block" />New</span>
          <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#A32D2D] inline-block" />Exit</span>
          <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#475569] inline-block" />Held</span>
        </div>
      </div>

      {/* Holdings table */}
      {fund.holdings.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-xs table-hover">
            <thead>
              <tr>
                {['Stock', 'Sector', 'Apr %', 'May %', 'Change'].map((h, i) => (
                  <th key={h} className={cn('text-[10.5px] font-medium text-[#475569] pb-2 border-b border-[#1e2535] whitespace-nowrap', i >= 2 ? 'text-right' : 'text-left px-1')}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {fund.holdings.map((h, i) => {
                const delta = h.status === 'held' && h.prevPct != null && h.currPct != null
                  ? (h.currPct - h.prevPct).toFixed(1)
                  : null
                return (
                  <tr key={i} className={cn('transition-colors', statusClass(h.status))}>
                    <td className="py-[6px] px-1 font-medium">{h.name}</td>
                    <td className="py-[6px] px-1 text-[#64748b]">{h.sector}</td>
                    <td className="py-[6px] text-right font-mono">{h.prevPct != null ? `${h.prevPct.toFixed(1)}%` : '—'}</td>
                    <td className="py-[6px] text-right font-mono">{h.currPct != null ? `${h.currPct.toFixed(1)}%` : '—'}</td>
                    <td className="py-[6px] text-right">
                      {h.status === 'new'  && <Chip color="green">NEW</Chip>}
                      {h.status === 'exit' && <Chip color="red">EXIT</Chip>}
                      {delta != null && (
                        <span className={cn('font-mono text-[11px] font-medium', parseFloat(delta) >= 0 ? 'text-[#3B6D11]' : 'text-[#A32D2D]')}>
                          {parseFloat(delta) >= 0 ? '+' : ''}{delta}%
                        </span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="text-xs text-[#475569] text-center py-6 border border-dashed border-[#1e2535] rounded-lg">
          No holdings data for this fund. Holdings are pulled from the monthly factsheet.
        </div>
      )}

      {/* AI analysis panel */}
      <AIPanel
        title="AI read on these changes"
        placeholder='Click "Analyze changes" to get Claude&apos;s view on this month&apos;s factsheet moves.'
        buildPrompt={buildPrompt}
      />
    </div>
  )
}
