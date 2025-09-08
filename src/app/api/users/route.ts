import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { getUserFromRequest } from '@/lib/auth'
import { DEFAULT_PAGE_SIZE } from '@/lib/constants'

export async function GET(req: NextRequest) {
  try {
    const user = await getUserFromRequest(req)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { searchParams } = new URL(req.url)
    const q = searchParams.get('q') || ''
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || DEFAULT_PAGE_SIZE.toString())
    const offset = (page - 1) * limit

    let query = supabaseAdmin.from('profiles').select('id,username,first_name,last_name,avatar_url,role,visibility,followers_count,following_count,posts_count,is_active', { count: 'exact' })
    if (user.role !== 'admin') {
      query = query.eq('is_active', true).eq('visibility', 'public')
    }
    if (q) {
      query = query.ilike('username', `%${q}%`)
    }
    const { data, count, error } = await query.order('username', { ascending: true }).range(offset, offset + limit - 1)
    if (error) return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 })

    const totalPages = Math.ceil((count || 0) / limit)
    return NextResponse.json({
      data,
      pagination: { page, limit, total: count || 0, totalPages, hasNext: page < totalPages, hasPrev: page > 1 }
    })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
