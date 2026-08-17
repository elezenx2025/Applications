'use client'

import { useEffect, useState } from 'react'
import { 
  UsersIcon, 
  DocumentTextIcon, 
  ClipboardDocumentListIcon,
  CurrencyRupeeIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  ClockIcon,
} from '@heroicons/react/24/outline'
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend } from 'chart.js'
import { Bar, Doughnut, Line } from 'react-chartjs-2'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend)

interface DashboardData {
  kpis: any
  premiumByType: any[]
  businessBySegment: any[]
  expiringPolicies: any[]
  recentLeads: any[]
  monthlyTrend: any[]
  policiesByStatus: any[]
  leadsByStatus: any[]
  topAgents: any[]
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const response = await fetch('/api/dashboard')
      const result = await response.json()
      if (result.success) {
        setData(result.data)
      }
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (!data) {
    return <div className="text-center py-12">Failed to load dashboard data</div>
  }

  const kpiCards = [
    {
      name: 'Total Customers',
      value: data.kpis.totalCustomers,
      change: '+12%',
      trend: 'up',
      icon: UsersIcon,
      color: 'primary',
    },
    {
      name: 'Active Policies',
      value: data.kpis.activePolicies,
      change: '+8%',
      trend: 'up',
      icon: DocumentTextIcon,
      color: 'success',
    },
    {
      name: 'Total Premium',
      value: `₹${(data.kpis.totalPremiumCollected / 100000).toFixed(2)}L`,
      change: '+15%',
      trend: 'up',
      icon: CurrencyRupeeIcon,
      color: 'warning',
    },
    {
      name: 'Pending Claims',
      value: data.kpis.pendingClaims,
      change: '-5%',
      trend: 'down',
      icon: ClipboardDocumentListIcon,
      color: 'danger',
    },
  ]

  // Premium by Type Chart Data
  const premiumTypeData = {
    labels: data.premiumByType.map((item) => item.type.toUpperCase()),
    datasets: [
      {
        label: 'Premium Amount (₹)',
        data: data.premiumByType.map((item) => item.premium),
        backgroundColor: [
          'rgba(59, 130, 246, 0.8)',
          'rgba(34, 197, 94, 0.8)',
          'rgba(245, 158, 11, 0.8)',
          'rgba(239, 68, 68, 0.8)',
          'rgba(139, 92, 246, 0.8)',
        ],
        borderColor: [
          'rgb(59, 130, 246)',
          'rgb(34, 197, 94)',
          'rgb(245, 158, 11)',
          'rgb(239, 68, 68)',
          'rgb(139, 92, 246)',
        ],
        borderWidth: 2,
      },
    ],
  }

  // Business Segmentation Chart Data
  const segmentData = {
    labels: data.businessBySegment.map((item) => item.segment.toUpperCase()),
    datasets: [
      {
        label: 'Premium Amount (₹)',
        data: data.businessBySegment.map((item) => item.premium),
        backgroundColor: [
          'rgba(59, 130, 246, 0.8)',
          'rgba(34, 197, 94, 0.8)',
          'rgba(245, 158, 11, 0.8)',
        ],
      },
    ],
  }

