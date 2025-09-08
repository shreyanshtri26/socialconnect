import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { getUserFromRequest } from '@/lib/auth'
import { DEFAULT_PAGE_SIZE } from '@/lib/constants'

export async function GET(req: NextRequest) {
  const user = await getUserFromRequest(req)
  if (!user || user.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { searchParams } = new URL(req.url)
  const page = parseInt(searchParams.get('page') || '1')
  const limit = parseInt(searchParams.get('limit') || DEFAULT_PAGE_SIZE.toString())
  const offset = (page - 1) * limit

  const { data, error, count } = await supabaseAdmin
    .from('posts')
    .select('*, author:profiles(id,username,avatar_url)', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1)

  if (error) return NextResponse.json({ error: 'Failed to fetch posts' }, { status: 500 })
  const totalPages = Math.ceil((count || 0) / limit)
  return NextResponse.json({ data, pagination: { page, limit, total: count || 0, totalPages, hasNext: page < totalPages, hasPrev: page > 1 } })
}
