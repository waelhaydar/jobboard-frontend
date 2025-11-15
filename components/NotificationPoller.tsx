'use client'
import { useEffect, useState, useRef } from 'react'
import { createPortal } from 'react-dom'
import { Bell, BellRing } from 'lucide-react'

interface NotificationItem {
  id: number;
  title: string;
  body: string;
  read: boolean;
  createdAt: string;
  employerId: number | null;
  admin: boolean;
  jobId: string | null;
  Job?: { title: string };
  actionUrl?: string | null;
}

export default function NotificationPoller() {
  const [count, setCount] = useState(0)
  const [notifications, setNotifications] = useState<NotificationItem[]>([])
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [notificationsEnabled, setNotificationsEnabled] = useState(true)
  const [isMounted, setIsMounted] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const notificationsRef = useRef<NotificationItem[]>([])

  useEffect(() => {
    if (typeof window === 'undefined') return
    const stored = window.localStorage.getItem('phoenixNotificationsEnabled')
    if (stored === 'false') {
      setNotificationsEnabled(false)
      setCount(0)
    }
  }, [])

  useEffect(() => {
    setIsMounted(true)
  }, [])

  useEffect(() => {
    if (!notificationsEnabled) {
      return
    }
    let mounted = true
    async function poll() {
      try {
        const res = await fetch('/api/notifications/poll')
        if (!res.ok) throw new Error(`Request failed with status ${res.status}`)
        const j = await res.json()
        const notes: NotificationItem[] = Array.isArray(j.notifications) ? j.notifications : []
        const unreadCount =
          typeof j.unreadCount === 'number'
            ? j.unreadCount
            : notes.filter(note => !note.read).length
        if (!mounted) return

        const previous = notificationsRef.current
        const prevIds = new Set(previous.map(n => n.id))
        const deduped = Array.from(new Map(notes.map(n => [n.id, n])).values()).sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        )

        const newNotes = deduped.filter(note => !prevIds.has(note.id) && !note.read)

        if ('Notification' in window && Notification.permission === 'granted') {
          for (const note of newNotes) {
            try {
              new Notification(note.title, { body: note.body })
            } catch (error) {
              console.error('Failed to display browser notification:', error)
            }
          }
        }

        notificationsRef.current = deduped
        setNotifications(deduped)
        setCount(unreadCount)
        setErrorMessage(null)
      } catch (error) {
        console.error('Failed to poll notifications:', error)
        setErrorMessage('Unable to refresh notifications. Please try again.')
      }
    }
    poll()
    const id = setInterval(poll, 5000)
    return () => {
      mounted = false
      clearInterval(id)
    }
  }, [notificationsEnabled])

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
    notificationsRef.current = notifications
  }, [notifications])

  const handleBellClick = async () => {
    if (
      notificationsEnabled &&
      'Notification' in window &&
      Notification.permission === 'default'
    ) {
      try {
        await Notification.requestPermission()
      } catch (error) {
        console.error('Permission request for notifications failed:', error)
        setErrorMessage('Browser blocked notification permission request.')
      }
    }

    setIsDropdownOpen(!isDropdownOpen)
  }

  const handleNotificationSelect = async (notification: NotificationItem) => {
    if (notification.read) return
    setNotifications(prev =>
      prev.map(note => (note.id === notification.id ? { ...note, read: true } : note)),
    )
    notificationsRef.current = notificationsRef.current.map(note =>
      note.id === notification.id ? { ...note, read: true } : note,
    )
    setCount(prev => Math.max(0, prev - 1))
    try {
      await fetch('/api/notifications/mark-read', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notificationId: notification.id }),
      })
    } catch (error) {
      console.error('Failed to mark notification as read:', error)
    }
  }

  const handleToggleNotifications = () => {
    setNotificationsEnabled(prev => {
      const next = !prev
      if (typeof window !== 'undefined') {
        window.localStorage.setItem('phoenixNotificationsEnabled', String(next))
      }
      if (!next) {
        setCount(0)
      }
      return next
    })
  }

  return (
    <div className="relative inline-block">
      <button
        onClick={handleBellClick}
        aria-haspopup="true"
        aria-expanded={isDropdownOpen}
        aria-label="Notifications"
        className="p-2 rounded-lg hover:bg-muted transition-colors duration-200"
      >
        {count > 0 ? (
          <BellRing className="w-6 h-6 text-primary" />
        ) : (
          <Bell className="w-6 h-6 text-muted-foreground" />
        )}
        {count > 0 && (
          <span className="absolute -top-1 -right-1 bg-primary text-primary-foreground text-xs rounded-full w-5 h-5 flex items-center justify-center">
            {count > 99 ? '99+' : count}
          </span>
        )}
      </button>

      {isMounted && isDropdownOpen &&
        createPortal(
          <>
            <div
              className="fixed inset-0 z-[9998] bg-black/40"
              onClick={() => setIsDropdownOpen(false)}
            />
            <div className="fixed inset-0 z-[9999] flex items-start justify-center mt-16 px-4 pointer-events-none">
            <div
              ref={dropdownRef}
              role="menu"
              aria-label="Notifications"
              className="pointer-events-auto w-[90vw] max-w-3xl bg-card border border-border rounded-lg shadow-lg max-h-[28rem] flex flex-col overflow-hidden"
            >
              <div className="p-4 border-b border-border space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-semibold text-foreground">Notifications</h3>
                    {!notificationsEnabled && (
                      <p className="text-xs text-muted-foreground mt-1">
                        Notifications are turned off.
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={handleToggleNotifications}
                    className="text-xs font-medium text-primary hover:text-primary/80"
                  >
                    {notificationsEnabled ? 'Turn off' : 'Turn on'}
                  </button>
                </div>
                {errorMessage && (
                  <p className="mt-2 text-sm text-destructive">{errorMessage}</p>
                )}
              </div>
              <div
                className="flex-1 overflow-y-auto"
                onWheel={(event) => {
                  event.stopPropagation()
                }}
              >
                {notifications.length === 0 ? (
                  <div className="p-4 text-center text-muted-foreground">
                    No notifications
                  </div>
                ) : (
                  notifications.map((notification) => {
                    const baseClasses =
                      'block border-b border-border transition-colors duration-200 focus:outline-none p-4'
                    const stateClasses = notification.read
                      ? 'bg-card/80 hover:bg-muted'
                      : 'bg-primary/10 hover:bg-primary/20 border-l-4 border-l-primary shadow-sm'
                    const containerClasses = `${baseClasses} ${stateClasses}`

                    if (notification.actionUrl) {
                      return (
                        <a
                          key={notification.id}
                          href={notification.actionUrl}
                          className={containerClasses}
                          role="menuitem"
                          onClick={() => handleNotificationSelect(notification)}
                        >
                          <div className="font-semibold text-foreground">{notification.title}</div>
                          <div className="text-sm text-muted-foreground mt-1 break-words">{notification.body}</div>
                          <div className="text-xs text-muted-foreground mt-2">
                            {new Date(notification.createdAt).toLocaleString()}
                          </div>
                        </a>
                      )
                    }
                    return (
                      <div
                        key={notification.id}
                        className={containerClasses}
                        role="menuitem"
                        tabIndex={0}
                        onClick={() => handleNotificationSelect(notification)}
                        onKeyDown={(event) => {
                          if (event.key === 'Enter' || event.key === ' ') {
                            event.preventDefault()
                            handleNotificationSelect(notification)
                          }
                        }}
                      >
                        <div className="font-semibold text-foreground">{notification.title}</div>
                        <div className="text-sm text-muted-foreground mt-1 break-words">{notification.body}</div>
                        <div className="text-xs text-muted-foreground mt-2">
                          {new Date(notification.createdAt).toLocaleString()}
                        </div>
                      </div>
                    )
                  })
                )}
              </div>
              {notifications.length > 0 && (
                <div className="flex items-center justify-between gap-3 p-3 border-t border-border text-sm">
                  <button
                    type="button"
                    className="text-muted-foreground hover:text-foreground transition-colors duration-200"
                    onClick={async () => {
                      try {
                        await fetch('/api/notifications/mark-read', { method: 'POST' })
                        setNotifications(prev => prev.map(note => ({ ...note, read: true })))
                        notificationsRef.current = notificationsRef.current.map(note => ({
                          ...note,
                          read: true,
                        }))
                        setCount(0)
                      } catch (error) {
                        console.error('Failed to mark all notifications as read:', error)
                      }
                    }}
                  >
                    Mark all as read
                  </button>
                  <a
                    href="/mailbox"
                    className="text-primary hover:text-primary/80 transition-colors duration-200"
                    onClick={() => setIsDropdownOpen(false)}
                  >
                    View all →
                  </a>
                </div>
              )}
            </div>
            </div>
          </>,
          document.body
        )}
    </div>
  )
}
