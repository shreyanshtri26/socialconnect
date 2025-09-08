import { NextRequest, NextResponse } from 'next/server'
import { getUserFromRequest } from '@/lib/auth'
import { supabaseAdmin } from '@/lib/supabase'
import { updateProfileSchema } from '@/lib/validations'

export async function GET(req: NextRequest) {
  const user = await getUserFromRequest(req)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { data, error } = await supabaseAdmin.from('profiles').select('*').eq('id', user.sub).single()
  if (error || !data) return NextResponse.json({ error: 'Profile not found' }, { status: 404 })
  return NextResponse.json({ data })
}

export async function PUT(req: NextRequest) {
  try {
    const user = await getUserFromRequest(req)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const body = await req.json()
    const parsed = updateProfileSchema.parse(body)
    const { data, error } = await supabaseAdmin.from('profiles').update(parsed).eq('id', user.sub).select('*').single()
    if (error) return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 })
    return NextResponse.json({ message: 'Profile updated', data })
  } catch (e: any) {
    if (e?.name === 'ZodError') return NextResponse.json({ error: 'Validation failed', details: e.message }, { status: 400 })
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
