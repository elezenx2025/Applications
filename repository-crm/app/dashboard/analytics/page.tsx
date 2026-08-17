'use client'

import { useEffect, useState } from 'react'
import { 
  ChartBarIcon, 
  ArrowTrendingUpIcon, 
  ArrowTrendingDownIcon,
  LightBulbIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
} from '@heroicons/react/24/outline'
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend } from 'chart.js'
import { Line, Bar, Doughnut } from 'react-chartjs-2'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend)

export default function AnalyticsPage() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAnalytics()
  }, [])

  const fetchAnalytics = async () => {
    try {
      const response = await fetch('/api/analytics')
      const result = await response.json()
      if (result.success) {
        setData(result.data)
      }
    } catch (error) {
      console.error('Failed to fetch analytics:', error)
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
    return <div className="text-center py-12">Failed to load analytics data</div>
  }

  // Monthly Growth Chart
  const monthlyGrowthData = {
    labels: data.monthlyGrowth.map((m: any) => m.month),
    datasets: [
      {
        label: 'Revenue (₹)',
        data: data.monthlyGrowth.map((m: any) => m.revenue),
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        fill: true,
        yAxisID: 'y',
      },
      {
        label: 'Policies',
        data: data.monthlyGrowth.map((m: any) => m.policies),
        borderColor: 'rgb(34, 197, 94)',
        backgroundColor: 'rgba(34, 197, 94, 0.1)',
        fill: true,
        yAxisID: 'y1',
      },
    ],
  }

  // Customer Segmentation
  const segmentationData = {
    labels: data.customerSegmentation.map((s: any) => `${s.segment || 'N/A'} - ${s.customerType}`),
    datasets: [
      {
        data: data.customerSegmentation.map((s: any) => s._count),
        backgroundColor: [
          'rgba(59, 130, 246, 0.8)',
          'rgba(34, 197, 94, 0.8)',
          'rgba(245, 158, 11, 0.8)',
          'rgba(239, 68, 68, 0.8)',
          'rgba(139, 92, 246, 0.8)',
          'rgba(236, 72, 153, 0.8)',
        ],
      },
    ],
  }

  // Policy Distribution
  const policyDistributionData = {
    labels: data.policyDistribution.map((p: any) => `${p.insuranceType.toUpperCase()} - ${p.policyType}`),
    datasets: [
      {
        label: 'Premium (₹)',
        data: data.policyDistribution.map((p: any) => p._sum.totalPremium || 0),
        backgroundColor: [
          'rgba(59, 130, 246, 0.8)',
          'rgba(34, 197, 94, 0.8)',
          'rgba(245, 158, 11, 0.8)',
          'rgba(239, 68, 68, 0.8)',
          'rgba(139, 92, 246, 0.8)',
        ],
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

  const getInsightIcon = (trend: string) => {
    if (trend === 'good') return <CheckCircleIcon className="h-6 w-6 text-success-600" />
    if (trend === 'warning') return <ExclamationTriangleIcon className="h-6 w-6 text-warning-600" />
    if (trend === 'up') return <ArrowTrendingUpIcon className="h-6 w-6 text-success-600" />
    if (trend === 'down') return <ArrowTrendingDownIcon className="h-6 w-6 text-danger-600" />
    return <LightBulbIcon className="h-6 w-6 text-primary-600" />
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-secondary-900">AI Analytics & Reports</h1>
        <p className="mt-1 text-sm text-secondary-600">
          Intelligent insights and predictive analytics for your business
        </p>
      </div>

      {/* AI Insights */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-800 rounded-xl shadow-lg p-6 text-white">
        <div className="flex items-center mb-4">
          <LightBulbIcon className="h-8 w-8 mr-3" />
          <h2 className="text-2xl font-bold">AI-Powered Insights</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {data.insights.map((insight: any, index: number) => (
            <div key={index} className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
              <div className="flex items-start">
                <div className="flex-shrink-0 mt-1">
                  {getInsightIcon(insight.trend)}
                </div>
                <div className="ml-3">
                  <h3 className="text-lg font-semibold">{insight.title}</h3>
                  <p className="mt-1 text-sm text-white/90">{insight.message}</p>
                  <p className="mt-2 text-xl font-bold">{insight.value.toFixed(1)}%</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <p className="text-sm font-medium text-secondary-600">Total Revenue</p>
          <p className="mt-2 text-2xl font-bold text-success-600">
            {formatCurrency(data.summary.totalRevenue)}
          </p>
        </div>
        <div className="bg-white rounded-lg shadow-lg p-6">
          <p className="text-sm font-medium text-secondary-600">Renewal Rate</p>
          <p className="mt-2 text-2xl font-bold text-primary-600">
            {data.summary.renewalRate.toFixed(1)}%
          </p>
        </div>
        <div className="bg-white rounded-lg shadow-lg p-6">
          <p className="text-sm font-medium text-secondary-600">Conversion Rate</p>
          <p className="mt-2 text-2xl font-bold text-success-600">
            {data.summary.conversionRate.toFixed(1)}%
          </p>
        </div>
        <div className="bg-white rounded-lg shadow-lg p-6">
          <p className="text-sm font-medium text-secondary-600">Claim Ratio</p>
          <p className="mt-2 text-2xl font-bold text-warning-600">
            {data.summary.claimRatio.toFixed(1)}%
          </p>
        </div>
        <div className="bg-white rounded-lg shadow-lg p-6">
          <p className="text-sm font-medium text-secondary-600">High Value Policies</p>
          <p className="mt-2 text-2xl font-bold text-primary-600">
            {data.summary.highValuePolicies}
          </p>
        </div>
        <div className="bg-white rounded-lg shadow-lg p-6">
          <p className="text-sm font-medium text-secondary-600">Pending Claims Value</p>
          <p className="mt-2 text-2xl font-bold text-danger-600">
            {formatCurrency(data.summary.pendingClaimsValue)}
          </p>
        </div>
      </div>

      {/* Monthly Growth Trend */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h2 className="text-lg font-semibold text-secondary-900 mb-4">
          12-Month Growth Trend
        </h2>
        <div className="h-80">
          <Line
            data={monthlyGrowthData}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              interaction: {
                mode: 'index',
                intersect: false,
              },
              scales: {
                y: {
                  type: 'linear',
                  display: true,
                  position: 'left',
                  title: { display: true, text: 'Revenue (₹)' },
                  ticks: {
                    callback: (value) => `₹${(Number(value) / 100000).toFixed(0)}L`,
                  },
                },
                y1: {
                  type: 'linear',
                  display: true,
                  position: 'right',
                  title: { display: true, text: 'Policies' },
                  grid: { drawOnChartArea: false },
                },
              },
            }}
          />
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Policy Distribution */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-lg font-semibold text-secondary-900 mb-4">
            Policy Distribution by Type
          </h2>
          <div className="h-64">
            <Bar
              data={policyDistributionData}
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

        {/* Customer Segmentation */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-lg font-semibold text-secondary-900 mb-4">
            Customer Segmentation
          </h2>
          <div className="h-64 flex items-center justify-center">
            <Doughnut
              data={segmentationData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: { position: 'bottom' },
                },
              }}
            />
          </div>
        </div>
      </div>

      {/* Agent Performance */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h2 className="text-lg font-semibold text-secondary-900 mb-4">
          Top Performing Agents
        </h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-secondary-200">
            <thead className="bg-secondary-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase">
                  Agent
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase">
                  Policies
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase">
                  Leads
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase">
                  Commission Earned
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-secondary-200">
              {data.agentPerformance.slice(0, 10).map((agent: any) => (
                <tr key={agent.id} className="hover:bg-secondary-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-secondary-900">{agent.name}</div>
                      <div className="text-sm text-secondary-500">{agent.email}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-secondary-900">
                    {agent.totalPolicies}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-secondary-900">
                    {agent.totalLeads}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-success-600">
                    {formatCurrency(agent.totalCommission)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Geographic Distribution */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h2 className="text-lg font-semibold text-secondary-900 mb-4">
          Geographic Distribution (Top 10 Locations)
        </h2>
        <div className="space-y-3">
          {data.geographicDistribution.slice(0, 10).map((location: any, index: number) => (
            <div key={index} className="flex items-center justify-between p-3 bg-secondary-50 rounded-lg">
              <div>
                <p className="font-medium text-secondary-900">
                  {location.city}, {location.state}
                </p>
                <p className="text-sm text-secondary-600">{location._count} customers</p>
              </div>
              <div className="text-right">
                <p className="font-semibold text-success-600">
                  {formatCurrency(location._sum.totalPremium || 0)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

