import { NextResponse } from 'next/server'
import { clearTokenCookies } from '@/lib/auth'

export async function POST() {
  const res = NextResponse.json({ message: 'Logout successful' })
  // Clear httpOnly cookies
  res.cookies.delete('access_token')
  res.cookies.delete('refresh_token')
  clearTokenCookies()
  return res
}
