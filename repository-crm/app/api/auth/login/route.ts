import { NextRequest } from 'next/server'
import { prisma } from '@/lib/db'
import { successResponse, errorResponse } from '@/lib/api-response'

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()

    if (!email || !password) {
      return errorResponse('Email and password are required', 400)
    }

    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    })

    if (!user) {
      return errorResponse('Invalid credentials', 401)
    }

    // For demo purposes, we'll use simple password matching
    // In production, you should use proper password hashing
    const validPasswords: { [key: string]: string } = {
      'admin@crm.com': 'admin123',
      'manager@crm.com': 'manager123',
      'agent@crm.com': 'agent123',
      'admin': 'admin123',
      'manager': 'manager123',
      'agent': 'agent123',
      'admin@repositorycrm.com': 'password123',
      'sunita.mehta@repositorycrm.com': 'password123',
      'rajesh.kumar@repositorycrm.com': 'password123',
      'priya.sharma@repositorycrm.com': 'password123',
      'amit.patel@repositorycrm.com': 'password123',
    }

    if (validPasswords[email.toLowerCase()] !== password && validPasswords[email] !== password) {
      return errorResponse('Invalid credentials', 401)
    }

    // Remove password from response
    const { password: _, ...userWithoutPassword } = user

    return successResponse(
      { user: userWithoutPassword },
      'Login successful',
      200
    )
  } catch (error: any) {
    console.error('Login API Error:', error)
    return errorResponse('Internal server error', 500)
  }
}
