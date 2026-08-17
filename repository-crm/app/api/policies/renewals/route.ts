import { NextRequest } from 'next/server'
import { prisma } from '@/lib/db'
import { successResponse, errorResponse } from '@/lib/api-response'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const days = parseInt(searchParams.get('days') || '30')

    const today = new Date()
    const futureDate = new Date(today.getTime() + days * 24 * 60 * 60 * 1000)

    const renewalPolicies = await prisma.policy.findMany({
      where: {
        status: 'active',
        renewalDate: {
          gte: today,
          lte: futureDate,
        },
      },
      include: {
        customer: {
          select: {
            id: true,
            customerCode: true,
            customerType: true,
            firstName: true,
            lastName: true,
            companyName: true,
            email: true,
            phone: true,
          },
        },
        agent: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: { renewalDate: 'asc' },
    })

    // Calculate days until renewal for each policy
    const policiesWithDays = renewalPolicies.map((policy) => ({
      ...policy,
      daysUntilRenewal: Math.ceil(
        (new Date(policy.renewalDate).getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
      ),
      customerName:
        policy.customer.customerType === 'individual'
          ? `${policy.customer.firstName} ${policy.customer.lastName}`
          : policy.customer.companyName,
    }))

    return successResponse(policiesWithDays, 'Renewal policies retrieved successfully')
  } catch (error: any) {
    console.error('Renewals API Error:', error)
    return errorResponse(error.message || 'Failed to fetch renewal policies')
  }
}




