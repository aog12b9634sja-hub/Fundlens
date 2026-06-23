import { IconBtn } from '@/src/components/ui/primitives'

interface HeaderProps {
  arn: string
  unreadAlerts: number
  onAlerts: () => void
  onAI: () => void
}

export default function Header({ arn, unreadAlerts, onAlerts, onAI }: HeaderProps) {
  return (
    <header className="flex items-center justify-between px-5 py-3 border-b border-[#1e2535]">
      {/* Brand */}
      <div className="flex items-center gap-2.5">
        <div className="w-[30px] h-[30px] bg-[#185FA5] rounded-[7px] flex items-center justify-center shrink-0">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M2 12L6 7L9 10L12 5L14 7" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <circle cx="14" cy="4" r="1.5" fill="white"/>
          </svg>
        </div>
        <div>
          <p className="text-sm font-medium tracking-[-0.01em] text-[#e2e8f0]">FundLens</p>
          <p className="text-[11px] text-[#475569]">Mutual fund intelligence</p>
        </div>
      </div>

      {/* Right controls */}
      <div className="flex items-center gap-2">
        <span className="font-mono text-[11px] text-[#475569] bg-[#111827] border border-[#1e2535] rounded-md px-2 py-1">
          {arn}
        </span>

        <IconBtn label="Alerts" dot={unreadAlerts > 0} onClick={onAlerts}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
            <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
          </svg>
        </IconBtn>

        <IconBtn label="AI Analysis" onClick={onAI} className="text-[#185FA5]">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>
          </svg>
        </IconBtn>
      </div>
    </header>
  )
}
