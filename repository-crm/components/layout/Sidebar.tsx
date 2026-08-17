'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  HomeIcon,
  UsersIcon,
  DocumentTextIcon,
  ClipboardDocumentListIcon,
  ChartBarIcon,
  BellIcon,
  Cog6ToothIcon,
  BuildingOfficeIcon,
  UserGroupIcon,
} from '@heroicons/react/24/outline'

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: HomeIcon },
  { name: 'Leads', href: '/dashboard/leads', icon: UserGroupIcon },
  { name: 'Customers', href: '/dashboard/customers', icon: UsersIcon },
  { name: 'Policies', href: '/dashboard/policies', icon: DocumentTextIcon },
  { name: 'Renewals', href: '/dashboard/renewals', icon: BellIcon },
  { name: 'Claims', href: '/dashboard/claims', icon: ClipboardDocumentListIcon },
  { name: 'Analytics & Reports', href: '/dashboard/analytics', icon: ChartBarIcon },
  { name: 'Corporate Clients', href: '/dashboard/corporate', icon: BuildingOfficeIcon },
]

export default function Sidebar() {
  const pathname = usePathname()

  return (
    <div className="flex h-full flex-col bg-gradient-to-b from-primary-900 to-primary-800 w-64">
      {/* Logo */}
      <div className="flex h-16 items-center justify-center border-b border-primary-700">
        <h1 className="text-2xl font-bold text-white">Repository CRM</h1>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-3 py-4">
        {navigation.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`
                group flex items-center rounded-lg px-3 py-2.5 text-sm font-medium
                transition-all duration-200
                ${
                  isActive
                    ? 'bg-primary-700 text-white shadow-lg'
                    : 'text-primary-100 hover:bg-primary-700/50 hover:text-white'
                }
              `}
            >
              <item.icon
                className={`
                  mr-3 h-6 w-6 flex-shrink-0
                  ${isActive ? 'text-white' : 'text-primary-300 group-hover:text-white'}
                `}
                aria-hidden="true"
              />
              {item.name}
            </Link>
          )
        })}
      </nav>

      {/* User Profile */}
      <div className="border-t border-primary-700 p-4">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <div className="h-10 w-10 rounded-full bg-primary-600 flex items-center justify-center">
              <span className="text-white font-semibold">AD</span>
            </div>
          </div>
          <div className="ml-3">
            <p className="text-sm font-medium text-white">Admin User</p>
            <p className="text-xs text-primary-300">admin@crm.com</p>
          </div>
        </div>
      </div>
    </div>
  )
}

