'use client'
import { useState, useEffect, useCallback } from 'react'
import { Portfolio, Fund, Alert } from '@/src/types'
import { DEFAULT_PORTFOLIO } from '@/src/lib/data'
import { fetchPortfolio, savePortfolio } from '@/src/lib/utils'

export function usePortfolio() {
  const [portfolio, setPortfolio] = useState<Portfolio>(DEFAULT_PORTFOLIO)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPortfolio()
      .then((data: Portfolio) => { if (data) setPortfolio(data) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const persist = useCallback((next: Portfolio) => {
    setPortfolio(next)
    savePortfolio(next).catch(() => {})
  }, [])

  const addFund = useCallback((fund: Fund) => {
    persist({ ...portfolio, funds: [...portfolio.funds, fund] })
  }, [portfolio, persist])

  const removeFund = useCallback((id: string) => {
    persist({ ...portfolio, funds: portfolio.funds.filter(f => f.id !== id) })
  }, [portfolio, persist])

  const updateFund = useCallback((id: string, updates: Partial<Fund>) => {
    persist({
      ...portfolio,
      funds: portfolio.funds.map(f => f.id === id ? { ...f, ...updates } : f),
    })
  }, [portfolio, persist])

  const markAlertRead = useCallback((alertId: string) => {
    persist({
      ...portfolio,
      alerts: portfolio.alerts.map(a => a.id === alertId ? { ...a, read: true } : a),
    })
  }, [portfolio, persist])

  const dismissAlert = useCallback((alertId: string) => {
    persist({
      ...portfolio,
      alerts: portfolio.alerts.filter(a => a.id !== alertId),
    })
  }, [portfolio, persist])

  const updateARN = useCallback((arn: string) => {
    persist({ ...portfolio, arn })
  }, [portfolio, persist])

  const unreadCount = portfolio.alerts.filter((a: Alert) => !a.read).length

  return {
    portfolio, loading,
    addFund, removeFund, updateFund,
    markAlertRead, dismissAlert,
    updateARN, unreadCount,
    persist,
  }
}
