import { NextRequest, NextResponse } from 'next/server'
import { jwtVerify, SignJWT } from 'jose'
import { supabaseAdmin } from '@/lib/supabase'

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET!)

export async function POST(req: NextRequest) {
  try {
    const refresh = req.cookies.get('refresh_token')?.value
    if (!refresh) return NextResponse.json({ error: 'No refresh token' }, { status: 401 })
    const { payload } = await jwtVerify(refresh, JWT_SECRET)
    const userId = payload.sub as string | undefined
    if (!userId) return NextResponse.json({ error: 'Invalid refresh token' }, { status: 401 })

    const { data: profile, error } = await supabaseAdmin.from('profiles').select('*').eq('id', userId).single()
    if (error || !profile || !profile.is_active) return NextResponse.json({ error: 'User not found or inactive' }, { status: 401 })

    const accessToken = await new SignJWT({
      sub: profile.id,
      username: profile.username,
      email: '',
      role: profile.role,
    }).setProtectedHeader({ alg: 'HS256' }).setIssuedAt().setExpirationTime('24h').sign(JWT_SECRET)

    const res = NextResponse.json({ message: 'Token refreshed' })
    res.cookies.set('access_token', accessToken, {
      httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', maxAge: 24 * 60 * 60, path: '/'
    })
    return res
  } catch {
    return NextResponse.json({ error: 'Invalid refresh token' }, { status: 401 })
  }
}
