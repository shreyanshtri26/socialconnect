import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { getUserFromRequest } from '@/lib/auth'
interface Params { params: { id: string } }

export async function POST(req: NextRequest, { params }: Params) {
  const user = await getUserFromRequest(req)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { error } = await supabaseAdmin.from('likes').insert({ user_id: user.sub, post_id: params.id })
  if (error) return NextResponse.json({ error: 'Already liked or failed' }, { status: 400 })
  return NextResponse.json({ message: 'Post liked' })
}

export async function DELETE(req: NextRequest, { params }: Params) {
  const user = await getUserFromRequest(req)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { error } = await supabaseAdmin.from('likes').delete().eq('user_id', user.sub).eq('post_id', params.id)
  if (error) return NextResponse.json({ error: 'Not liked or failed' }, { status: 400 })
  return NextResponse.json({ message: 'Post unliked' })
}
