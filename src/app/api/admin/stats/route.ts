import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { getUserFromRequest } from '@/lib/auth'

export async function GET(req: Request) {
  const user = await getUserFromRequest(req as any)
  if (!user || user.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const [{ count: users }, { count: posts }, { data: activeToday }] = await Promise.all([
    supabaseAdmin.from('profiles').select('id', { count: 'exact', head: true }),
    supabaseAdmin.from('posts').select('id', { count: 'exact', head: true }),
    supabaseAdmin.from('profiles').select('id').gte('last_login', new Date(new Date().setHours(0,0,0,0)).toISOString())
  ])

  return NextResponse.json({
    users: users || 0,
    posts: posts || 0,
    activeToday: activeToday?.length || 0
  })
}
