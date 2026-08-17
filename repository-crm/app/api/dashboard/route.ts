import { NextRequest } from 'next/server'
import { prisma } from '@/lib/db'
import { successResponse, errorResponse } from '@/lib/api-response'

export async function GET(request: NextRequest) {
  try {
    // Get KPI Stats
    const [
      totalCustomers,
      totalPolicies,
      totalLeads,
      activePolicies,
      expiredPolicies,
      pendingClaims,
      approvedClaims,
      individualCustomers,
      corporateCustomers,
    ] = await Promise.all([
      prisma.customer.count(),
      prisma.policy.count(),
      prisma.lead.count(),
      prisma.policy.count({ where: { status: 'active' } }),
      prisma.policy.count({ where: { status: 'expired' } }),
      prisma.claim.count({ where: { status: { in: ['submitted', 'under-review'] } } }),
      prisma.claim.count({ where: { status: 'approved' } }),
      prisma.customer.count({ where: { customerType: 'individual' } }),
      prisma.customer.count({ where: { customerType: 'corporate' } }),
    ])

    // Get total premium collected
    const premiumStats = await prisma.premium.aggregate({
      where: { status: 'paid' },
      _sum: { totalAmount: true },
    })

    // Get premium breakdown by insurance type
    const premiumByType = await prisma.policy.groupBy({
      by: ['insuranceType'],
      where: { status: 'active' },
      _sum: { totalPremium: true },
      _count: true,
    })

    // Get business by segment (individual vs corporate)
    const businessBySegment = await prisma.policy.groupBy({
      by: ['policyType'],
      where: { status: 'active' },
      _sum: { totalPremium: true },
      _count: true,
    })

    // Get policies expiring soon (next 30 days)
    const today = new Date()
    const next30Days = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000)
    
    const expiringPolicies = await prisma.policy.findMany({
      where: {
        status: 'active',
        renewalDate: {
          gte: today,
          lte: next30Days,
        },
      },
      include: {
        customer: {
          select: {
            customerCode: true,
            firstName: true,
            lastName: true,
            companyName: true,
            customerType: true,
          },
        },
      },
      orderBy: { renewalDate: 'asc' },
      take: 10,
    })

    // Get recent leads
    const recentLeads = await prisma.lead.findMany({
      where: { status: { in: ['new', 'contacted', 'qualified'] } },
      orderBy: { createdAt: 'desc' },
      take: 10,
      include: {
        agent: {
          select: { name: true },
        },
      },
    })

    // Get monthly premium trend (last 12 months)
    const twelveMonthsAgo = new Date()
    twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 12)
    
    const monthlyPremiums = await prisma.premium.findMany({
      where: {
        status: 'paid',
        paidDate: { gte: twelveMonthsAgo },
      },
      select: {
        paidDate: true,
        totalAmount: true,
      },
    })

    // Group premiums by month
    const monthlyTrend = monthlyPremiums.reduce((acc: any, premium) => {
      if (!premium.paidDate) return acc
      const month = new Date(premium.paidDate).toLocaleDateString('en-IN', { year: 'numeric', month: 'short' })
      if (!acc[month]) {
        acc[month] = 0
      }
      acc[month] += premium.totalAmount
      return acc
    }, {})

    // Get policies by status
    const policiesByStatus = await prisma.policy.groupBy({
      by: ['status'],
      _count: true,
    })

    // Get leads by status
    const leadsByStatus = await prisma.lead.groupBy({
      by: ['status'],
      _count: true,
    })

    // Get top performing agents
    const topAgents = await prisma.policy.groupBy({
      by: ['agentId'],
      where: { agentId: { not: null }, status: 'active' },
      _sum: { totalPremium: true },
      _count: true,
      orderBy: { _sum: { totalPremium: 'desc' } },
      take: 5,
    })

    // Get agent details
    const agentIds = topAgents.map((a) => a.agentId).filter(Boolean) as string[]
    const agents = await prisma.user.findMany({
      where: { id: { in: agentIds } },
      select: { id: true, name: true, email: true },
    })

    const topAgentsWithDetails = topAgents.map((agent) => ({
      ...agent,
      agent: agents.find((a) => a.id === agent.agentId),
    }))

    const dashboardData = {
      kpis: {
        totalCustomers,
        totalPolicies,
        totalLeads,
        activePolicies,
        expiredPolicies,
        pendingClaims,
        approvedClaims,
        totalPremiumCollected: premiumStats._sum.totalAmount || 0,
        individualCustomers,
        corporateCustomers,
      },
      premiumByType: premiumByType.map((item) => ({
        type: item.insuranceType,
        premium: item._sum.totalPremium || 0,
        count: item._count,
      })),
      businessBySegment: businessBySegment.map((item) => ({
        segment: item.policyType,
        premium: item._sum.totalPremium || 0,
        count: item._count,
      })),
      expiringPolicies: expiringPolicies.map((policy) => ({
        ...policy,
        customerName:
          policy.customer.customerType === 'individual'
            ? `${policy.customer.firstName} ${policy.customer.lastName}`
            : policy.customer.companyName,
      })),
      recentLeads,
      monthlyTrend: Object.entries(monthlyTrend).map(([month, amount]) => ({
        month,
        amount,
      })),
      policiesByStatus: policiesByStatus.map((item) => ({
        status: item.status,
        count: item._count,
      })),
      leadsByStatus: leadsByStatus.map((item) => ({
        status: item.status,
        count: item._count,
      })),
      topAgents: topAgentsWithDetails,
    }

    return successResponse(dashboardData, 'Dashboard data retrieved successfully')
  } catch (error: any) {
    console.error('Dashboard API Error:', error)
    return errorResponse(error.message || 'Failed to fetch dashboard data')
  }
}




