'use client'

import { useEffect, useState } from 'react'
import { MagnifyingGlassIcon, FunnelIcon } from '@heroicons/react/24/outline'
import { unwrapList } from '@/lib/unwrap-list'

export default function LeadsPage() {
  const [leads, setLeads] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState({ status: '', insuranceType: '', priority: '' })
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    fetchLeads()
  }, [filter])

  const fetchLeads = async () => {
    try {
      const params = new URLSearchParams()
      if (filter.status) params.append('status', filter.status)
      if (filter.insuranceType) params.append('insuranceType', filter.insuranceType)
      if (filter.priority) params.append('priority', filter.priority)

      const response = await fetch(`/api/leads?${params}`)
      const result = await response.json()
      if (result.success) {
        setLeads(unwrapList(result.data, 'leads'))
      }
    } catch (error) {
      console.error('Failed to fetch leads:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredLeads = leads.filter((lead: any) =>
    lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    lead.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    lead.phone.includes(searchTerm)
  )

  const getStatusColor = (status: string) => {
    const colors: any = {
      new: 'bg-primary-100 text-primary-800',
      contacted: 'bg-warning-100 text-warning-800',
      qualified: 'bg-success-100 text-success-800',
      proposal: 'bg-purple-100 text-purple-800',
      won: 'bg-success-100 text-success-800',
      lost: 'bg-danger-100 text-danger-800',
    }
    return colors[status] || 'bg-secondary-100 text-secondary-800'
  }

  const getPriorityColor = (priority: string) => {
    const colors: any = {
      high: 'bg-danger-100 text-danger-800',
      medium: 'bg-warning-100 text-warning-800',
      low: 'bg-success-100 text-success-800',
    }
    return colors[priority] || 'bg-secondary-100 text-secondary-800'
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-secondary-900">Leads Management</h1>
        <p className="mt-1 text-sm text-secondary-600">
          Track and manage your insurance leads
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-sm font-medium text-secondary-600">Total Leads</p>
          <p className="mt-2 text-3xl font-semibold text-secondary-900">{leads.length}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-sm font-medium text-secondary-600">New Leads</p>
          <p className="mt-2 text-3xl font-semibold text-primary-600">
            {leads.filter((l: any) => l.status === 'new').length}
          </p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-sm font-medium text-secondary-600">Qualified</p>
          <p className="mt-2 text-3xl font-semibold text-success-600">
            {leads.filter((l: any) => l.status === 'qualified').length}
          </p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-sm font-medium text-secondary-600">Converted</p>
          <p className="mt-2 text-3xl font-semibold text-success-600">
            {leads.filter((l: any) => l.status === 'won').length}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          <div>
            <label className="block text-sm font-medium text-secondary-700 mb-2">Search</label>
            <div className="relative">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search leads..."
                className="w-full rounded-lg border border-secondary-300 px-4 py-2 pl-10 focus:border-primary-500 focus:ring-primary-500"
              />
              <MagnifyingGlassIcon className="absolute left-3 top-2.5 h-5 w-5 text-secondary-400" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-secondary-700 mb-2">Status</label>
            <select
              value={filter.status}
              onChange={(e) => setFilter({ ...filter, status: e.target.value })}
              className="w-full rounded-lg border border-secondary-300 px-4 py-2 focus:border-primary-500 focus:ring-primary-500"
            >
              <option value="">All Status</option>
              <option value="new">New</option>
              <option value="contacted">Contacted</option>
              <option value="qualified">Qualified</option>
              <option value="proposal">Proposal</option>
              <option value="won">Won</option>
              <option value="lost">Lost</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-secondary-700 mb-2">Insurance Type</label>
            <select
              value={filter.insuranceType}
              onChange={(e) => setFilter({ ...filter, insuranceType: e.target.value })}
              className="w-full rounded-lg border border-secondary-300 px-4 py-2 focus:border-primary-500 focus:ring-primary-500"
            >
              <option value="">All Types</option>
              <option value="health">Health</option>
              <option value="motor">Motor</option>
              <option value="life">Life</option>
              <option value="fire">Fire</option>
              <option value="marine">Marine</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-secondary-700 mb-2">Priority</label>
            <select
              value={filter.priority}
              onChange={(e) => setFilter({ ...filter, priority: e.target.value })}
              className="w-full rounded-lg border border-secondary-300 px-4 py-2 focus:border-primary-500 focus:ring-primary-500"
            >
              <option value="">All Priorities</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Leads Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-secondary-200">
            <thead className="bg-secondary-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                  Lead Information
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                  Insurance Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                  Priority
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                  Agent
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                  Expected Value
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-secondary-200">
              {filteredLeads.map((lead: any) => (
                <tr key={lead.id} className="hover:bg-secondary-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-secondary-900">{lead.name}</div>
                      <div className="text-sm text-secondary-500">{lead.email}</div>
                      <div className="text-xs text-secondary-400">{lead.phone}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm font-medium text-secondary-900">
                      {lead.insuranceType.toUpperCase()}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${getStatusColor(lead.status)}`}>
                      {lead.status.toUpperCase()}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${getPriorityColor(lead.priority)}`}>
                      {lead.priority.toUpperCase()}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-secondary-900">{lead.agent?.name || 'Unassigned'}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-secondary-900">
                      {lead.expectedValue ? `₹${(lead.expectedValue / 1000).toFixed(0)}K` : '-'}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}




