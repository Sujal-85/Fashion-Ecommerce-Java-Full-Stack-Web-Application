import React, { createContext, useCallback, useContext, useMemo, useState } from 'react'

export type Toast = { id: number; title?: string; message: string; type?: 'success' | 'error' | 'info' }

type Ctx = {
  toasts: Toast[]
  show: (t: Omit<Toast, 'id'>) => void
  remove: (id: number) => void
}

const ToastCtx = createContext<Ctx | null>(null)

export function useToast() {
  const ctx = useContext(ToastCtx)
  if (!ctx) throw new Error('ToastProvider missing')
  return ctx
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const remove = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), [])
  const show = useCallback((t: Omit<Toast, 'id'>) => {
    const id = Date.now() + Math.floor(Math.random() * 1000)
    setToasts((curr) => [...curr, { id, ...t }])
    setTimeout(() => remove(id), 3000)
  }, [remove])
  const value = useMemo(() => ({ toasts, show, remove }), [toasts, show, remove])
  React.useEffect(() => {
    function onToast(e: any) {
      const d = e?.detail || {}
      if (d && d.message) show({ type: d.type || 'info', title: d.title, message: d.message })
    }
    window.addEventListener('toast:show' as any, onToast)
    return () => window.removeEventListener('toast:show' as any, onToast)
  }, [show])
  return (
    <ToastCtx.Provider value={value}>
      {children}
      <div className="fixed top-4 right-4 z-[1000] space-y-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={
              `min-w-[240px] max-w-sm rounded-lg shadow-lg border text-sm px-4 py-3 bg-white ` +
              (t.type === 'success' ? 'border-green-200 ' : t.type === 'error' ? 'border-red-200 ' : 'border-blue-200 ')
            }
          >
            {t.title && <div className="font-semibold mb-0.5">{t.title}</div>}
            <div
              className={
                (t.type === 'success' ? 'text-green-700' : t.type === 'error' ? 'text-red-700' : 'text-blue-700')
              }
            >
              {t.message}
            </div>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  )
}
