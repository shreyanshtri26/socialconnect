import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { getUserFromRequest } from '@/lib/auth'
import { DEFAULT_PAGE_SIZE } from '@/lib/constants'

export async function GET(req: NextRequest) {
  const user = await getUserFromRequest(req)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { searchParams } = new URL(req.url)
  const page = parseInt(searchParams.get('page') || '1')
  const limit = parseInt(searchParams.get('limit') || DEFAULT_PAGE_SIZE.toString())
  const offset = (page - 1) * limit

  const { data, error, count } = await supabaseAdmin
    .from('notifications')
    .select('*, sender:profiles(id,username,avatar_url)', { count: 'exact' })
    .eq('recipient', user.sub)
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1)

  if (error) return NextResponse.json({ error: 'Failed to fetch notifications' }, { status: 500 })
  const totalPages = Math.ceil((count || 0) / limit)
  return NextResponse.json({ data, pagination: { page, limit, total: count || 0, totalPages, hasNext: page < totalPages, hasPrev: page > 1 } })
}
