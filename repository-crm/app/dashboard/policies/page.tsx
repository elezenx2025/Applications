'use client'

import { useEffect, useState } from 'react'
import { 
  DocumentTextIcon, 
  CurrencyRupeeIcon, 
  CalendarDaysIcon,
  UserIcon,
  BuildingOfficeIcon,
  TruckIcon,
  HeartIcon,
  FireIcon,
  WrenchScrewdriverIcon
} from '@heroicons/react/24/outline'
import { unwrapList } from '@/lib/unwrap-list'

interface Policy {
  id: string
  policyNumber: string
  productName: string
  insurerName: string
  insuranceType: string
  sumInsured: number
  premiumAmount: number
  gst: number
  totalPremium: number
  paymentMode: string
  issueDate: string
  startDate: string
  endDate: string
  renewalDate: string
  status: string
  paymentStatus: string
  vehicleNumber?: string
  vehicleMake?: string
  vehicleModel?: string
  vehicleYear?: number
  idv?: number
  ncb?: number
  familySize?: number
  coverageType?: string
  customer: {
    customerType: string
    firstName: string
    lastName: string
    companyName: string
  }
}

export default function PoliciesPage() {
  const [policies, setPolicies] = useState<Policy[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPolicies()
  }, [])

  const fetchPolicies = async () => {
    try {
      const response = await fetch('/api/policies')
      const result = await response.json()
      if (result.success) {
        setPolicies(unwrapList<Policy>(result.data, 'policies'))
      }
    } catch (error) {
      console.error('Failed to fetch policies:', error)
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

  const getInsuranceIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'motor':
        return <TruckIcon className="h-6 w-6 text-blue-600" />
      case 'health':
        return <HeartIcon className="h-6 w-6 text-red-600" />
      case 'fire':
        return <FireIcon className="h-6 w-6 text-orange-600" />
      case 'marine':
        return <WrenchScrewdriverIcon className="h-6 w-6 text-green-600" />
      default:
        return <DocumentTextIcon className="h-6 w-6 text-gray-600" />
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
        <h1 className="text-3xl font-bold text-secondary-900">Policy Management</h1>
        <p className="mt-1 text-sm text-secondary-600">
          Manage all insurance policies and their details
        </p>
      </div>

      <div className="bg-white shadow rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-secondary-200">
          <h2 className="text-lg font-semibold text-secondary-900">All Policies</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-secondary-200">
            <thead className="bg-secondary-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                  Policy Details
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                  Customer
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                  Premium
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
              {policies.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-sm text-secondary-500">
                    No policies found.
                  </td>
                </tr>
              )}
              {policies.map((policy) => {
                const customerName = policy.customer.customerType === 'individual'
                  ? `${policy.customer.firstName} ${policy.customer.lastName}`
                  : policy.customer.companyName

                return (
                  <tr key={policy.id} className="hover:bg-secondary-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        {getInsuranceIcon(policy.insuranceType)}
                        <div className="ml-4">
                          <div className="text-sm font-medium text-secondary-900">
                            {policy.policyNumber}
                          </div>
                          <div className="text-sm text-secondary-500">
                            {policy.productName} - {policy.insurerName}
                          </div>
                          <div className="text-xs text-secondary-400">
                            {policy.insuranceType.toUpperCase()}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        {policy.customer.customerType === 'individual' ? (
                          <UserIcon className="h-5 w-5 text-blue-600" />
                        ) : (
                          <BuildingOfficeIcon className="h-5 w-5 text-green-600" />
                        )}
                        <div className="ml-3">
                          <div className="text-sm font-medium text-secondary-900">
                            {customerName}
                          </div>
                          <div className="text-sm text-secondary-500 capitalize">
                            {policy.customer.customerType}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-secondary-900">
                        {formatCurrency(policy.totalPremium)}
                      </div>
                      <div className="text-sm text-secondary-500">
                        {policy.paymentMode.toUpperCase()}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        policy.status === 'active' 
                          ? 'bg-green-100 text-green-800'
                          : policy.status === 'expired'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {policy.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => {
                          let details = `📋 POLICY DETAILS\n\n`
                          details += `Policy Number: ${policy.policyNumber}\n`
                          details += `Product: ${policy.productName}\n`
                          details += `Insurer: ${policy.insurerName}\n`
                          details += `Type: ${policy.insuranceType.toUpperCase()}\n`
                          details += `Customer: ${customerName}\n`
                          details += `\n💰 FINANCIAL DETAILS\n\n`
                          details += `Sum Insured: ${formatCurrency(policy.sumInsured)}\n`
                          details += `Premium: ${formatCurrency(policy.premiumAmount)}\n`
                          details += `GST: ${formatCurrency(policy.gst)}\n`
                          details += `Total Premium: ${formatCurrency(policy.totalPremium)}\n`
                          details += `Payment Mode: ${policy.paymentMode.toUpperCase()}\n`
                          details += `\n📅 DATES\n\n`
                          details += `Issue Date: ${formatDate(policy.issueDate)}\n`
                          details += `Start Date: ${formatDate(policy.startDate)}\n`
                          details += `End Date: ${formatDate(policy.endDate)}\n`
                          details += `Renewal Date: ${formatDate(policy.renewalDate)}\n`
                          details += `\n📊 STATUS\n\n`
                          details += `Policy Status: ${policy.status.toUpperCase()}\n`
                          details += `Payment Status: ${policy.paymentStatus.toUpperCase()}\n`

                          if (policy.insuranceType === 'motor' && policy.vehicleNumber) {
                            details += `\n🚗 VEHICLE DETAILS\n\n`
                            details += `Vehicle: ${policy.vehicleMake} ${policy.vehicleModel} (${policy.vehicleYear})\n`
                            details += `Number: ${policy.vehicleNumber}\n`
                            if (policy.idv) details += `IDV: ${formatCurrency(policy.idv)}\n`
                            if (policy.ncb) details += `NCB: ${policy.ncb}%\n`
                          }

                          if (policy.insuranceType === 'health' && policy.familySize) {
                            details += `\n👨‍👩‍👧‍👦 HEALTH COVERAGE\n\n`
                            details += `Family Size: ${policy.familySize}\n`
                            details += `Coverage: ${policy.coverageType || 'N/A'}\n`
                          }

                          alert(details)
                        }}
                        className="text-primary-600 hover:text-primary-900 font-medium"
                      >
                        View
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
