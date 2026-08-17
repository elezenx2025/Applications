import { NextRequest } from 'next/server'
import { prisma } from '@/lib/db'
import { successResponse, errorResponse } from '@/lib/api-response'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const status = searchParams.get('status')
    const insuranceType = searchParams.get('insuranceType')
    const priority = searchParams.get('priority')

    const where: any = {}
    if (status) where.status = status
    if (insuranceType) where.insuranceType = insuranceType
    if (priority) where.priority = priority

    const leads = await prisma.lead.findMany({
      where,
      include: {
        agent: {
          select: { id: true, name: true, email: true },
        },
        customer: {
          select: { id: true, customerCode: true, firstName: true, lastName: true, companyName: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    return successResponse(leads, 'Leads retrieved successfully')
  } catch (error: any) {
    console.error('Leads API Error:', error)
    return errorResponse(error.message || 'Failed to fetch leads')
  }
}




