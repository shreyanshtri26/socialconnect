import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { createPostSchema, paginationSchema } from '@/lib/validations'
import { getUserFromRequest } from '@/lib/auth'
import { DEFAULT_PAGE_SIZE } from '@/lib/constants'

// GET /api/posts - List all posts with pagination
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || DEFAULT_PAGE_SIZE.toString())

    // Validate pagination parameters
    const validatedPagination = paginationSchema.parse({ page, limit })
    
    const offset = (validatedPagination.page - 1) * validatedPagination.limit

    // Get posts with author information
    const { data: posts, error, count } = await supabaseAdmin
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
      `, { count: 'exact' })
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .range(offset, offset + validatedPagination.limit - 1)

    if (error) {
      return NextResponse.json(
        { error: 'Failed to fetch posts' },
        { status: 500 }
      )
    }

    const totalPages = Math.ceil((count || 0) / validatedPagination.limit)

    return NextResponse.json({
      data: posts,
      pagination: {
        page: validatedPagination.page,
        limit: validatedPagination.limit,
        total: count || 0,
        totalPages,
        hasNext: validatedPagination.page < totalPages,
        hasPrev: validatedPagination.page > 1
      }
    })

  } catch (error) {
    console.error('Get posts error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// POST /api/posts - Create a new post
export async function POST(request: NextRequest) {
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
    const validatedData = createPostSchema.parse(body)

    // Create post
    const { data: post, error } = await supabaseAdmin
      .from('posts')
      .insert({
        content: validatedData.content,
        author: user.sub,
        image_url: validatedData.image_url,
        category: validatedData.category || 'general'
      })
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
        { error: 'Failed to create post' },
        { status: 500 }
      )
    }

    return NextResponse.json(
      { 
        message: 'Post created successfully',
        data: post
      },
      { status: 201 }
    )

  } catch (error) {
    console.error('Create post error:', error)
    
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
