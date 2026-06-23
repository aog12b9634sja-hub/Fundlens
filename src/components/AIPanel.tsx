'use client'
import { useState, useRef, useEffect } from 'react'
import { DotPulse } from '@/src/components/ui/primitives'
import { cn } from '@/src/lib/utils'
import { streamAnalysis } from '@/src/lib/utils'

export interface AIMessage { role: 'user' | 'assistant'; content: string }

interface AIPanelProps {
  title?: string
  placeholder?: string
  initialMessages?: AIMessage[]
  buildPrompt?: (question: string) => Record<string, unknown>
  onSend?: (question: string) => Record<string, unknown>
  className?: string
}

export default function AIPanel({
  title = 'Claude analysis',
  placeholder = 'Ask anything about your portfolio…',
  initialMessages = [],
  buildPrompt,
  onSend,
  className,
}: AIPanelProps) {
  const [messages, setMessages] = useState<AIMessage[]>(initialMessages)
  const [input, setInput] = useState('')
  const [streaming, setStreaming] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, streaming])

  async function send(question?: string) {
    const q = question ?? input.trim()
    if (!q || streaming) return
    setInput('')

    const userMsg: AIMessage = { role: 'user', content: q }
    setMessages(prev => [...prev, userMsg])
    setStreaming(true)

    const body = (onSend ?? buildPrompt)?.(q) ?? { type: 'portfolio', question: q, portfolioContext: '' }

    let text = ''
    const assistantMsg: AIMessage = { role: 'assistant', content: '' }
    setMessages(prev => [...prev, assistantMsg])

    await streamAnalysis(
      body,
      (chunk) => {
        text += chunk
        setMessages(prev => {
          const next = [...prev]
          next[next.length - 1] = { role: 'assistant', content: text }
          return next
        })
      },
    )
    setStreaming(false)
  }

  return (
    <div className={cn('border border-[#1e2535] rounded-lg overflow-hidden', className)}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#1e2535] bg-[#111827]">
        <div className="flex items-center gap-2 text-xs font-medium text-[#64748b]">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#185FA5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>
          </svg>
          {title}
        </div>
        <span className="text-[11px] text-[#334155]">Powered by Claude</span>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="px-4 py-3 min-h-[80px] max-h-[220px] overflow-y-auto flex flex-col gap-2">
        {messages.length === 0 && (
          <p className="text-xs text-[#475569] text-center py-4">
            {placeholder}
          </p>
        )}
        {messages.map((m, i) => (
          <div
            key={i}
            className={cn(
              'text-[12.5px] leading-relaxed rounded-md px-3 py-2.5 animate-in',
              m.role === 'user'
                ? 'bg-[#E6F1FB] text-[#0C447C] self-end max-w-[88%]'
                : 'bg-[#111827] text-[#cbd5e1]',
            )}
          >
            {m.role === 'assistant' && (
              <span className="font-medium text-[#e2e8f0] mr-1">FundLens AI</span>
            )}
            {m.content || (streaming && i === messages.length - 1 ? (
              <span className="flex items-center gap-2 text-[#64748b]">
                Thinking <DotPulse />
              </span>
            ) : null)}
          </div>
        ))}
        {streaming && messages[messages.length - 1]?.role === 'assistant' && messages[messages.length - 1].content === '' && (
          <span className="flex items-center gap-2 text-[11px] text-[#64748b] px-3">
            Thinking <DotPulse />
          </span>
        )}
      </div>

      {/* Input */}
      <div className="flex gap-2 px-4 py-2.5 border-t border-[#1e2535]">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
          placeholder={placeholder}
          disabled={streaming}
          className="flex-1 text-xs px-2.5 py-[5px] rounded-md border border-[#2d3748] bg-[#0a0d14] text-[#e2e8f0] placeholder:text-[#334155] focus:outline-none focus:border-[#185FA5] disabled:opacity-50"
        />
        <button
          onClick={() => send()}
          disabled={!input.trim() || streaming}
          className="text-xs px-3 py-[5px] rounded-md border border-[#185FA5] bg-[#E6F1FB] text-[#0C447C] font-medium hover:bg-[#B5D4F4] active:scale-[0.96] transition-all disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Send
        </button>
      </div>
    </div>
  )
}

// Quick question pill buttons
interface QuickQsProps {
  questions: string[]
  onSelect: (q: string) => void
}
export function QuickQs({ questions, onSelect }: QuickQsProps) {
  return (
    <div className="flex flex-wrap gap-1.5 mt-3">
      {questions.map(q => (
        <button
          key={q}
          onClick={() => onSelect(q)}
          className="text-[11.5px] px-3 py-1 rounded-md border border-[#2d3748] text-[#64748b] hover:text-[#e2e8f0] hover:bg-[#1e2535] active:scale-[0.97] transition-all"
        >
          {q} ↗
        </button>
      ))}
    </div>
  )
}
