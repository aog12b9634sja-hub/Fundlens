import React from 'react'
import { cn } from '@/src/lib/utils'

// ── Button ──────────────────────────────────────────────────────────────────

type BtnVariant = 'ghost' | 'outline' | 'primary' | 'danger'
interface BtnProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: BtnVariant
  size?: 'sm' | 'md'
  icon?: React.ReactNode
}

const variantStyles: Record<BtnVariant, string> = {
  ghost:   'border border-transparent text-[#94a3b8] hover:bg-[#1e2535] hover:text-[#e2e8f0]',
  outline: 'border border-[#2d3748] text-[#94a3b8] hover:bg-[#1e2535] hover:text-[#e2e8f0]',
  primary: 'border border-[#185FA5] bg-[#E6F1FB] text-[#0C447C] hover:bg-[#B5D4F4]',
  danger:  'border border-[#A32D2D] bg-[#FCEBEB] text-[#791F1F] hover:bg-[#f7d2d2]',
}

export function Btn({ variant = 'outline', size = 'md', icon, children, className, ...props }: BtnProps) {
  return (
    <button
      className={cn(
        'inline-flex items-center gap-1.5 rounded-md font-[Inter] transition-colors duration-150 active:scale-[0.96] active:transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#185FA5]',
        size === 'sm' ? 'text-[11px] px-2.5 py-1' : 'text-xs px-3 py-[5px]',
        variantStyles[variant],
        className,
      )}
      {...props}
    >
      {icon && <span className="shrink-0 text-sm">{icon}</span>}
      {children}
    </button>
  )
}

// ── Icon button ──────────────────────────────────────────────────────────────

interface IconBtnProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: string
  dot?: boolean
  dotColor?: string
}

export function IconBtn({ label, dot, dotColor = '#E24B4A', children, className, ...props }: IconBtnProps) {
  return (
    <button
      aria-label={label}
      className={cn(
        'relative w-[30px] h-[30px] flex items-center justify-center rounded-md border border-[#2d3748] bg-transparent text-[#94a3b8] hover:bg-[#1e2535] transition-colors duration-150 active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#185FA5]',
        className,
      )}
      {...props}
    >
      {children}
      {dot && (
        <span
          className="absolute top-[5px] right-[5px] w-[7px] h-[7px] rounded-full border-[1.5px] border-[#0a0d14]"
          style={{ background: dotColor }}
        />
      )}
    </button>
  )
}

// ── Chip ────────────────────────────────────────────────────────────────────

type ChipColor = 'blue' | 'amber' | 'green' | 'red' | 'gray'
const chipColors: Record<ChipColor, string> = {
  blue:  'bg-[#E6F1FB] text-[#0C447C]',
  amber: 'bg-[#FAEEDA] text-[#633806]',
  green: 'bg-[#EAF3DE] text-[#27500A]',
  red:   'bg-[#FCEBEB] text-[#791F1F]',
  gray:  'bg-[#f1efe8] text-[#5f5e5a]',
}

interface ChipProps { color?: ChipColor; children: React.ReactNode; className?: string }
export function Chip({ color = 'blue', children, className }: ChipProps) {
  return (
    <span className={cn('inline-flex items-center gap-1 text-[10px] font-medium px-[7px] py-[2px] rounded-[4px] leading-[1.4]', chipColors[color], className)}>
      {children}
    </span>
  )
}

// ── Section label ────────────────────────────────────────────────────────────

export function SL({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={cn('text-[10.5px] font-medium text-[#64748b] uppercase tracking-[0.065em] mb-2.5', className)}>
      {children}
    </p>
  )
}

// ── Divider ─────────────────────────────────────────────────────────────────

export function Divider({ className }: { className?: string }) {
  return <div className={cn('h-px bg-[#1e2535] my-4', className)} />
}

// ── KPI card ─────────────────────────────────────────────────────────────────

interface KPIProps { label: string; value: string; valueClass?: string }
export function KPI({ label, value, valueClass }: KPIProps) {
  return (
    <div className="bg-[#111827] rounded-md px-4 py-3">
      <p className="text-[11px] text-[#64748b] mb-1">{label}</p>
      <p className={cn('font-mono text-[18px] font-medium', valueClass ?? 'text-[#e2e8f0]')}>{value}</p>
    </div>
  )
}

// ── Panel card ───────────────────────────────────────────────────────────────

interface PanelProps { children: React.ReactNode; className?: string; title?: React.ReactNode }
export function Panel({ children, className, title }: PanelProps) {
  return (
    <div className={cn('border border-[#1e2535] rounded-lg p-4', className)}>
      {title && <div className="flex items-center gap-2 text-xs font-medium text-[#64748b] mb-3">{title}</div>}
      {children}
    </div>
  )
}

// ── Select input ─────────────────────────────────────────────────────────────

interface SelProps extends React.SelectHTMLAttributes<HTMLSelectElement> { className?: string }
export function Sel({ className, ...props }: SelProps) {
  return (
    <select
      className={cn(
        'text-xs px-2.5 py-[5px] rounded-md border border-[#2d3748] bg-[#111827] text-[#e2e8f0] cursor-pointer transition-colors hover:border-[#4a5568] focus:outline-none focus:border-[#185FA5]',
        className,
      )}
      {...props}
    />
  )
}

// ── Text input ───────────────────────────────────────────────────────────────

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> { className?: string }
export function Input({ className, ...props }: InputProps) {
  return (
    <input
      className={cn(
        'w-full text-xs px-2.5 py-[5px] rounded-md border border-[#2d3748] bg-[#111827] text-[#e2e8f0] placeholder:text-[#475569] transition-colors focus:outline-none focus:border-[#185FA5]',
        className,
      )}
      {...props}
    />
  )
}

// ── Pos/Neg text ─────────────────────────────────────────────────────────────

export function Pos({ v }: { v: number }) {
  return (
    <span className={v >= 0 ? 'text-[#3B6D11]' : 'text-[#A32D2D]'}>
      {v >= 0 ? '+' : ''}{v.toFixed(1)}%
    </span>
  )
}

// ── Dot pulse (typing) ────────────────────────────────────────────────────────

export function DotPulse() {
  return (
    <span className="dot-pulse flex gap-1">
      <span className="w-[5px] h-[5px] rounded-full bg-current" />
      <span className="w-[5px] h-[5px] rounded-full bg-current" />
      <span className="w-[5px] h-[5px] rounded-full bg-current" />
    </span>
  )
}
