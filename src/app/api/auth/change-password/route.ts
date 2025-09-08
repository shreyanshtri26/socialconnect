import { NextRequest, NextResponse } from 'next/server'
import { changePasswordSchema } from '@/lib/validations'
import { getUserFromRequest } from '@/lib/auth'
import { supabaseAdmin } from '@/lib/supabase'

export async function POST(req: NextRequest) {
  try {
    const user = await getUserFromRequest(req)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const body = await req.json()
    const parsed = changePasswordSchema.parse(body)

    // Get auth user email from profile id
    const { data: authUser, error: auErr } = await supabaseAdmin.auth.admin.getUserById(user.sub)
    if (auErr || !authUser.user?.email) return NextResponse.json({ error: 'Auth user not found' }, { status: 404 })

    // Verify current password by performing a signIn (service role cannot verify directly)
    const { data: signIn, error: signErr } = await supabaseAdmin.auth.signInWithPassword({
      email: authUser.user.email, password: parsed.currentPassword
    })
    if (signErr || !signIn.user) return NextResponse.json({ error: 'Invalid current password' }, { status: 400 })

    // Update password
    const { error: updErr } = await supabaseAdmin.auth.admin.updateUserById(user.sub, { password: parsed.newPassword })
    if (updErr) return NextResponse.json({ error: 'Failed to change password' }, { status: 500 })

    return NextResponse.json({ message: 'Password changed successfully' })
  } catch (e: any) {
    if (e?.name === 'ZodError') return NextResponse.json({ error: 'Validation failed', details: e.message }, { status: 400 })
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
