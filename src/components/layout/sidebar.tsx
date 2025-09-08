'use client'
import Link from 'next/link'

export function Sidebar() {
  return (
    <aside className="w-64 shrink-0 border-r bg-white min-h-[calc(100vh-56px)] p-4">
      <ul className="space-y-2 text-sm">
        <li><Link href="/dashboard">Home</Link></li>
        <li><Link href="/dashboard/users">People</Link></li>
        <li><Link href="/dashboard/profile">My Profile</Link></li>
        <li><Link href="/dashboard/notifications">Notifications</Link></li>
        <li><Link href="/dashboard/admin">Admin</Link></li>
      </ul>
    </aside>
  )
}
