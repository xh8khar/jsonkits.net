'use client'

import { useEffect, useState, createContext, useContext, useCallback } from 'react'
import { Check, Info, TriangleAlert, X } from 'lucide-react'
import type { Toast } from '@/types'

interface ToastContextType {
  addToast: (message: string, type?: Toast['type']) => void
}

const ToastContext = createContext<ToastContextType>({ addToast: () => {} })

export const useToast = () => useContext(ToastContext)

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])

  const addToast = useCallback((message: string, type: Toast['type'] = 'success') => {
    const id = Math.random().toString(36).slice(2)
    // Keep the stack shallow: a burst of conversions shouldn't bury the page.
    setToasts(prev => [...prev.slice(-2), { id, message, type }])
  }, [])

  const removeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id))
  }, [])

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="pointer-events-none fixed bottom-4 right-4 z-90 flex w-[min(23rem,calc(100vw-2rem))] flex-col gap-2"
      >
        {toasts.map(toast => (
          <ToastItem key={toast.id} toast={toast} onDone={() => removeToast(toast.id)} />
        ))}
      </div>
    </ToastContext.Provider>
  )
}

const accents: Record<Toast['type'], { stripe: string; icon: string; Icon: typeof Check }> = {
  success: { stripe: 'bg-ok', icon: 'text-ok', Icon: Check },
  error: { stripe: 'bg-bad', icon: 'text-bad', Icon: TriangleAlert },
  info: { stripe: 'bg-accent', icon: 'text-accent', Icon: Info },
}

function ToastItem({ toast, onDone }: { toast: Toast; onDone: () => void }) {
  const [exiting, setExiting] = useState(false)
  const { stripe, icon, Icon } = accents[toast.type]

  const dismiss = useCallback(() => {
    setExiting(true)
    setTimeout(onDone, 200)
  }, [onDone])

  useEffect(() => {
    const timer = setTimeout(dismiss, toast.type === 'error' ? 5000 : 2800)
    return () => clearTimeout(timer)
  }, [dismiss, toast.type])

  return (
    <div
      role="status"
      className="pointer-events-auto relative flex items-start gap-2.5 overflow-hidden rounded-lg border border-line bg-surface py-2.5 pl-3.5 pr-2 shadow-pop"
      style={{ animation: exiting ? 'toastOut 0.2s ease-in forwards' : 'toastIn 0.22s cubic-bezier(0.16,1,0.3,1)' }}
    >
      <span className={`absolute inset-y-0 left-0 w-[3px] ${stripe}`} aria-hidden="true" />
      <Icon className={`mt-px h-4 w-4 shrink-0 ${icon}`} aria-hidden="true" strokeWidth={2.25} />
      <span className="flex-1 text-[13px] leading-snug text-ink">{toast.message}</span>
      <button
        onClick={dismiss}
        aria-label="Dismiss notification"
        className="-mt-0.5 shrink-0 rounded-md p-1 text-ink-subtle transition-colors hover:bg-surface-2 hover:text-ink cursor-pointer"
      >
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  )
}
