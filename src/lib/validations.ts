import { z } from 'zod'

// Auth validations
export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  username: z
    .string()
    .min(3, 'Username must be at least 3 characters')
    .max(30, 'Username must be less than 30 characters')
    .regex(/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers, and underscores'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  first_name: z.string().min(1, 'First name is required').max(50),
  last_name: z.string().min(1, 'Last name is required').max(50),
})

export const loginSchema = z.object({
  email: z.string().min(1, 'Email or username is required'),
  password: z.string().min(1, 'Password is required'),
})

export const passwordResetSchema = z.object({
  email: z.string().email('Invalid email address'),
})

export const passwordResetConfirmSchema = z.object({
  token: z.string().min(1, 'Reset token is required'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
})

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
})

// Profile validations
export const updateProfileSchema = z.object({
  first_name: z.string().max(50).optional(),
  last_name: z.string().max(50).optional(),
  bio: z.string().max(160, 'Bio must be less than 160 characters').optional(),
  avatar_url: z.string().url().optional(),
  website: z.string().url().optional(),
  location: z.string().max(100).optional(),
  visibility: z.enum(['public', 'private', 'followers_only']).optional(),
})

// Post validations
export const createPostSchema = z.object({
  content: z
    .string()
    .min(1, 'Post content is required')
    .max(280, 'Post content must be less than 280 characters'),
  image_url: z.string().url().optional(),
  category: z.enum(['general', 'announcement', 'question']).optional(),
})

export const updatePostSchema = z.object({
  content: z
    .string()
    .min(1, 'Post content is required')
    .max(280, 'Post content must be less than 280 characters')
    .optional(),
  image_url: z.string().url().optional(),
  category: z.enum(['general', 'announcement', 'question']).optional(),
})

// Comment validations
export const createCommentSchema = z.object({
  content: z
    .string()
    .min(1, 'Comment content is required')
    .max(200, 'Comment must be less than 200 characters'),
})

// General validations
export const paginationSchema = z.object({
  page: z.number().min(1).optional(),
  limit: z.number().min(1).max(100).optional(),
})

export const idSchema = z.object({
  id: z.string().uuid('Invalid ID format'),
})
