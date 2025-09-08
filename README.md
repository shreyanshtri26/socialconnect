SocialConnect is a full‑stack social platform built on Next.js (App Router), Supabase (Postgres, Auth, Storage, Realtime), Tailwind CSS, and shadcn/ui, providing JWT auth, user profiles, posts with image uploads, follows, likes, comments, personalized feeds, realtime notifications, and essential admin management.

Features
Authentication: Email/username login, JWT access/refresh cookies, logout, refresh, password change/reset flows, and last login tracking.

Profiles: Bio, avatar, privacy (public/private/followers_only), counts (followers/following/posts), and updates via secure endpoints.

Posts: CRUD, 280‑char content, single image (JPEG/PNG ≤2MB), categories, counters for likes/comments, and pagination.

Social: Follow/unfollow, like/unlike, flat comments with delete, and interaction status in feed.

Feed: Chronological feed from followed users including self, with 20 per page and simple pagination.

Realtime: Supabase Realtime subscriptions notify on follows, likes, and comments via a notifications table.

Admin: List/deactivate users, list/delete posts, and simple stats across users, posts, and active‑today.

Tech stack
Next.js 14 App Router with React Server and Client Components.

Supabase JavaScript client for Postgres, Auth, Storage, and Realtime.

JWT via jose for signing and verifying access/refresh tokens on the server.

Tailwind CSS and shadcn/ui for UI composition and styling.

Architecture overview
API routes in app/api/... handle auth, users, posts, comments, feed, notifications, upload, and admin endpoints, with middleware for token checks and role gating.

SQL schema, RLS, and triggers for counts and notification creation live in sql/schema.sql and sql/triggers.sql to maintain integrity and realtime behavior.

Storage uploads validated server‑side (MIME/size) and stored in Supabase bucket, with URL persisted to posts.

Directory structure
See the project tree in the earlier message; this repo contains app/, components/, lib/, hooks/, and sql/ directories aligned with Next.js App Router conventions.

Prerequisites
Node 18+ and pnpm/yarn/npm, Supabase project URL and keys, and a Storage bucket (e.g., images) with public read set for post images.

Enable Realtime on notifications, likes, comments, posts (if needed for UI) in Supabase and ensure RLS policies match schema.sql.

Environment variables
Create .env.local based on .env.example:

NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY, JWT_SECRET, NEXTAUTH_SECRET, NEXTAUTH_URL.

Database setup
Run the SQL in sql/schema.sql and sql/triggers.sql in Supabase SQL editor to create tables, constraints, indexes, and triggers.

Ensure Storage bucket exists (e.g., images) and configure public access for read; server uses service role for uploads.

Install and run
Install dependencies: npm install (or yarn/pnpm), then npm run dev and open http://localhost:3000.

Tailwind CSS is preconfigured and scans app and components; shadcn/ui components are colocated with the app.

Realtime notifications
Notifications are inserted via triggers on follows, likes, and comments; clients subscribe to table changes using Supabase Realtime channels and update UI in NotificationProvider.

Security and RLS
JWT cookies are httpOnly and checked in middleware; RLS ensures users can access only their rows for protected tables; admin actions gated by role.

Deployment
Host on Vercel; set environment variables; point to Supabase; ensure Storage and Realtime configured; Next.js App Router is supported natively by Vercel