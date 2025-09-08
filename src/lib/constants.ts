export const APP_NAME = 'SocialConnect'
export const APP_DESCRIPTION = 'A comprehensive social media platform for connecting with others and sharing content'

export const DEFAULT_PAGE_SIZE = 20
export const MAX_PAGE_SIZE = 100

export const POST_CATEGORIES = {
  general: 'General',
  announcement: 'Announcement',
  question: 'Question'
} as const

export const NOTIFICATION_TYPES = {
  follow: 'follow',
  like: 'like',
  comment: 'comment'
} as const

export const PROFILE_VISIBILITY = {
  public: 'Public',
  private: 'Private',
  followers_only: 'Followers Only'
} as const

export const USER_ROLES = {
  user: 'User',
  admin: 'Admin'
} as const

export const IMAGE_UPLOAD = {
  maxSize: 2 * 1024 * 1024, // 2MB
  allowedTypes: ['image/jpeg', 'image/jpg', 'image/png'],
  allowedExtensions: ['.jpg', '.jpeg', '.png']
} as const

export const VALIDATION_RULES = {
  username: {
    minLength: 3,
    maxLength: 30,
    pattern: /^[a-zA-Z0-9_]+$/
  },
  password: {
    minLength: 8,
    requireUppercase: true,
    requireLowercase: true,
    requireNumber: true
  },
  bio: {
    maxLength: 160
  },
  postContent: {
    maxLength: 280
  },
  commentContent: {
    maxLength: 200
  }
} as const

export const API_ENDPOINTS = {
  // Auth
  auth: {
    register: '/api/auth/register',
    login: '/api/auth/login',
    logout: '/api/auth/logout',
    passwordReset: '/api/auth/password-reset',
    passwordResetConfirm: '/api/auth/password-reset-confirm',
    changePassword: '/api/auth/change-password',
    refreshToken: '/api/auth/token/refresh'
  },
  // Users
  users: {
    list: '/api/users',
    me: '/api/users/me',
    profile: (id: string) => `/api/users/${id}`,
    follow: (id: string) => `/api/users/${id}/follow`,
    followers: (id: string) => `/api/users/${id}/followers`,
    following: (id: string) => `/api/users/${id}/following`
  },
  // Posts
  posts: {
    list: '/api/posts',
    create: '/api/posts',
    detail: (id: string) => `/api/posts/${id}`,
    like: (id: string) => `/api/posts/${id}/like`,
    likeStatus: (id: string) => `/api/posts/${id}/like-status`,
    comments: (id: string) => `/api/posts/${id}/comments`
  },
  // Comments
  comments: {
    delete: (id: string) => `/api/comments/${id}`
  },
  // Feed
  feed: '/api/feed',
  // Notifications
  notifications: {
    list: '/api/notifications',
    markRead: (id: string) => `/api/notifications/${id}/read`,
    markAllRead: '/api/notifications/mark-all-read'
  },
  // Upload
  upload: '/api/upload',
  // Admin
  admin: {
    users: '/api/admin/users',
    userDetail: (id: string) => `/api/admin/users/${id}`,
    deactivateUser: (id: string) => `/api/admin/users/${id}/deactivate`,
    posts: '/api/admin/posts',
    deletePost: (id: string) => `/api/admin/posts/${id}`,
    stats: '/api/admin/stats'
  }
} as const

export const ERROR_MESSAGES = {
  UNAUTHORIZED: 'Unauthorized access',
  FORBIDDEN: 'Access forbidden',
  NOT_FOUND: 'Resource not found',
  BAD_REQUEST: 'Invalid request',
  INTERNAL_ERROR: 'Internal server error',
  VALIDATION_ERROR: 'Validation error',
  EMAIL_ALREADY_EXISTS: 'Email already exists',
  USERNAME_ALREADY_EXISTS: 'Username already exists',
  INVALID_CREDENTIALS: 'Invalid email or password',
  USER_NOT_FOUND: 'User not found',
  POST_NOT_FOUND: 'Post not found',
  COMMENT_NOT_FOUND: 'Comment not found',
  ALREADY_FOLLOWING: 'Already following this user',
  NOT_FOLLOWING: 'Not following this user',
  CANNOT_FOLLOW_SELF: 'Cannot follow yourself',
  ALREADY_LIKED: 'Post already liked',
  NOT_LIKED: 'Post not liked',
  UPLOAD_FAILED: 'File upload failed',
  INVALID_FILE_TYPE: 'Invalid file type',
  FILE_TOO_LARGE: 'File too large'
} as const

export const SUCCESS_MESSAGES = {
  REGISTRATION_SUCCESS: 'Registration successful',
  LOGIN_SUCCESS: 'Login successful',
  LOGOUT_SUCCESS: 'Logout successful',
  PASSWORD_RESET_SENT: 'Password reset email sent',
  PASSWORD_RESET_SUCCESS: 'Password reset successful',
  PASSWORD_CHANGED: 'Password changed successfully',
  PROFILE_UPDATED: 'Profile updated successfully',
  POST_CREATED: 'Post created successfully',
  POST_UPDATED: 'Post updated successfully',
  POST_DELETED: 'Post deleted successfully',
  COMMENT_CREATED: 'Comment created successfully',
  COMMENT_DELETED: 'Comment deleted successfully',
  FOLLOWED_USER: 'User followed successfully',
  UNFOLLOWED_USER: 'User unfollowed successfully',
  POST_LIKED: 'Post liked successfully',
  POST_UNLIKED: 'Post unliked successfully',
  UPLOAD_SUCCESS: 'File uploaded successfully',
  NOTIFICATIONS_MARKED_READ: 'All notifications marked as read'
} as const
