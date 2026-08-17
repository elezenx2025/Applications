'use client'

import { useEffect, useState } from 'react'
import { UsersIcon, BuildingOfficeIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline'
import { unwrapList } from '@/lib/unwrap-list'

export default function CustomersPage() {
  const [customers, setCustomers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('')
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    fetchCustomers()
  }, [filter])

  const fetchCustomers = async () => {
    try {
      const params = new URLSearchParams()
      if (filter) params.append('type', filter)

      const response = await fetch(`/api/customers?${params}`)
      const result = await response.json()
      if (result.success) {
        setCustomers(unwrapList(result.data, 'customers'))
      }
    } catch (error) {
      console.error('Failed to fetch customers:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredCustomers = customers.filter((customer: any) => {
    const searchLower = searchTerm.toLowerCase()
    if (customer.customerType === 'individual') {
      return (
        customer.firstName?.toLowerCase().includes(searchLower) ||
        customer.lastName?.toLowerCase().includes(searchLower) ||
        customer.email.toLowerCase().includes(searchLower) ||
        customer.phone.includes(searchTerm)
      )
    } else {
      return (
        customer.companyName?.toLowerCase().includes(searchLower) ||
        customer.email.toLowerCase().includes(searchLower) ||
        customer.phone.includes(searchTerm)
      )
    }
  })

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  const individualCustomers = customers.filter((c: any) => c.customerType === 'individual')
  const corporateCustomers = customers.filter((c: any) => c.customerType === 'corporate')

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-secondary-900">Customer Management</h1>
        <p className="mt-1 text-sm text-secondary-600">
          Manage individual and corporate clients
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-sm font-medium text-secondary-600">Total Customers</p>
          <p className="mt-2 text-3xl font-semibold text-secondary-900">{customers.length}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <UsersIcon className="h-8 w-8 text-primary-600 mr-3" />
            <div>
              <p className="text-sm font-medium text-secondary-600">Individual</p>
              <p className="mt-1 text-2xl font-semibold text-primary-600">
                {individualCustomers.length}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <BuildingOfficeIcon className="h-8 w-8 text-success-600 mr-3" />
            <div>
              <p className="text-sm font-medium text-secondary-600">Corporate</p>
              <p className="mt-1 text-2xl font-semibold text-success-600">
                {corporateCustomers.length}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-sm font-medium text-secondary-600">Active Customers</p>
          <p className="mt-2 text-3xl font-semibold text-success-600">
            {customers.filter((c: any) => c.status === 'active').length}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label className="block text-sm font-medium text-secondary-700 mb-2">Search</label>
            <div className="relative">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search customers..."
                className="w-full rounded-lg border border-secondary-300 px-4 py-2 pl-10 focus:border-primary-500 focus:ring-primary-500"
              />
              <MagnifyingGlassIcon className="absolute left-3 top-2.5 h-5 w-5 text-secondary-400" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-secondary-700 mb-2">
              Customer Type
            </label>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="w-full rounded-lg border border-secondary-300 px-4 py-2 focus:border-primary-500 focus:ring-primary-500"
            >
              <option value="">All Customers</option>
              <option value="individual">Individual</option>
              <option value="corporate">Corporate</option>
            </select>
          </div>
        </div>
      </div>

      {/* Customers Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 xl:grid-cols-3">
        {filteredCustomers.map((customer: any) => (
          <div
            key={customer.id}
            className="bg-white rounded-lg shadow-lg hover:shadow-xl transition-shadow duration-200 overflow-hidden"
          >
            <div className={`h-2 ${customer.customerType === 'individual' ? 'bg-primary-500' : 'bg-success-500'}`}></div>
            <div className="p-6">
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center mb-2">
                    {customer.customerType === 'individual' ? (
                      <UsersIcon className="h-5 w-5 text-primary-600 mr-2" />
                    ) : (
                      <BuildingOfficeIcon className="h-5 w-5 text-success-600 mr-2" />
                    )}
                    <span className="text-xs font-medium text-secondary-500 uppercase">
                      {customer.customerType}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-secondary-900">
                    {customer.customerType === 'individual'
                      ? `${customer.firstName} ${customer.lastName}`
                      : customer.companyName}
                  </h3>
                  <p className="text-sm text-secondary-600">{customer.customerCode}</p>
                </div>
                <span
                  className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
                    customer.status === 'active'
                      ? 'bg-success-100 text-success-800'
                      : 'bg-secondary-100 text-secondary-800'
                  }`}
                >
                  {customer.status.toUpperCase()}
                </span>
              </div>

              {/* Contact Info */}
              <div className="space-y-2 mb-4">
                <div className="flex items-center text-sm text-secondary-600">
                  <svg className="h-4 w-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                    />
                  </svg>
                  {customer.email}
                </div>
                <div className="flex items-center text-sm text-secondary-600">
                  <svg className="h-4 w-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                    />
                  </svg>
                  {customer.phone}
                </div>
                <div className="flex items-center text-sm text-secondary-600">
                  <svg className="h-4 w-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                  </svg>
                  {customer.city}, {customer.state}
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-3 mb-4 p-3 bg-secondary-50 rounded-lg">
                <div>
                  <p className="text-xs text-secondary-500">Policies</p>
                  <p className="text-lg font-semibold text-secondary-900">{customer.totalPolicies}</p>
                </div>
                <div>
                  <p className="text-xs text-secondary-500">Premium</p>
                  <p className="text-xs font-semibold text-success-600">
                    ₹{(customer.totalPremium / 1000).toFixed(0)}K
                  </p>
                </div>
                <div>
                  <p className="text-xs text-secondary-500">Segment</p>
                  <p className="text-xs font-medium text-secondary-900 uppercase">
                    {customer.segment || 'N/A'}
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex space-x-3">
                <button className="flex-1 bg-primary-600 text-white px-3 py-2 rounded-lg hover:bg-primary-700 transition-colors text-sm font-medium">
                  View Details
                </button>
                <button className="flex-1 bg-secondary-100 text-secondary-700 px-3 py-2 rounded-lg hover:bg-secondary-200 transition-colors text-sm font-medium">
                  Contact
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredCustomers.length === 0 && (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <UsersIcon className="mx-auto h-12 w-12 text-secondary-400" />
          <h3 className="mt-2 text-lg font-medium text-secondary-900">No customers found</h3>
          <p className="mt-1 text-sm text-secondary-500">
            Try adjusting your search or filter criteria.
          </p>
        </div>
      )}
    </div>
  )
}

