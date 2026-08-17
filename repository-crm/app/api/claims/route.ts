import { NextRequest } from 'next/server'
import { prisma } from '@/lib/db'
import { successResponse, errorResponse } from '@/lib/api-response'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '50')
    const status = searchParams.get('status')
    const claimType = searchParams.get('claimType')

    const skip = (page - 1) * limit

    const where: any = {}
    if (status) where.status = status
    if (claimType) where.claimType = claimType

    const [claims, total] = await Promise.all([
      prisma.claim.findMany({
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
              email: true,
              phone: true,
            },
          },
          policy: {
            select: {
              policyNumber: true,
              productName: true,
              insuranceType: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.claim.count({ where }),
    ])

    return successResponse({
      claims,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    }, 'Claims retrieved successfully')
  } catch (error: any) {
    console.error('Claims API Error:', error)
    return errorResponse('Failed to fetch claims')
  }
}
