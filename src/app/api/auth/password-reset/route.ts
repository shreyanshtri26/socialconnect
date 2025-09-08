import { NextRequest, NextResponse } from 'next/server'
import { passwordResetSchema } from '@/lib/validations'
import { supabaseAdmin } from '@/lib/supabase'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const parsed = passwordResetSchema.parse(body)

    const redirectTo = `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/auth/reset-password`
    const { error } = await supabaseAdmin.auth.resetPasswordForEmail(parsed.email, { redirectTo })
    if (error) return NextResponse.json({ error: 'Failed to send reset email' }, { status: 500 })

    return NextResponse.json({ message: 'Password reset email sent' })
  } catch (e: any) {
    if (e?.name === 'ZodError') return NextResponse.json({ error: 'Validation failed', details: e.message }, { status: 400 })
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
