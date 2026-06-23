import type { NextApiRequest, NextApiResponse } from 'next'
import Anthropic from '@anthropic-ai/sdk'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const { type, fundName, category, holdings, sectorWeights, question, portfolioContext } = req.body

  let prompt = ''

  if (type === 'factsheet') {
    const newStocks = holdings?.filter((h: { status: string }) => h.status === 'new').map((h: { name: string }) => h.name).join(', ') || 'none'
    const exits = holdings?.filter((h: { status: string }) => h.status === 'exit').map((h: { name: string }) => h.name).join(', ') || 'none'
    const secChanges = sectorWeights?.map((s: { name: string; prevPct: number; currPct: number }) => `${s.name}: ${s.prevPct}% → ${s.currPct}%`).join(', ') || ''
    prompt = `You are an expert mutual fund analyst for Indian equity funds. Analyze these May 2025 factsheet changes for ${fundName} (${category} category):

New entries: ${newStocks}
Exits: ${exits}
Sector weight changes (Apr→May): ${secChanges}

In 4-5 sharp sentences, explain:
1. What these moves reveal about the fund manager's current conviction and market view
2. Whether the sector shifts signal a defensive or aggressive tilt
3. Any notable concentration risk introduced or reduced
Be specific — reference the actual stocks and sectors by name. Avoid generic statements.`
  } else if (type === 'portfolio') {
    prompt = `You are an expert mutual fund analyst. The investor holds the following portfolio:

${portfolioContext}

Question: ${question}

Answer in 4-6 sentences. Be specific, actionable, and reference the actual fund names. If there is overlap, risk concentration, or rebalancing needed, say so directly.`
  } else if (type === 'news') {
    prompt = `You are a mutual fund research analyst. Explain what the following news means for this investor's portfolio:

News: ${question}

Portfolio context: ${portfolioContext}

In 3-4 sentences, explain the direct implication for the fund(s) involved and what action, if any, the investor should consider.`
  } else {
    prompt = question || 'Explain Indian mutual fund investing basics.'
  }

  // Stream the response
  res.setHeader('Content-Type', 'text/plain; charset=utf-8')
  res.setHeader('Transfer-Encoding', 'chunked')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('X-Accel-Buffering', 'no')

  try {
    const stream = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      stream: true,
      messages: [{ role: 'user', content: prompt }],
    })

    for await (const event of stream) {
      if (
        event.type === 'content_block_delta' &&
        event.delta.type === 'text_delta'
      ) {
        res.write(event.delta.text)
      }
    }
    res.end()
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    console.error('Anthropic API error:', message)
    if (!res.headersSent) {
      res.status(500).json({ error: message })
    } else {
      res.write(`\n\n[Error: ${message}]`)
      res.end()
    }
  }
}
