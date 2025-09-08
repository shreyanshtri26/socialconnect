import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

const MAX_SIZE = 2 * 1024 * 1024
const ALLOWED = new Set(['image/jpeg', 'image/jpg', 'image/png'])
const BUCKET = process.env.NEXT_PUBLIC_SUPABASE_BUCKET || 'images'

export const runtime = 'nodejs'

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData()
    const file = form.get('file')
    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: 'File is required' }, { status: 400 })
    }
    if (!ALLOWED.has(file.type)) {
      return NextResponse.json({ error: 'Only JPEG and PNG images are supported' }, { status: 400 })
    }
    if (file.size > MAX_SIZE) {
      return NextResponse.json({ error: 'Image must be smaller than 2MB' }, { status: 400 })
    }

    const arrayBuffer = await file.arrayBuffer()
    const bytes = new Uint8Array(arrayBuffer)
    const ext = file.type === 'image/png' ? 'png' : 'jpg'
    const filename = `${crypto.randomUUID()}.${ext}`

    const { data, error } = await supabaseAdmin.storage.from(BUCKET).upload(filename, bytes, {
      contentType: file.type,
      upsert: false
    })
    if (error) return NextResponse.json({ error: 'Upload failed' }, { status: 500 })

    const { data: pub } = supabaseAdmin.storage.from(BUCKET).getPublicUrl(data.path)
    return NextResponse.json({ url: pub.publicUrl })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
