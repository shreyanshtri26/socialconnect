import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { DEFAULT_PAGE_SIZE } from '@/lib/constants'
interface Params { params: { id: string } }

export async function GET(req: NextRequest, { params }: Params) {
  const { searchParams } = new URL(req.url)
  const page = parseInt(searchParams.get('page') || '1')
  const limit = parseInt(searchParams.get('limit') || DEFAULT_PAGE_SIZE.toString())
  const offset = (page - 1) * limit

  const { data, error, count } = await supabaseAdmin
    .from('follows')
    .select('follower:profiles(id,username,first_name,last_name,avatar_url)', { count: 'exact' })
    .eq('following', params.id)
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1)

  if (error) return NextResponse.json({ error: 'Failed to fetch followers' }, { status: 500 })
  const totalPages = Math.ceil((count || 0) / limit)
  return NextResponse.json({ data, pagination: { page, limit, total: count || 0, totalPages, hasNext: page < totalPages, hasPrev: page > 1 } })
}
