import { Link, Outlet, useLocation } from 'react-router-dom'

export default function AdminLayout() {
  const loc = useLocation()
  const isActive = (p: string) => loc.pathname.startsWith(p)
  return (
    <div className="min-h-screen grid grid-cols-[260px,1fr] bg-gray-100">
      <aside className="relative bg-gray-950 text-white">
        <div className="p-5 border-b border-white/10 bg-gradient-to-br from-indigo-600 to-fuchsia-600">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-white/20 backdrop-blur flex items-center justify-center">
              <span className="font-bold text-lg">A</span>
            </div>
            <div>
              <div className="text-lg font-extrabold leading-5">Admin Panel</div>
              <div className="text-xs text-white/80">FashionShop</div>
            </div>
          </div>
        </div>
        <nav className="p-4 space-y-1">
          <Link to="/admin" className={`flex items-center gap-3 px-3 py-2 rounded-lg transition ${isActive('/admin') && loc.pathname === '/admin' ? 'bg-white/10' : 'hover:bg-white/5'}`}>
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 13h8V3H3z"/><path d="M13 21h8V11h-8z"/><path d="M13 3h8"/><path d="M3 21h8"/></svg>
            <span>Dashboard</span>
          </Link>
          <Link to="/admin/orders" className={`flex items-center gap-3 px-3 py-2 rounded-lg transition ${isActive('/admin/orders') ? 'bg-white/10' : 'hover:bg-white/5'}`}>
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15V8a2 2 0 0 0-2-2h-3"/><path d="M3 15V8a2 2 0 0 1 2-2h3"/><path d="M3 8l7.89 5.26a2 2 0 0 0 2.22 0L21 8"/><path d="M5 19h14"/></svg>
            <span>Orders</span>
          </Link>
          <Link to="/admin/products" className={`flex items-center gap-3 px-3 py-2 rounded-lg transition ${isActive('/admin/products') ? 'bg-white/10' : 'hover:bg-white/5'}`}>
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73L13 2.27a2 2 0 0 0-2 0L4 6.27A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>
            <span>Products</span>
          </Link>
          <Link to="/admin/payments" className={`flex items-center gap-3 px-3 py-2 rounded-lg transition ${isActive('/admin/payments') ? 'bg-white/10' : 'hover:bg-white/5'}`}>
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/></svg>
            <span>Payments</span>
          </Link>
        </nav>
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-white/10 text-sm text-white/80">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-full bg-white/10" />
            <div>
              <div className="font-medium">Admin</div>
              <div className="text-xs text-white/60">Signed in</div>
            </div>
          </div>
        </div>
      </aside>
      <div className="flex flex-col min-h-screen">
        <header className="sticky top-0 z-10 bg-white/70 backdrop-blur border-b border-gray-200">
          <div className="px-6 h-14 flex items-center justify-between">
            <div className="font-semibold">{loc.pathname === '/admin' ? 'Dashboard' : loc.pathname.split('/').slice(-1)[0]?.replace(/^[a-z]/, s=>s.toUpperCase())}</div>
            <div className="flex items-center gap-3">
              <div className="hidden md:block text-sm text-gray-500">Admin Area</div>
              <div className="h-8 w-8 rounded-full bg-gray-200" />
            </div>
          </div>
        </header>
        <main className="p-6">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}


