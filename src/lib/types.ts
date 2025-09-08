export interface User {
    id: string
    username: string
    email: string
    first_name: string | null
    last_name: string | null
    bio: string | null
    avatar_url: string | null
    website: string | null
    location: string | null
    role: 'user' | 'admin'
    visibility: 'public' | 'private' | 'followers_only'
    followers_count: number
    following_count: number
    posts_count: number
    is_active: boolean
    email_verified: boolean
    last_login: string | null
    created_at: string
    updated_at: string
  }
  
  export interface Post {
    id: string
    content: string
    author: User
    image_url: string | null
    category: 'general' | 'announcement' | 'question'
    like_count: number
    comment_count: number
    is_active: boolean
    created_at: string
    updated_at: string
    isLiked?: boolean
    comments?: Comment[]
  }
  
  export interface Follow {
    id: string
    follower: User
    following: User
    created_at: string
  }
  
  export interface Like {
    id: string
    user_id: string
    post_id: string
    created_at: string
  }
  
  export interface Comment {
    id: string
    content: string
    author: User
    post_id: string
    is_active: boolean
    created_at: string
    updated_at: string
  }
  
  export interface Notification {
    id: string
    recipient: string
    sender: User
    notification_type: 'follow' | 'like' | 'comment'
    post_id: string | null
    message: string
    is_read: boolean
    created_at: string
  }
  
  export interface ApiResponse<T> {
    data?: T
    error?: string
    message?: string
  }
  
  export interface PaginatedResponse<T> {
    data: T[]
    pagination: {
      page: number
      limit: number
      total: number
      totalPages: number
      hasNext: boolean
      hasPrev: boolean
    }
  }
  
  export interface LoginRequest {
    email: string
    password: string
  }
  
  export interface RegisterRequest {
    email: string
    username: string
    password: string
    first_name: string
    last_name: string
  }
  
  export interface UpdateProfileRequest {
    first_name?: string
    last_name?: string
    bio?: string
    avatar_url?: string
    website?: string
    location?: string
    visibility?: 'public' | 'private' | 'followers_only'
  }
  
  export interface CreatePostRequest {
    content: string
    image_url?: string
    category?: 'general' | 'announcement' | 'question'
  }
  
  export interface CreateCommentRequest {
    content: string
  }
  