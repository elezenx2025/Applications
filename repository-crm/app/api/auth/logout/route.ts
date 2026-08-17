import { NextRequest } from 'next/server'
import { successResponse } from '@/lib/api-response'

export async function POST(request: NextRequest) {
  try {
    // Since we're using client-side authentication with localStorage,
    // the logout is handled on the client side
    // This endpoint is here for consistency and future server-side logout if needed
    
    return successResponse(
      { message: 'Logged out successfully' },
      'Logout successful',
      200
    )
  } catch (error: any) {
    console.error('Logout API Error:', error)
    return successResponse(
      { message: 'Logged out successfully' },
      'Logout successful',
      200
    )
  }
}
