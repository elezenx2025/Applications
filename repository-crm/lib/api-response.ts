import { NextResponse } from 'next/server'

export function successResponse(data: any, message?: string) {
  return NextResponse.json({
    success: true,
    message: message || 'Success',
    data,
  })
}

export function errorResponse(message: string, status = 500) {
  return NextResponse.json(
    {
      success: false,
      message,
      data: null,
    },
    { status }
  )
}

export function validationErrorResponse(errors: any) {
  return NextResponse.json(
    {
      success: false,
      message: 'Validation failed',
      errors,
    },
    { status: 400 }
  )
}

export function unauthorizedResponse(message = 'Unauthorized') {
  return NextResponse.json(
    {
      success: false,
      message,
    },
    { status: 401 }
  )
}

export function notFoundResponse(message = 'Resource not found') {
  return NextResponse.json(
    {
      success: false,
      message,
    },
    { status: 404 }
  )
}




