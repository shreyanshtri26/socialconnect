import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { getUserFromRequest } from '@/lib/auth'
interface Params { params: { id: string } }

export async function DELETE(req: NextRequest, { params }: Params) {
  const user = await getUserFromRequest(req)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: cmt, error: fe } = await supabaseAdmin.from('comments').select('author,is_active').eq('id', params.id).single()
  if (fe || !cmt || !cmt.is_active) return NextResponse.json({ error: 'Comment not found' }, { status: 404 })
  if (cmt.author !== user.sub && user.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { error } = await supabaseAdmin.from('comments').update({ is_active: false }).eq('id', params.id)
  if (error) return NextResponse.json({ error: 'Failed to delete comment' }, { status: 500 })
  return NextResponse.json({ message: 'Comment deleted' })
}
