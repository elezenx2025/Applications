'use client'

import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  ArrowPathIcon,
  BanknotesIcon,
  BuildingLibraryIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  MagnifyingGlassIcon,
  XCircleIcon,
} from '@heroicons/react/24/outline'
import { bankLines as seedBank, disbursements as seedPayouts } from '@/lib/demo-data'
import { runReconciliation, unmatchedBankLines } from '@/lib/reconcile'
import type { BankLine, ReconRow, ReconStatus } from '@/lib/types'

const inr = (amount: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount)

const statusStyles: Record<ReconStatus, string> = {
  matched: 'bg-emerald-100 text-emerald-800',
  unmatched: 'bg-amber-100 text-amber-800',
  exception: 'bg-red-100 text-red-800',
}

export default function ReconPage() {
  const router = useRouter()
  const [ready, setReady] = useState(false)
  const [rows, setRows] = useState<ReconRow[]>(() => runReconciliation(seedPayouts, seedBank))
  const [filter, setFilter] = useState<'all' | ReconStatus>('all')
  const [query, setQuery] = useState('')
  const [selectedPayout, setSelectedPayout] = useState<string | null>(null)

  useEffect(() => {
    if (localStorage.getItem('recon-auth') !== 'true') {
      router.replace('/login')
      return
    }
    setReady(true)
  }, [router])

  const extras = unmatchedBankLines(seedBank, rows)

  const stats = useMemo(() => {
    const matched = rows.filter((row) => row.status === 'matched')
    const unmatched = rows.filter((row) => row.status === 'unmatched')
    const exceptions = rows.filter((row) => row.status === 'exception')
    const total = rows.reduce((sum, row) => sum + row.disbursement.amount, 0)
    const matchedAmt = matched.reduce((sum, row) => sum + row.disbursement.amount, 0)
    return {
      total,
      matched: matched.length,
      unmatched: unmatched.length,
      exceptions: exceptions.length,
      matchPct: rows.length ? Math.round((matched.length / rows.length) * 100) : 0,
      matchedAmt,
    }
  }, [rows])

  const visible = rows.filter((row) => {
    if (filter !== 'all' && row.status !== filter) return false
    const hay = `${row.disbursement.payoutRef} ${row.disbursement.beneficiary} ${row.disbursement.utr || ''} ${row.disbursement.policyOrClaim}`.toLowerCase()
    return hay.includes(query.toLowerCase())
  })

  const autoMatch = () => {
    setRows(runReconciliation(seedPayouts, seedBank, []))
    setSelectedPayout(null)
  }

  const clearMatch = (id: string) => {
    setRows((current) =>
      current.map((row) =>
        row.disbursement.id === id
          ? { disbursement: row.disbursement, status: 'unmatched', reason: 'Manually unmatched' }
          : row
      )
    )
  }

  const attachBank = (payoutId: string, bank: BankLine) => {
    setRows((current) =>
      current.map((row) => {
        if (row.disbursement.id !== payoutId) return row
        const mismatch = Math.abs(bank.credit - row.disbursement.amount) > 1
        return {
          disbursement: row.disbursement,
          bankLine: bank,
          status: mismatch ? 'exception' : 'matched',
          reason: mismatch
            ? `Amount mismatch: payout ₹${row.disbursement.amount.toLocaleString('en-IN')} vs bank ₹${bank.credit.toLocaleString('en-IN')}`
            : undefined,
        }
      })
    )
    setSelectedPayout(null)
  }

  const logout = () => {
    localStorage.removeItem('recon-auth')
    router.push('/login')
  }

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-primary-600" />
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      <header className="border-b border-secondary-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-primary-600 p-2 text-white">
              <BuildingLibraryIcon className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-secondary-900">Deburse Recon</h1>
              <p className="text-xs text-secondary-500">Insurance disbursement reconciliation</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={autoMatch}
              className="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-3 py-2 text-sm font-medium text-white hover:bg-primary-700"
            >
              <ArrowPathIcon className="h-4 w-4" />
              Auto-match
            </button>
            <button onClick={logout} className="text-sm text-secondary-600 hover:text-secondary-900">
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Stat label="Payouts" value={String(rows.length)} hint={inr(stats.total)} icon={BanknotesIcon} />
          <Stat label="Matched" value={String(stats.matched)} hint={`${stats.matchPct}% · ${inr(stats.matchedAmt)}`} icon={CheckCircleIcon} tone="emerald" />
          <Stat label="Unmatched" value={String(stats.unmatched)} hint="Awaiting bank credit" icon={XCircleIcon} tone="amber" />
          <Stat label="Exceptions" value={String(stats.exceptions)} hint="UTR found, amount differs" icon={ExclamationTriangleIcon} tone="red" />
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            {(['all', 'matched', 'unmatched', 'exception'] as const).map((key) => (
              <button
                key={key}
                onClick={() => setFilter(key)}
                className={`rounded-full px-3 py-1.5 text-sm font-medium capitalize ${
                  filter === key ? 'bg-primary-600 text-white' : 'bg-white text-secondary-700 ring-1 ring-secondary-200'
                }`}
              >
                {key === 'exception' ? 'exceptions' : key}
              </button>
            ))}
          </div>
          <div className="relative">
            <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-secondary-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search payout, UTR, beneficiary…"
              className="w-full rounded-lg border border-secondary-300 py-2 pl-9 pr-3 text-sm sm:w-80"
            />
          </div>
        </div>

        <div className="overflow-hidden rounded-xl bg-white shadow">
          <table className="min-w-full divide-y divide-secondary-200">
            <thead className="bg-secondary-50">
              <tr>
                {['Payout', 'Beneficiary', 'Amount', 'UTR', 'Bank credit', 'Status', 'Action'].map((head) => (
                  <th key={head} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-secondary-500">
                    {head}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-secondary-100">
              {visible.map((row) => (
                <tr key={row.disbursement.id} className="hover:bg-secondary-50">
                  <td className="px-4 py-3">
                    <div className="text-sm font-medium text-secondary-900">{row.disbursement.payoutRef}</div>
                    <div className="text-xs uppercase text-secondary-500">
                      {row.disbursement.type} · {row.disbursement.policyOrClaim}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <div>{row.disbursement.beneficiary}</div>
                    <div className="text-xs text-secondary-500">{row.disbursement.insurer}</div>
                  </td>
                  <td className="px-4 py-3 text-sm font-semibold">{inr(row.disbursement.amount)}</td>
                  <td className="px-4 py-3 font-mono text-xs">{row.disbursement.utr || '—'}</td>
                  <td className="px-4 py-3 text-sm">
                    {row.bankLine ? (
                      <div>
                        <div>{inr(row.bankLine.credit)}</div>
                        <div className="text-xs text-secondary-500">{row.bankLine.valueDate}</div>
                      </div>
                    ) : (
                      <span className="text-secondary-400">Not on statement</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${statusStyles[row.status]}`}>
                      {row.status}
                    </span>
                    {row.reason && <p className="mt-1 max-w-xs text-xs text-secondary-500">{row.reason}</p>}
                  </td>
                  <td className="px-4 py-3 text-sm">
                    {row.status === 'matched' || row.status === 'exception' ? (
                      <button onClick={() => clearMatch(row.disbursement.id)} className="text-primary-600 hover:underline">
                        Unmatch
                      </button>
                    ) : (
                      <button
                        onClick={() => setSelectedPayout(row.disbursement.id)}
                        className="text-primary-600 hover:underline"
                      >
                        Match to bank
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <section className="rounded-xl bg-white p-5 shadow">
          <h2 className="text-sm font-semibold text-secondary-900">Unapplied bank credits</h2>
          <p className="mb-4 text-xs text-secondary-500">
            Credits on the disbursement account that are not linked to a payout batch.
          </p>
          {extras.length === 0 ? (
            <p className="text-sm text-secondary-500">All bank credits are applied.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="text-left text-xs uppercase text-secondary-500">
                    <th className="py-2">Date</th>
                    <th>Narration</th>
                    <th>UTR</th>
                    <th>Credit</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {extras.map((line) => (
                    <tr key={line.id} className="border-t border-secondary-100">
                      <td className="py-2">{line.valueDate}</td>
                      <td>{line.narration}</td>
                      <td className="font-mono text-xs">{line.utr || '—'}</td>
                      <td className="font-medium">{inr(line.credit)}</td>
                      <td>
                        {selectedPayout && (
                          <button
                            onClick={() => attachBank(selectedPayout, line)}
                            className="text-primary-600 hover:underline"
                          >
                            Apply to selected payout
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {selectedPayout && (
            <p className="mt-3 text-xs text-primary-700">
              Select a bank credit to attach to payout{' '}
              {rows.find((row) => row.disbursement.id === selectedPayout)?.disbursement.payoutRef}.
            </p>
          )}
        </section>
      </main>
    </div>
  )
}

function Stat({
  label,
  value,
  hint,
  icon: Icon,
  tone = 'primary',
}: {
  label: string
  value: string
  hint: string
  icon: typeof BanknotesIcon
  tone?: 'primary' | 'emerald' | 'amber' | 'red'
}) {
  const tones = {
    primary: 'bg-primary-50 text-primary-700',
    emerald: 'bg-emerald-50 text-emerald-700',
    amber: 'bg-amber-50 text-amber-700',
    red: 'bg-red-50 text-red-700',
  }
  return (
    <div className="rounded-xl bg-white p-4 shadow">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-secondary-500">{label}</p>
          <p className="mt-1 text-2xl font-semibold text-secondary-900">{value}</p>
          <p className="mt-1 text-xs text-secondary-500">{hint}</p>
        </div>
        <div className={`rounded-lg p-2 ${tones[tone]}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  )
}
