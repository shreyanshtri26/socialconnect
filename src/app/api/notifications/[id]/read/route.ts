import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { getUserFromRequest } from '@/lib/auth'
interface Params { params: { id: string } }

export async function POST(req: NextRequest, { params }: Params) {
  const user = await getUserFromRequest(req)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { error } = await supabaseAdmin.from('notifications').update({ is_read: true }).eq('id', params.id).eq('recipient', user.sub)
  if (error) return NextResponse.json({ error: 'Failed to mark read' }, { status: 500 })
  return NextResponse.json({ message: 'Notification marked as read' })
}
