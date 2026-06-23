import type { NextApiRequest, NextApiResponse } from 'next'
import Anthropic from '@anthropic-ai/sdk'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const { funds } = req.body as { funds: string[] }
  const fundList = funds.join(', ')

  try {
    const response = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1500,
      tools: [{ type: 'web_search_20250305' as const, name: 'web_search' }],
      messages: [
        {
          role: 'user',
          content: `Search for the 6 most recent and relevant news articles about these Indian mutual funds: ${fundList}. 
          
For each article found, return a JSON array with this exact structure (no markdown, just raw JSON):
[
  {
    "headline": "Article headline",
    "source": "Publication name",
    "fundTag": "Which fund this is about (short name)",
    "fundId": "fund id slug",
    "publishedAt": "relative time like '2h' or '1d'",
    "url": "article url if available or empty string"
  }
]

Only include articles from last 7 days. Focus on: portfolio changes, manager commentary, AUM milestones, performance, and regulatory news.`,
        },
      ],
    })

    // Extract text from response
    const text = response.content
      .map((b) => (b.type === 'text' ? b.text : ''))
      .join('')

    // Try to parse JSON from the response
    try {
      const jsonMatch = text.match(/\[[\s\S]*\]/)
      if (jsonMatch) {
        const articles = JSON.parse(jsonMatch[0])
        return res.status(200).json({ status: 'ok', data: articles })
      }
    } catch (_) {
      // If parsing fails, return the raw text
    }

    // Fallback: return structured placeholder
    return res.status(200).json({
      status: 'ok',
      data: [],
      raw: text,
    })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    console.error('News fetch error:', message)
    return res.status(500).json({ error: message })
  }
}
