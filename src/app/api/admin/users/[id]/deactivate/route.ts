import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { getUserFromRequest } from '@/lib/auth'
interface Params { params: { id: string } }

export async function POST(req: NextRequest, { params }: Params) {
  const user = await getUserFromRequest(req)
  if (!user || user.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const { error } = await supabaseAdmin.from('profiles').update({ is_active: false }).eq('id', params.id)
  if (error) return NextResponse.json({ error: 'Failed to deactivate user' }, { status: 500 })
  return NextResponse.json({ message: 'User deactivated' })
}
