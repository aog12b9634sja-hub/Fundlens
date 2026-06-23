import { type ClassValue, clsx } from 'clsx'

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs)
}

export function fmtINR(n: number): string {
  if (n >= 10_000_000) return `₹${(n / 10_000_000).toFixed(2)}Cr`
  if (n >= 100_000)    return `₹${(n / 100_000).toFixed(2)}L`
  if (n >= 1_000)      return `₹${(n / 1_000).toFixed(1)}K`
  return `₹${n}`
}

export function fmtPct(n: number, showPlus = true): string {
  const s = n.toFixed(1) + '%'
  return showPlus && n > 0 ? '+' + s : s
}

export function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const m = Math.floor(diff / 60_000)
  if (m < 60)  return `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24)  return `${h}h ago`
  const d = Math.floor(h / 24)
  return `${d}d ago`
}

export function initials(name: string): string {
  return name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase()
}

/** Stream a Claude analysis response, calling onChunk with each text delta */
export async function streamAnalysis(
  body: Record<string, unknown>,
  onChunk: (text: string) => void,
  onDone?: () => void,
): Promise<void> {
  const res = await fetch('/api/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!res.ok || !res.body) {
    onChunk('Unable to reach the analysis API. Check your ANTHROPIC_API_KEY.')
    onDone?.()
    return
  }
  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    onChunk(decoder.decode(value, { stream: true }))
  }
  onDone?.()
}

/** Fetch portfolio from API */
export async function fetchPortfolio() {
  const res = await fetch('/api/portfolio')
  const json = await res.json()
  return json.data
}

/** Save portfolio to API */
export async function savePortfolio(portfolio: unknown) {
  await fetch('/api/portfolio', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(portfolio),
  })
}

/** Patch portfolio fields */
export async function patchPortfolio(updates: Record<string, unknown>) {
  const res = await fetch('/api/portfolio', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates),
  })
  const json = await res.json()
  return json.data
}
