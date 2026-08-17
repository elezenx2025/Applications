import { NextRequest } from 'next/server'
import { prisma } from '@/lib/db'
import { successResponse, errorResponse } from '@/lib/api-response'

export async function GET(request: NextRequest) {
  try {
    // AI-Powered Analytics & Insights

    // 1. Revenue Analysis
    const totalRevenue = await prisma.premium.aggregate({
      where: { status: 'paid' },
      _sum: { totalAmount: true },
    })

    // 2. Customer Segmentation
    const customerSegmentation = await prisma.customer.groupBy({
      by: ['segment', 'customerType'],
      _count: true,
      _sum: { totalPremium: true },
    })

    // 3. Policy Distribution
    const policyDistribution = await prisma.policy.groupBy({
      by: ['insuranceType', 'policyType'],
      where: { status: 'active' },
      _count: true,
      _sum: { totalPremium: true, sumInsured: true },
    })

    // 4. Claim Ratios
    const claimStats = await prisma.claim.groupBy({
      by: ['claimType', 'status'],
      _count: true,
      _sum: { claimAmount: true, approvedAmount: true },
    })

    // 5. Lead Conversion Rates
    const leadStats = await prisma.lead.groupBy({
      by: ['status', 'insuranceType'],
      _count: true,
      _sum: { expectedValue: true },
    })

    // 6. Renewal Rate Analysis
    const today = new Date()
    const oneYearAgo = new Date(today.getFullYear() - 1, today.getMonth(), today.getDate())
    
    const renewalData = await prisma.policy.findMany({
      where: {
        renewalDate: { gte: oneYearAgo, lte: today },
      },
      select: { status: true, renewalDate: true },
    })

    const totalDueForRenewal = renewalData.length
    const renewed = renewalData.filter((p) => p.status === 'active').length
    const renewalRate = totalDueForRenewal > 0 ? (renewed / totalDueForRenewal) * 100 : 0

    // 7. Agent Performance
    const agentPerformance = await prisma.user.findMany({
      where: { role: 'agent' },
      select: {
        id: true,
        name: true,
        email: true,
        _count: {
          select: {
            policies: true,
            leads: true,
          },
        },
      },
    })

    // Calculate commission for each agent
    const agentCommissions = await prisma.policy.groupBy({
      by: ['agentId'],
      where: { agentId: { not: null }, commissionPaid: true },
      _sum: {
        totalPremium: true,
        commissionRate: true,
      },
      _count: true,
    })

    // 8. Monthly Growth Trends
    const last12Months = []
    for (let i = 11; i >= 0; i--) {
      const date = new Date()
      date.setMonth(date.getMonth() - i)
      const startOfMonth = new Date(date.getFullYear(), date.getMonth(), 1)
      const endOfMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0)

      const [policies, premiums, customers, leads] = await Promise.all([
        prisma.policy.count({
          where: {
            issueDate: { gte: startOfMonth, lte: endOfMonth },
          },
        }),
        prisma.premium.aggregate({
          where: {
            paidDate: { gte: startOfMonth, lte: endOfMonth },
            status: 'paid',
          },
          _sum: { totalAmount: true },
        }),
        prisma.customer.count({
          where: {
            createdAt: { gte: startOfMonth, lte: endOfMonth },
          },
        }),
        prisma.lead.count({
          where: {
            createdAt: { gte: startOfMonth, lte: endOfMonth },
          },
        }),
      ])

      last12Months.push({
        month: startOfMonth.toLocaleDateString('en-IN', { year: 'numeric', month: 'short' }),
        policies,
        revenue: premiums._sum.totalAmount || 0,
        customers,
        leads,
      })
    }

    // 9. Risk Assessment
    const highValuePolicies = await prisma.policy.count({
      where: {
        sumInsured: { gte: 5000000 },
        status: 'active',
      },
    })

    const pendingClaims = await prisma.claim.aggregate({
      where: { status: { in: ['submitted', 'under-review'] } },
      _sum: { claimAmount: true },
      _count: true,
    })

    // 10. Geographic Distribution
    const geographicDistribution = await prisma.customer.groupBy({
      by: ['state', 'city'],
      _count: true,
      _sum: { totalPremium: true },
      orderBy: { _sum: { totalPremium: 'desc' } },
      take: 20,
    })

    // AI Insights & Predictions
    const insights = []

    // Insight 1: Revenue Trend
    const recentRevenue = last12Months.slice(-3).reduce((sum, m) => sum + m.revenue, 0)
    const previousRevenue = last12Months.slice(-6, -3).reduce((sum, m) => sum + m.revenue, 0)
    const revenueGrowth = previousRevenue > 0 ? ((recentRevenue - previousRevenue) / previousRevenue) * 100 : 0

    insights.push({
      type: 'revenue',
      title: 'Revenue Trend',
      message: `Revenue has ${revenueGrowth > 0 ? 'increased' : 'decreased'} by ${Math.abs(revenueGrowth).toFixed(1)}% in the last quarter`,
      trend: revenueGrowth > 0 ? 'up' : 'down',
      value: revenueGrowth,
    })

    // Insight 2: Renewal Rate
    insights.push({
      type: 'renewal',
      title: 'Policy Renewal Rate',
      message: `Current renewal rate is ${renewalRate.toFixed(1)}%. ${renewalRate < 70 ? 'Focus on customer retention strategies' : 'Great retention!'}`,
      trend: renewalRate >= 70 ? 'good' : 'warning',
      value: renewalRate,
    })

    // Insight 3: Lead Conversion
    const totalLeads = leadStats.reduce((sum, l) => sum + l._count, 0)
    const wonLeads = leadStats.filter((l) => l.status === 'won').reduce((sum, l) => sum + l._count, 0)
    const conversionRate = totalLeads > 0 ? (wonLeads / totalLeads) * 100 : 0

    insights.push({
      type: 'conversion',
      title: 'Lead Conversion Rate',
      message: `${conversionRate.toFixed(1)}% of leads are being converted. ${conversionRate < 25 ? 'Consider optimizing your sales process' : 'Excellent conversion rate!'}`,
      trend: conversionRate >= 25 ? 'good' : 'warning',
      value: conversionRate,
    })

    // Insight 4: Claim Ratio
    const totalClaimAmount = claimStats.reduce((sum, c) => sum + (c._sum.claimAmount || 0), 0)
    const claimRatio = totalRevenue._sum.totalAmount ? (totalClaimAmount / totalRevenue._sum.totalAmount) * 100 : 0

    insights.push({
      type: 'claims',
      title: 'Claim Ratio',
      message: `Claim ratio is ${claimRatio.toFixed(1)}%. ${claimRatio > 60 ? 'High claim ratio detected. Review underwriting policies' : 'Healthy claim ratio'}`,
      trend: claimRatio <= 60 ? 'good' : 'warning',
      value: claimRatio,
    })

    const analyticsData = {
      summary: {
        totalRevenue: totalRevenue._sum.totalAmount || 0,
        renewalRate,
        conversionRate,
        claimRatio,
        highValuePolicies,
        pendingClaimsValue: pendingClaims._sum.claimAmount || 0,
      },
      customerSegmentation,
      policyDistribution,
      claimStats,
      leadStats,
      agentPerformance: agentPerformance.map((agent) => {
        const commission = agentCommissions.find((c) => c.agentId === agent.id)
        return {
          ...agent,
          totalPolicies: agent._count.policies,
          totalLeads: agent._count.leads,
          totalCommission: commission ? (commission._sum.totalPremium || 0) * ((commission._sum.commissionRate || 0) / 100) : 0,
        }
      }),
      monthlyGrowth: last12Months,
      geographicDistribution,
      insights,
    }

    return successResponse(analyticsData, 'Analytics data retrieved successfully')
  } catch (error: any) {
    console.error('Analytics API Error:', error)
    return errorResponse(error.message || 'Failed to fetch analytics data')
  }
}