  // Monthly Trend Chart Data
  const monthlyData = {
    labels: data.monthlyTrend.map((item) => item.month),
    datasets: [
      {
        label: 'Premium Collected (₹)',
        data: data.monthlyTrend.map((item) => item.amount),
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        fill: true,
        tension: 0.4,
      },
    ],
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-secondary-900">Dashboard</h1>
        <p className="mt-1 text-sm text-secondary-600">
          Overview of your insurance business
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {kpiCards.map((card) => (
          <div
            key={card.name}
            className="relative overflow-hidden rounded-xl bg-white px-4 py-5 shadow-lg hover:shadow-xl transition-shadow duration-300"
          >
            <div className="flex items-center">
              <div className={`rounded-lg bg-${card.color}-100 p-3`}>
                <card.icon className={`h-6 w-6 text-${card.color}-600`} />
              </div>
              <div className="ml-4 flex-1">
                <p className="text-sm font-medium text-secondary-600">{card.name}</p>
                <p className="mt-1 text-2xl font-semibold text-secondary-900">{card.value}</p>
              </div>
            </div>
            <div className="mt-3 flex items-center">
              {card.trend === 'up' ? (
                <ArrowTrendingUpIcon className="h-4 w-4 text-success-600" />
              ) : (
                <ArrowTrendingDownIcon className="h-4 w-4 text-danger-600" />
              )}
              <span
                className={`ml-1 text-sm font-medium ${
                  card.trend === 'up' ? 'text-success-600' : 'text-danger-600'
                }`}
              >
                {card.change}
              </span>
              <span className="ml-1 text-sm text-secondary-500">vs last month</span>
            </div>
          </div>
        ))}
      </div>

      {/* Business Insights */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Individual vs Corporate */}
        <div className="rounded-xl bg-white p-6 shadow-lg">
          <h2 className="text-lg font-semibold text-secondary-900 mb-4">
            Individual vs Corporate Business
          </h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-primary-50 rounded-lg">
              <div>
                <p className="text-sm font-medium text-secondary-600">Individual Clients</p>
                <p className="text-2xl font-bold text-primary-600">{data.kpis.individualCustomers}</p>
              </div>
              <UsersIcon className="h-10 w-10 text-primary-400" />
            </div>
            <div className="flex items-center justify-between p-3 bg-success-50 rounded-lg">
              <div>
                <p className="text-sm font-medium text-secondary-600">Corporate Clients</p>
                <p className="text-2xl font-bold text-success-600">{data.kpis.corporateCustomers}</p>
              </div>
              <UsersIcon className="h-10 w-10 text-success-400" />
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="rounded-xl bg-white p-6 shadow-lg">
          <h2 className="text-lg font-semibold text-secondary-900 mb-4">Quick Stats</h2>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-secondary-600">Total Leads</span>
              <span className="text-xl font-semibold text-secondary-900">{data.kpis.totalLeads}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-secondary-600">Approved Claims</span>
              <span className="text-xl font-semibold text-success-600">{data.kpis.approvedClaims}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-secondary-600">Expired Policies</span>
              <span className="text-xl font-semibold text-danger-600">{data.kpis.expiredPolicies}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Premium by Insurance Type */}
        <div className="rounded-xl bg-white p-6 shadow-lg">
          <h2 className="text-lg font-semibold text-secondary-900 mb-4">
            Premium by Insurance Type
          </h2>
          <div className="h-64">
            <Bar
              data={premiumTypeData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: { display: false },
                  tooltip: {
                    callbacks: {
                      label: (context) => `₹${(context.parsed.y / 100000).toFixed(2)}L`,
                    },
                  },
                },
                scales: {
                  y: {
                    ticks: {
                      callback: (value) => `₹${(Number(value) / 100000).toFixed(0)}L`,
                    },
                  },
                },
              }}
            />
          </div>
        </div>

        {/* Business Segment Distribution */}
        <div className="rounded-xl bg-white p-6 shadow-lg">
          <h2 className="text-lg font-semibold text-secondary-900 mb-4">
            Business Segment Distribution
          </h2>
          <div className="h-64 flex items-center justify-center">
            <Doughnut
              data={segmentData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: { position: 'bottom' },
                  tooltip: {
                    callbacks: {
                      label: (context) => {
                        const label = context.label || ''
                        const value = context.parsed || 0
                        return `${label}: ₹${(value / 100000).toFixed(2)}L`
                      },
                    },
                  },
                },
              }}
            />
          </div>
        </div>
      </div>

      {/* Monthly Premium Trend */}
      <div className="rounded-xl bg-white p-6 shadow-lg">
        <h2 className="text-lg font-semibold text-secondary-900 mb-4">
          Monthly Premium Trend
        </h2>
        <div className="h-80">
          <Line
            data={monthlyData}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: { display: false },
                tooltip: {
                  callbacks: {
                    label: (context) => `₹${(context.parsed.y / 100000).toFixed(2)}L`,
                  },
                },
              },
              scales: {
                y: {
                  ticks: {
                    callback: (value) => `₹${(Number(value) / 100000).toFixed(0)}L`,
                  },
                },
              },
            }}
          />
        </div>
      </div>

      {/* Policies Expiring Soon & Recent Leads */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Policies Expiring Soon */}
        <div className="rounded-xl bg-white p-6 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-secondary-900">Policies Due for Renewal</h2>
            <ClockIcon className="h-6 w-6 text-warning-500" />
          </div>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {data.expiringPolicies.slice(0, 5).map((policy: any) => (
              <div key={policy.id} className="border-l-4 border-warning-500 bg-warning-50 p-3 rounded">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-medium text-secondary-900">{policy.customerName}</p>
                    <p className="text-sm text-secondary-600">{policy.policyNumber}</p>
                    <p className="text-xs text-secondary-500">{policy.insuranceType.toUpperCase()}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-warning-600">
                      {formatDate(policy.renewalDate)}
                    </p>
                    <p className="text-xs text-secondary-500">{formatCurrency(policy.totalPremium)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Leads */}
        <div className="rounded-xl bg-white p-6 shadow-lg">
          <h2 className="text-lg font-semibold text-secondary-900 mb-4">Recent Leads</h2>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {data.recentLeads.slice(0, 5).map((lead: any) => (
              <div key={lead.id} className="border-l-4 border-primary-500 bg-primary-50 p-3 rounded">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-medium text-secondary-900">{lead.name}</p>
                    <p className="text-sm text-secondary-600">{lead.email}</p>
                    <p className="text-xs text-secondary-500">{lead.insuranceType.toUpperCase()}</p>
                  </div>
                  <div className="text-right">
                    <span className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium
                      ${lead.status === 'new' ? 'bg-primary-100 text-primary-700' : ''}
                      ${lead.status === 'contacted' ? 'bg-warning-100 text-warning-700' : ''}
                      ${lead.status === 'qualified' ? 'bg-success-100 text-success-700' : ''}
                    `}>
                      {lead.status.toUpperCase()}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

