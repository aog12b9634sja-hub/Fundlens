'use client'
import Head from 'next/head'
import { useState } from 'react'
import Nav, { TabId } from '@/src/components/Nav'
import Header from '@/src/components/Header'
import { usePortfolio } from '@/src/lib/usePortfolio'
import Portfolio from '@/src/components/tabs/Portfolio'
import FactsheetDiff from '@/src/components/tabs/FactsheetDiff'
import {
  SectorsTab, PerformanceTab, AlertsTab,
  NewsTab, FundInfoTab, AITab, UpgradesTab,
} from '@/src/components/tabs/AllTabs'
import { AlertPreferences } from '@/src/types'
import { patchPortfolio } from '@/src/lib/utils'

export default function Home() {
  const [tab, setTab] = useState<TabId>('portfolio')
  const {
    portfolio, loading,
    addFund, removeFund,
    dismissAlert, unreadCount,
  } = usePortfolio()

  async function handlePrefChange(prefs: AlertPreferences) {
    await patchPortfolio({ alertPreferences: prefs })
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0d14] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 bg-[#185FA5] rounded-lg flex items-center justify-center animate-pulse">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M2 12L6 7L9 10L12 5L14 7" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              <circle cx="14" cy="4" r="1.5" fill="white"/>
            </svg>
          </div>
          <p className="text-xs text-[#475569]">Loading portfolio…</p>
        </div>
      </div>
    )
  }

  return (
    <>
      <Head>
        <title>FundLens — Mutual Fund Intelligence</title>
      </Head>

      <div className="min-h-screen bg-[#0a0d14] flex flex-col">
        {/* App shell — max width centered, full height */}
        <div className="w-full max-w-4xl mx-auto flex flex-col min-h-screen border-x border-[#1e2535]">

          <Header
            arn={portfolio.arn}
            unreadAlerts={unreadCount}
            onAlerts={() => setTab('alerts')}
            onAI={() => setTab('ai')}
          />

          <Nav active={tab} onChange={setTab} unreadAlerts={unreadCount} />

          <main className="flex-1 px-5 py-4 overflow-y-auto">
            {tab === 'portfolio' && (
              <Portfolio
                funds={portfolio.funds}
                onAdd={addFund}
                onRemove={removeFund}
              />
            )}
            {tab === 'factsheet' && (
              <FactsheetDiff funds={portfolio.funds} />
            )}
            {tab === 'sectors' && (
              <SectorsTab funds={portfolio.funds} />
            )}
            {tab === 'performance' && (
              <PerformanceTab funds={portfolio.funds} />
            )}
            {tab === 'alerts' && (
              <AlertsTab
                alerts={portfolio.alerts}
                prefs={portfolio.alertPreferences}
                onDismiss={dismissAlert}
                onPrefChange={handlePrefChange}
              />
            )}
            {tab === 'news' && (
              <NewsTab funds={portfolio.funds} />
            )}
            {tab === 'fundinfo' && (
              <FundInfoTab funds={portfolio.funds} />
            )}
            {tab === 'ai' && (
              <AITab funds={portfolio.funds} />
            )}
            {tab === 'upgrades' && (
              <UpgradesTab />
            )}
          </main>

          {/* Footer */}
          <footer className="px-5 py-3 border-t border-[#1e2535] flex items-center justify-between">
            <span className="text-[11px] text-[#334155]">
              FundLens · {portfolio.arn} · Data: May 2025 factsheets
            </span>
            <span className="text-[11px] text-[#334155]">
              AI by Claude · Built for Indian MFDs
            </span>
          </footer>
        </div>
      </div>
    </>
  )
}
