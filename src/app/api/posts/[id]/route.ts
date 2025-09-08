import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { updatePostSchema } from '@/lib/validations'
import { getUserFromRequest } from '@/lib/auth'

interface RouteParams {
  params: {
    id: string
  }
}

// GET /api/posts/[id] - Get a specific post
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { data: post, error } = await supabaseAdmin
      .from('posts')
      .select(`
        *,
        author:profiles(
          id,
          username,
          first_name,
          last_name,
          avatar_url,
          role
        )
      `)
      .eq('id', params.id)
      .eq('is_active', true)
      .single()

    if (error || !post) {
      return NextResponse.json(
        { error: 'Post not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({ data: post })

  } catch (error) {
    console.error('Get post error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// PUT /api/posts/[id] - Update a post
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const user = await getUserFromRequest(request)
    
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await request.json()
    
    // Validate input
    const validatedData = updatePostSchema.parse(body)

    // Check if post exists and user owns it
    const { data: existingPost, error: fetchError } = await supabaseAdmin
      .from('posts')
      .select('author')
      .eq('id', params.id)
      .eq('is_active', true)
      .single()

    if (fetchError || !existingPost) {
      return NextResponse.json(
        { error: 'Post not found' },
        { status: 404 }
      )
    }

    if (existingPost.author !== user.sub) {
      return NextResponse.json(
        { error: 'Forbidden' },
        { status: 403 }
      )
    }

    // Update post
    const { data: post, error } = await supabaseAdmin
      .from('posts')
      .update(validatedData)
      .eq('id', params.id)
      .select(`
        *,
        author:profiles(
          id,
          username,
          first_name,
          last_name,
          avatar_url,
          role
        )
      `)
      .single()

    if (error) {
      return NextResponse.json(
        { error: 'Failed to update post' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      message: 'Post updated successfully',
      data: post
    })

  } catch (error) {
    console.error('Update post error:', error)
    
    if (error instanceof Error && error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Validation failed', details: error.message },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// DELETE /api/posts/[id] - Delete a post
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const user = await getUserFromRequest(request)
    
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Check if post exists and user owns it (or is admin)
    const { data: existingPost, error: fetchError } = await supabaseAdmin
      .from('posts')
      .select('author')
      .eq('id', params.id)
      .eq('is_active', true)
      .single()

    if (fetchError || !existingPost) {
      return NextResponse.json(
        { error: 'Post not found' },
        { status: 404 }
      )
    }

    if (existingPost.author !== user.sub && user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Forbidden' },
        { status: 403 }
      )
    }

    // Soft delete the post
    const { error } = await supabaseAdmin
      .from('posts')
      .update({ is_active: false })
      .eq('id', params.id)

    if (error) {
      return NextResponse.json(
        { error: 'Failed to delete post' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      message: 'Post deleted successfully'
    })

  } catch (error) {
    console.error('Delete post error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
