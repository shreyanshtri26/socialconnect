import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { getUserFromRequest } from '@/lib/auth'
import { DEFAULT_PAGE_SIZE } from '@/lib/constants'

// GET /api/feed - Get personalized feed
export async function GET(request: NextRequest) {
  try {
    const user = await getUserFromRequest(request)
    
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || DEFAULT_PAGE_SIZE.toString())
    
    const offset = (page - 1) * limit

    // Get users that the current user follows
    const { data: following, error: followingError } = await supabaseAdmin
      .from('follows')
      .select('following')
      .eq('follower', user.sub)

    if (followingError) {
      return NextResponse.json(
        { error: 'Failed to get following list' },
        { status: 500 }
      )
    }

    // Create array of user IDs (including current user)
    const userIds = [user.sub, ...following.map(f => f.following)]

    // Get posts from followed users and own posts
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
      .in('author', userIds)
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)

    if (error) {
      return NextResponse.json(
        { error: 'Failed to fetch feed' },
        { status: 500 }
      )
    }

    // Get user's likes for these posts
    const postIds = posts?.map(post => post.id) || []
    let userLikes: string[] = []

    if (postIds.length > 0) {
      const { data: likes } = await supabaseAdmin
        .from('likes')
        .select('post_id')
        .eq('user_id', user.sub)
        .in('post_id', postIds)

      userLikes = likes?.map(like => like.post_id) || []
    }

    // Add isLiked property to posts
    const postsWithLikeStatus = posts?.map(post => ({
      ...post,
      isLiked: userLikes.includes(post.id)
    })) || []

    const totalPages = Math.ceil((count || 0) / limit)

    return NextResponse.json({
      data: postsWithLikeStatus,
      pagination: {
        page,
        limit,
        total: count || 0,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1
      }
    })

  } catch (error) {
    console.error('Get feed error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
