import { NextRequest } from 'next/server'
import { prisma } from '@/lib/db'
import { successResponse, errorResponse } from '@/lib/api-response'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const type = searchParams.get('type') // 'individual' or 'corporate'

    const where: any = {}
    if (type) where.customerType = type

    const customers = await prisma.customer.findMany({
      where,
      include: {
        _count: {
          select: {
            policies: true,
            claims: true,
            leads: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    return successResponse(customers, 'Customers retrieved successfully')
  } catch (error: any) {
    console.error('Customers API Error:', error)
    return errorResponse(error.message || 'Failed to fetch customers')
  }
}




