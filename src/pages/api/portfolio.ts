import type { NextApiRequest, NextApiResponse } from 'next'
import { DEFAULT_PORTFOLIO } from '@/src/lib/data'
import type { Portfolio } from '@/src/types'

// In-memory store — replace with Vercel KV / PlanetScale / Supabase for persistence
// To upgrade: npm install @vercel/kv  then swap the store calls below
const store: Map<string, Portfolio> = new Map()

function getPortfolio(sessionId: string): Portfolio {
  if (!store.has(sessionId)) {
    store.set(sessionId, JSON.parse(JSON.stringify(DEFAULT_PORTFOLIO)))
  }
  return store.get(sessionId)!
}

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  // Use a cookie-based session id; in production use next-auth or similar
  const sessionId = (req.cookies['fl-session'] || 'default')

  // Set session cookie if missing
  if (!req.cookies['fl-session']) {
    res.setHeader('Set-Cookie', `fl-session=default; Path=/; HttpOnly; SameSite=Lax; Max-Age=31536000`)
  }

  if (req.method === 'GET') {
    return res.status(200).json({ status: 'ok', data: getPortfolio(sessionId) })
  }

  if (req.method === 'PUT') {
    const portfolio: Portfolio = req.body
    store.set(sessionId, portfolio)
    return res.status(200).json({ status: 'ok', data: portfolio })
  }

  if (req.method === 'PATCH') {
    const portfolio = getPortfolio(sessionId)
    const updates = req.body
    const updated = { ...portfolio, ...updates, lastSynced: new Date().toISOString() }
    store.set(sessionId, updated)
    return res.status(200).json({ status: 'ok', data: updated })
  }

  res.status(405).json({ error: 'Method not allowed' })
}
