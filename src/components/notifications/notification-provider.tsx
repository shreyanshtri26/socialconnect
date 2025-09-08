'use client'

import { ReactNode, useEffect } from 'react'
import { supabase } from '@/lib/supabase'

export function NotificationProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    // Subscribe to DB changes on notifications table
    const channel = supabase
      .channel('notifications')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notifications' }, (payload) => {
        // Optionally dispatch to a toast system or state manager
        // console.log('New notification', payload.new)
        // Implement toast here if desired
      })
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  return <>{children}</>
}
