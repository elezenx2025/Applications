'use client'

import { useEffect, useState } from 'react'
import { 
  ClipboardDocumentListIcon, 
  CurrencyRupeeIcon, 
  CalendarDaysIcon,
  UserIcon,
  BuildingOfficeIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  ClockIcon
} from '@heroicons/react/24/outline'
import { unwrapList } from '@/lib/unwrap-list'

interface Claim {
  id: string
  claimNumber: string
  claimType: string
  claimAmount: number
  approvedAmount?: number
  incidentDate: string
  reportedDate: string
  settlementDate?: string
  status: string
  description: string
  remarks?: string
  customer: {
    customerType: string
    firstName: string
    lastName: string
    companyName: string
    email: string
    phone: string
  }
  policy: {
    policyNumber: string
    productName: string
    insuranceType: string
  }
}

export default function ClaimsPage() {
  const [claims, setClaims] = useState<Claim[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchClaims()
  }, [])

  const fetchClaims = async () => {
    try {
      const response = await fetch('/api/claims')
      const result = await response.json()
      if (result.success) {
        setClaims(unwrapList<Claim>(result.data, 'claims'))
      }
    } catch (error) {
      console.error('Failed to fetch claims:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN')
  }

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'approved':
        return <CheckCircleIcon className="h-6 w-6 text-green-600" />
      case 'rejected':
        return <ExclamationTriangleIcon className="h-6 w-6 text-red-600" />
      case 'pending':
      case 'under-review':
      case 'submitted':
        return <ClockIcon className="h-6 w-6 text-yellow-600" />
      default:
        return <ClipboardDocumentListIcon className="h-6 w-6 text-gray-600" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'approved':
        return 'bg-green-100 text-green-800'
      case 'rejected':
        return 'bg-red-100 text-red-800'
      case 'pending':
      case 'under-review':
      case 'submitted':
        return 'bg-yellow-100 text-yellow-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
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
      <div>
        <h1 className="text-3xl font-bold text-secondary-900">Claims Management</h1>
        <p className="mt-1 text-sm text-secondary-600">
          Manage insurance claims and their processing
        </p>
      </div>

      <div className="bg-white shadow rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-secondary-200">
          <h2 className="text-lg font-semibold text-secondary-900">All Claims</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-secondary-200">
            <thead className="bg-secondary-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                  Claim Details
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                  Customer
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                  Amount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-secondary-200">
              {claims.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-sm text-secondary-500">
                    No claims found.
                  </td>
                </tr>
              )}
              {claims.map((claim) => {
                const customerName = claim.customer.customerType === 'individual'
                  ? `${claim.customer.firstName} ${claim.customer.lastName}`
                  : claim.customer.companyName

                return (
                  <tr key={claim.id} className="hover:bg-secondary-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        {getStatusIcon(claim.status)}
                        <div className="ml-4">
                          <div className="text-sm font-medium text-secondary-900">
                            {claim.claimNumber}
                          </div>
                          <div className="text-sm text-secondary-500">
                            {claim.claimType.toUpperCase()}
                          </div>
                          <div className="text-xs text-secondary-400">
                            {claim.policy.insuranceType.toUpperCase()}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        {claim.customer.customerType === 'individual' ? (
                          <UserIcon className="h-5 w-5 text-blue-600" />
                        ) : (
                          <BuildingOfficeIcon className="h-5 w-5 text-green-600" />
                        )}
                        <div className="ml-3">
                          <div className="text-sm font-medium text-secondary-900">
                            {customerName}
                          </div>
                          <div className="text-sm text-secondary-500">
                            {claim.customer.phone}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-secondary-900">
                        {formatCurrency(claim.claimAmount)}
                      </div>
                      {claim.approvedAmount && (
                        <div className="text-sm text-green-600">
                          Approved: {formatCurrency(claim.approvedAmount)}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(claim.status)}`}>
                        {claim.status.replace('-', ' ').toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                      <button
                        onClick={() => {
                          let details = `📋 CLAIM DETAILS\n\n`
                          details += `Claim Number: ${claim.claimNumber}\n`
                          details += `Customer: ${customerName}\n`
                          details += `Email: ${claim.customer.email}\n`
                          details += `Phone: ${claim.customer.phone}\n`
                          details += `\n📄 POLICY INFORMATION\n\n`
                          details += `Policy Number: ${claim.policy.policyNumber}\n`
                          details += `Product: ${claim.policy.productName}\n`
                          details += `Insurance Type: ${claim.policy.insuranceType.toUpperCase()}\n`
                          details += `\n💰 CLAIM INFORMATION\n\n`
                          details += `Claim Type: ${claim.claimType.toUpperCase()}\n`
                          details += `Claim Amount: ${formatCurrency(claim.claimAmount)}\n`
                          if (claim.approvedAmount) {
                            details += `Approved Amount: ${formatCurrency(claim.approvedAmount)}\n`
                          }
                          details += `\n📅 DATES\n\n`
                          details += `Incident Date: ${formatDate(claim.incidentDate)}\n`
                          details += `Reported Date: ${formatDate(claim.reportedDate)}\n`
                          if (claim.settlementDate) {
                            details += `Settlement Date: ${formatDate(claim.settlementDate)}\n`
                          }
                          details += `\n📊 STATUS\n\n`
                          details += `Current Status: ${claim.status.replace('-', ' ').toUpperCase()}\n`
                          details += `\n📝 DESCRIPTION\n\n`
                          details += claim.description
                          if (claim.remarks) {
                            details += `\n\nRemarks: ${claim.remarks}`
                          }

                          alert(details)
                        }}
                        className="flex-1 bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors text-sm font-medium"
                      >
                        View Details
                      </button>
                      <button
                        onClick={() => {
                          alert(`Processing claim ${claim.claimNumber}...\n\nThis feature will be implemented in the next update.`)
                        }}
                        className="flex-1 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
                      >
                        Process
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
