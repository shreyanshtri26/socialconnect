import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { getUserFromRequest } from '@/lib/auth'
import { createCommentSchema } from '@/lib/validations'
import { DEFAULT_PAGE_SIZE } from '@/lib/constants'
interface Params { params: { id: string } }

export async function GET(req: NextRequest, { params }: Params) {
  const { searchParams } = new URL(req.url)
  const page = parseInt(searchParams.get('page') || '1')
  const limit = parseInt(searchParams.get('limit') || DEFAULT_PAGE_SIZE.toString())
  const offset = (page - 1) * limit

  const { data, error, count } = await supabaseAdmin
    .from('comments')
    .select('*, author:profiles(id,username,first_name,last_name,avatar_url)', { count: 'exact' })
    .eq('post_id', params.id)
    .eq('is_active', true)
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1)

  if (error) return NextResponse.json({ error: 'Failed to fetch comments' }, { status: 500 })
  const totalPages = Math.ceil((count || 0) / limit)
  return NextResponse.json({ data, pagination: { page, limit, total: count || 0, totalPages, hasNext: page < totalPages, hasPrev: page > 1 } })
}

export async function POST(req: NextRequest, { params }: Params) {
  try {
    const user = await getUserFromRequest(req)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const body = await req.json()
    const parsed = createCommentSchema.parse(body)

    const { data, error } = await supabaseAdmin
      .from('comments')
      .insert({ content: parsed.content, author: user.sub, post_id: params.id })
      .select('*, author:profiles(id,username,first_name,last_name,avatar_url)')
      .single()

    if (error) return NextResponse.json({ error: 'Failed to add comment' }, { status: 500 })
    return NextResponse.json({ message: 'Comment created', data }, { status: 201 })
  } catch (e: any) {
    if (e?.name === 'ZodError') return NextResponse.json({ error: 'Validation failed', details: e.message }, { status: 400 })
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
