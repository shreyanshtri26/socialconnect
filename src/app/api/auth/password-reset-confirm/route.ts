import { NextRequest, NextResponse } from 'next/server'
import { passwordResetConfirmSchema } from '@/lib/validations'
import { supabaseAdmin } from '@/lib/supabase'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const parsed = passwordResetConfirmSchema.parse(body)
    // The token is the oob_code from Supabase email link; we exchange it for a session to get the user id
    // Clients can also directly update via supabase-js on the client; this server path adds an admin fallback.
    const { data, error } = await supabaseAdmin.auth.exchangeCodeForSession(parsed.token)
    if (error || !data?.user?.id) return NextResponse.json({ error: 'Invalid or expired token' }, { status: 400 })

    const { error: updErr } = await supabaseAdmin.auth.admin.updateUserById(data.user.id, { password: parsed.password })
    if (updErr) return NextResponse.json({ error: 'Failed to reset password' }, { status: 500 })

    return NextResponse.json({ message: 'Password reset successful' })
  } catch (e: any) {
    if (e?.name === 'ZodError') return NextResponse.json({ error: 'Validation failed', details: e.message }, { status: 400 })
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
