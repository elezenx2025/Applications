import { NextRequest } from 'next/server'
import { prisma } from '@/lib/db'
import { successResponse, errorResponse } from '@/lib/api-response'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '50')
    const status = searchParams.get('status')
    const insuranceType = searchParams.get('insuranceType')

    const skip = (page - 1) * limit

    const where: any = {}
    if (status) where.status = status
    if (insuranceType) where.insuranceType = insuranceType

    const [policies, total] = await Promise.all([
      prisma.policy.findMany({
        where,
        skip,
        take: limit,
        include: {
          customer: {
            select: {
              customerType: true,
              firstName: true,
              lastName: true,
              companyName: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.policy.count({ where }),
    ])

    return successResponse({
      policies,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    }, 'Policies retrieved successfully')
  } catch (error: any) {
    console.error('Policies API Error:', error)
    return errorResponse('Failed to fetch policies')
  }
}
