import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { getUserFromRequest } from '@/lib/auth'
import { DEFAULT_PAGE_SIZE } from '@/lib/constants'

export async function GET(req: NextRequest) {
  const user = await getUserFromRequest(req)
  if (!user || user.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { searchParams } = new URL(req.url)
  const q = searchParams.get('q') || ''
  const page = parseInt(searchParams.get('page') || '1')
  const limit = parseInt(searchParams.get('limit') || DEFAULT_PAGE_SIZE.toString())
  const offset = (page - 1) * limit

  let query = supabaseAdmin.from('profiles').select('*', { count: 'exact' })
  if (q) query = query.or(`username.ilike.%${q}%,first_name.ilike.%${q}%,last_name.ilike.%${q}%`)
  const { data, count, error } = await query.order('created_at', { ascending: false }).range(offset, offset + limit - 1)
  if (error) return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 })
  const totalPages = Math.ceil((count || 0) / limit)
  return NextResponse.json({ data, pagination: { page, limit, total: count || 0, totalPages, hasNext: page < totalPages, hasPrev: page > 1 } })
}
