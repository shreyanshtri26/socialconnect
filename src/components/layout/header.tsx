'use client'
import Link from 'next/link'

export function Header() {
  return (
    <header className="sticky top-0 z-20 bg-white border-b">
      <div className="container mx-auto flex h-14 items-center justify-between px-4">
        <Link href="/dashboard" className="font-semibold">SocialConnect</Link>
        <nav className="flex gap-4 text-sm">
          <Link href="/dashboard">Feed</Link>
          <Link href="/dashboard/notifications">Notifications</Link>
          <Link href="/dashboard/profile">Profile</Link>
          <Link href="/dashboard/admin">Admin</Link>
        </nav>
      </div>
    </header>
  )
}
