import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

// Client for browser usage
export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Admin client for server-side operations
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
})

// Database types
export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          username: string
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
        Insert: {
          id: string
          username: string
          first_name?: string | null
          last_name?: string | null
          bio?: string | null
          avatar_url?: string | null
          website?: string | null
          location?: string | null
          role?: 'user' | 'admin'
          visibility?: 'public' | 'private' | 'followers_only'
        }
        Update: {
          username?: string
          first_name?: string | null
          last_name?: string | null
          bio?: string | null
          avatar_url?: string | null
          website?: string | null
          location?: string | null
          visibility?: 'public' | 'private' | 'followers_only'
        }
      }
      posts: {
        Row: {
          id: string
          content: string
          author: string
          image_url: string | null
          category: 'general' | 'announcement' | 'question'
          like_count: number
          comment_count: number
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          content: string
          author: string
          image_url?: string | null
          category?: 'general' | 'announcement' | 'question'
        }
        Update: {
          content?: string
          image_url?: string | null
          category?: 'general' | 'announcement' | 'question'
        }
      }
      follows: {
        Row: {
          id: string
          follower: string
          following: string
          created_at: string
        }
        Insert: {
          follower: string
          following: string
        }
        Update: never
      }
      likes: {
        Row: {
          id: string
          user_id: string
          post_id: string
          created_at: string
        }
        Insert: {
          user_id: string
          post_id: string
        }
        Update: never
      }
      comments: {
        Row: {
          id: string
          content: string
          author: string
          post_id: string
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          content: string
          author: string
          post_id: string
        }
        Update: {
          content?: string
        }
      }
      notifications: {
        Row: {
          id: string
          recipient: string
          sender: string
          notification_type: 'follow' | 'like' | 'comment'
          post_id: string | null
          message: string
          is_read: boolean
          created_at: string
        }
        Insert: {
          recipient: string
          sender: string
          notification_type: 'follow' | 'like' | 'comment'
          post_id?: string | null
          message: string
        }
        Update: {
          is_read?: boolean
        }
      }
    }
  }
}
