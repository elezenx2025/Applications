'use client'

import { useEffect, useState } from 'react'
import { ClockIcon, PhoneIcon, EnvelopeIcon } from '@heroicons/react/24/outline'
import { unwrapList } from '@/lib/unwrap-list'

export default function RenewalsPage() {
  const [policies, setPolicies] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [daysFilter, setDaysFilter] = useState(30)

  useEffect(() => {
    fetchRenewals()
  }, [daysFilter])

  const fetchRenewals = async () => {
    try {
      const response = await fetch(`/api/policies/renewals?days=${daysFilter}`)
      const result = await response.json()
      if (result.success) {
        setPolicies(unwrapList(result.data, 'policies'))
      }
    } catch (error) {
      console.error('Failed to fetch renewals:', error)
    } finally {
      setLoading(false)
    }
  }

  const getDaysColor = (days: number) => {
    if (days <= 7) return 'bg-danger-100 text-danger-800 border-danger-300'
    if (days <= 15) return 'bg-warning-100 text-warning-800 border-warning-300'
    return 'bg-success-100 text-success-800 border-success-300'
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  const totalRenewalValue = policies.reduce((sum: number, policy: any) => sum + policy.totalPremium, 0)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-secondary-900">Policy Renewals</h1>
        <p className="mt-1 text-sm text-secondary-600">
          Manage policies due for renewal
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-sm font-medium text-secondary-600">Total Renewals</p>
          <p className="mt-2 text-3xl font-semibold text-secondary-900">{policies.length}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-sm font-medium text-secondary-600">Total Value</p>
          <p className="mt-2 text-2xl font-semibold text-success-600">
            ₹{(totalRenewalValue / 100000).toFixed(2)}L
          </p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-sm font-medium text-secondary-600">Due in 7 Days</p>
          <p className="mt-2 text-3xl font-semibold text-danger-600">
            {policies.filter((p: any) => p.daysUntilRenewal <= 7).length}
          </p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-sm font-medium text-secondary-600">Due in 15 Days</p>
          <p className="mt-2 text-3xl font-semibold text-warning-600">
            {policies.filter((p: any) => p.daysUntilRenewal <= 15).length}
          </p>
        </div>
      </div>

      {/* Filter */}
      <div className="bg-white rounded-lg shadow p-4">
        <div className="flex items-center space-x-4">
          <label className="text-sm font-medium text-secondary-700">Show renewals due in:</label>
          <select
            value={daysFilter}
            onChange={(e) => setDaysFilter(Number(e.target.value))}
            className="rounded-lg border border-secondary-300 px-4 py-2 focus:border-primary-500 focus:ring-primary-500"
          >
            <option value={7}>7 Days</option>
            <option value={15}>15 Days</option>
            <option value={30}>30 Days</option>
            <option value={60}>60 Days</option>
            <option value={90}>90 Days</option>
          </select>
        </div>
      </div>

      {/* Renewals List */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {policies.map((policy: any) => (
          <div
            key={policy.id}
            className="bg-white rounded-lg shadow-lg hover:shadow-xl transition-shadow duration-200 overflow-hidden"
          >
            <div className={`h-2 ${policy.daysUntilRenewal <= 7 ? 'bg-danger-500' : policy.daysUntilRenewal <= 15 ? 'bg-warning-500' : 'bg-success-500'}`}></div>
            <div className="p-6">
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-secondary-900">
                    {policy.customerName}
                  </h3>
                  <p className="text-sm text-secondary-600">{policy.policyNumber}</p>
                </div>
                <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium border ${getDaysColor(policy.daysUntilRenewal)}`}>
                  <ClockIcon className="h-4 w-4 mr-1" />
                  {policy.daysUntilRenewal} days
                </span>
              </div>

              {/* Policy Details */}
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <p className="text-xs text-secondary-500">Insurance Type</p>
                  <p className="text-sm font-medium text-secondary-900 uppercase">
                    {policy.insuranceType}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-secondary-500">Product</p>
                  <p className="text-sm font-medium text-secondary-900">{policy.productName}</p>
                </div>
                <div>
                  <p className="text-xs text-secondary-500">Premium Amount</p>
                  <p className="text-sm font-semibold text-success-600">
                    {formatCurrency(policy.totalPremium)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-secondary-500">Renewal Date</p>
                  <p className="text-sm font-medium text-danger-600">
                    {formatDate(policy.renewalDate)}
                  </p>
                </div>
              </div>

              {/* Customer Contact */}
              <div className="border-t border-secondary-200 pt-4">
                <p className="text-xs text-secondary-500 mb-2">Customer Contact</p>
                <div className="flex items-center space-x-4">
                  <a
                    href={`tel:${policy.customer.phone}`}
                    className="inline-flex items-center text-sm text-primary-600 hover:text-primary-700"
                  >
                    <PhoneIcon className="h-4 w-4 mr-1" />
                    {policy.customer.phone}
                  </a>
                  <a
                    href={`mailto:${policy.customer.email}`}
                    className="inline-flex items-center text-sm text-primary-600 hover:text-primary-700"
                  >
                    <EnvelopeIcon className="h-4 w-4 mr-1" />
                    Email
                  </a>
                </div>
              </div>

              {/* Agent */}
              {policy.agent && (
                <div className="mt-3 text-xs text-secondary-500">
                  Agent: {policy.agent.name}
                </div>
              )}

              {/* Actions */}
              <div className="mt-4 flex space-x-3">
                <button className="flex-1 bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors text-sm font-medium">
                  Send Reminder
                </button>
                <button className="flex-1 bg-secondary-100 text-secondary-700 px-4 py-2 rounded-lg hover:bg-secondary-200 transition-colors text-sm font-medium">
                  View Policy
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {policies.length === 0 && (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <ClockIcon className="mx-auto h-12 w-12 text-secondary-400" />
          <h3 className="mt-2 text-lg font-medium text-secondary-900">No renewals found</h3>
          <p className="mt-1 text-sm text-secondary-500">
            There are no policies due for renewal in the selected timeframe.
          </p>
        </div>
      )}
    </div>
  )
}




