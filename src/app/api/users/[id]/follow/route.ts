import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { getUserFromRequest } from '@/lib/auth'

interface Params { params: { id: string } }

export async function POST(req: NextRequest, { params }: Params) {
  const user = await getUserFromRequest(req)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (user.sub === params.id) return NextResponse.json({ error: 'Cannot follow yourself' }, { status: 400 })
  const { error } = await supabaseAdmin.from('follows').insert({ follower: user.sub, following: params.id })
  if (error) return NextResponse.json({ error: 'Already following or failed' }, { status: 400 })
  return NextResponse.json({ message: 'User followed' })
}

export async function DELETE(req: NextRequest, { params }: Params) {
  const user = await getUserFromRequest(req)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { error } = await supabaseAdmin.from('follows').delete().eq('follower', user.sub).eq('following', params.id)
  if (error) return NextResponse.json({ error: 'Not following or failed' }, { status: 400 })
  return NextResponse.json({ message: 'User unfollowed' })
}
