'use client'
import { useRef, useEffect, useCallback } from 'react'
import { cn } from '@/src/lib/utils'

export type TabId =
  | 'portfolio' | 'factsheet' | 'sectors'
  | 'performance' | 'alerts' | 'news'
  | 'fundinfo' | 'ai' | 'upgrades'

const TABS: { id: TabId; label: string }[] = [
  { id: 'portfolio',   label: 'Portfolio'      },
  { id: 'factsheet',   label: 'Factsheet diff' },
  { id: 'sectors',     label: 'Sectors'        },
  { id: 'performance', label: 'Performance'    },
  { id: 'alerts',      label: 'Alerts'         },
  { id: 'news',        label: 'News'           },
  { id: 'fundinfo',    label: 'Fund info'      },
  { id: 'ai',          label: 'AI analysis'    },
  { id: 'upgrades',    label: 'Upgrades'       },
]

interface NavProps {
  active: TabId
  onChange: (id: TabId) => void
  unreadAlerts?: number
}

export default function Nav({ active, onChange, unreadAlerts = 0 }: NavProps) {
  const navRef  = useRef<HTMLDivElement>(null)
  const inkRef  = useRef<HTMLDivElement>(null)
  const tabsRef = useRef<Map<TabId, HTMLButtonElement>>(new Map())

  const moveInk = useCallback((id: TabId) => {
    const nav = navRef.current
    const ink = inkRef.current
    const btn = tabsRef.current.get(id)
    if (!nav || !ink || !btn) return
    const nr = nav.getBoundingClientRect()
    const br = btn.getBoundingClientRect()
    ink.style.width     = `${br.width}px`
    ink.style.transform = `translateX(${br.left - nr.left + nav.scrollLeft}px)`
  }, [])

  // Move ink on active change
  useEffect(() => { moveInk(active) }, [active, moveInk])

  // Move ink on resize
  useEffect(() => {
    const ro = new ResizeObserver(() => moveInk(active))
    if (navRef.current) ro.observe(navRef.current)
    return () => ro.disconnect()
  }, [active, moveInk])

  return (
    <nav
      ref={navRef}
      className="relative flex border-b border-[#1e2535] px-5 overflow-x-auto scrollbar-none"
      aria-label="Main navigation"
    >
      {/* Sliding ink underline — moves via transform only (Emil rule) */}
      <div
        ref={inkRef}
        className="nav-ink absolute bottom-0 h-[1.5px] bg-[#185FA5] rounded-t-sm pointer-events-none"
        aria-hidden="true"
      />

      {TABS.map(({ id, label }) => (
        <button
          key={id}
          ref={el => { if (el) tabsRef.current.set(id, el) }}
          role="tab"
          aria-selected={active === id}
          onClick={() => onChange(id)}
          className={cn(
            'relative bottom-[-0.5px] px-3.5 py-2 text-[12.5px] whitespace-nowrap border-none bg-transparent cursor-pointer font-[inherit] transition-colors duration-150 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#185FA5] rounded-sm',
            active === id
              ? 'text-[#185FA5] font-medium'
              : 'text-[#64748b] hover:text-[#e2e8f0]',
          )}
        >
          {label}
          {id === 'alerts' && unreadAlerts > 0 && (
            <span className="ml-1.5 bg-[#FAEEDA] text-[#633806] text-[10px] font-medium px-1.5 py-0.5 rounded">
              {unreadAlerts}
            </span>
          )}
        </button>
      ))}
    </nav>
  )
}
