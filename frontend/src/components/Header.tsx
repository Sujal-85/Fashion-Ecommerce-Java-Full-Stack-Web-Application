import React, { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { http } from '../utils/http'
import { useToast } from './ToastProvider'

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isAccountOpen, setIsAccountOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [cartCount, setCartCount] = useState(0)
  const [wishCount, setWishCount] = useState(0)
  const [user, setUser] = useState<any>(null)
  const navigate = useNavigate()
  const accountRef = useRef<HTMLDivElement>(null)
  const { show } = useToast()

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/products?q=${encodeURIComponent(searchQuery.trim())}`)
    }
  }

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (accountRef.current && !accountRef.current.contains(event.target as Node)) {
        setIsAccountOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  async function refreshCounts() {
    try {
      const token = localStorage.getItem('token')
      if (!token) { setCartCount(0); setWishCount(0); return }
      const [cartRes, wlRes] = await Promise.all([
        http.get('/cart').catch(() => null),
        http.get('/wishlist').catch(() => null),
      ])
      const items = (cartRes?.data?.items ?? []) as Array<{ quantity: number }>
      setCartCount(items.reduce((s, i) => s + (i.quantity || 0), 0))
      const wlp = (wlRes?.data?.productIds ?? []) as string[]
      setWishCount(wlp.length)
    } catch {
      // ignore errors for header counts
    }
  }

  useEffect(() => {
    async function refreshUser() {
      try {
        const token = localStorage.getItem('token')
        if (!token) { setUser(null); return }
        const res = await fetch('/api/me', { headers: { Authorization: `Bearer ${token}` } })
        if (res.ok) setUser(await res.json()); else setUser(null)
      } catch { setUser(null) }
    }
    refreshCounts()
    refreshUser()
    function onCart() { refreshCounts() }
    function onWish() { refreshCounts() }
    function onAuth() { refreshCounts(); refreshUser() }
    function onFocus() { refreshCounts(); refreshUser() }
    window.addEventListener('cart:updated' as any, onCart)
    window.addEventListener('wishlist:updated' as any, onWish)
    window.addEventListener('auth:changed' as any, onAuth)
    window.addEventListener('focus', onFocus)
    return () => {
      window.removeEventListener('cart:updated' as any, onCart)
      window.removeEventListener('wishlist:updated' as any, onWish)
      window.removeEventListener('auth:changed' as any, onAuth)
      window.removeEventListener('focus', onFocus)
    }
  }, [])

  return (
    <header className="bg-white shadow-lg sticky top-0 z-50">
      <div className="container-custom">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xl">F</span>
            </div>
            <span className="text-2xl font-bold gradient-text">FashionShop</span>
          </Link>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-lg mx-8">
            <div className="relative w-full">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search for products, brands and more..."
                className="w-full pl-4 pr-12 py-3 border border-gray-300 rounded-full focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
              />
              <button
                type="submit"
                className="absolute right-2 top-1/2 transform -translate-y-1/2 p-2 text-gray-400 hover:text-blue-600 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </button>
            </div>
          </form>

          {/* Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            <Link to="/products" className="text-gray-700 hover:text-blue-600 font-medium transition-colors">
              Products
            </Link>
            <Link to="/categories" className="text-gray-700 hover:text-blue-600 font-medium transition-colors">
              Categories
            </Link>
            <Link to="/orders" className="text-gray-700 hover:text-blue-600 font-medium transition-colors">
              Orders
            </Link>
            <Link to="/deals" className="text-gray-700 hover:text-blue-600 font-medium transition-colors">
              Deals
            </Link>
          </nav>

          {/* User Actions */}
          <div className="flex items-center space-x-4">
            {/* Wishlist */}
            <Link to="/wishlist" className="relative p-2 text-gray-700 hover:text-red-500 transition-colors">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">{wishCount}</span>
            </Link>

            {/* Cart */}
            <Link to="/cart" className="relative p-2 text-gray-700 hover:text-blue-600 transition-colors">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.5 5M7 13l2.5 5m6-5v6a2 2 0 01-2 2H9a2 2 0 01-2-2v-6m8 0V9a2 2 0 00-2-2H9a2 2 0 00-2 2v4.01" />
              </svg>
              <span className="absolute -top-1 -right-1 bg-blue-600 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">{cartCount}</span>
            </Link>

            {/* User Menu */}
            <div className="relative" ref={accountRef}>
              <button 
                onClick={() => setIsAccountOpen(!isAccountOpen)}
                className="flex items-center space-x-2 p-2 text-gray-700 hover:text-blue-600 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                <span className="hidden md:block">Account</span>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              
              {/* Account Dropdown */}
              {isAccountOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50">
                  {user ? (
                    <>
                      <div className="px-4 py-2 text-sm text-gray-600">Signed in as<br/><span className="font-medium">{user.firstName ? `${user.firstName} ${user.lastName||''}`.trim() : user.email}</span></div>
                      <Link to="/profile" className="block px-4 py-2 text-gray-700 hover:bg-gray-100" onClick={() => setIsAccountOpen(false)}>My Profile</Link>
                      <Link to="/orders" className="block px-4 py-2 text-gray-700 hover:bg-gray-100" onClick={() => setIsAccountOpen(false)}>My Orders</Link>
                      <Link to="/wishlist" className="block px-4 py-2 text-gray-700 hover:bg-gray-100" onClick={() => setIsAccountOpen(false)}>Wishlist</Link>
                      <div className="border-t border-gray-200 my-2"></div>
                      <button className="block w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100" onClick={() => {
                        localStorage.removeItem('token')
                        setUser(null)
                        window.dispatchEvent(new CustomEvent('auth:changed'))
                        setIsAccountOpen(false)
                        show({ type: 'success', title: 'Signed out', message: 'You have been logged out' })
                      }}>Logout</button>
                    </>
                  ) : (
                    <>
                      <Link to="/login" className="block px-4 py-2 text-gray-700 hover:bg-gray-100 transition-colors" onClick={() => setIsAccountOpen(false)}>Sign In</Link>
                      <Link to="/signup" className="block px-4 py-2 text-gray-700 hover:bg-gray-100 transition-colors" onClick={() => setIsAccountOpen(false)}>Sign Up</Link>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden p-2 text-gray-700 hover:text-blue-600 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={isMenuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden border-t border-gray-200 py-4">
            <div className="px-4 space-y-4">
              <form onSubmit={handleSearch}>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search products..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </form>
              <nav className="space-y-2">
                <Link to="/products" className="block py-2 text-gray-700 hover:text-blue-600 font-medium">
                  Products
                </Link>
                <Link to="/categories" className="block py-2 text-gray-700 hover:text-blue-600 font-medium">
                  Categories
                </Link>
                <Link to="/orders" className="block py-2 text-gray-700 hover:text-blue-600 font-medium">
                  Orders
                </Link>
                <Link to="/deals" className="block py-2 text-gray-700 hover:text-blue-600 font-medium">
                  Deals
                </Link>
                <Link to="/wishlist" className="block py-2 text-gray-700 hover:text-blue-600 font-medium">
                  Wishlist
                </Link>
                <Link to="/cart" className="block py-2 text-gray-700 hover:text-blue-600 font-medium">
                  Cart
                </Link>
              </nav>
            </div>
          </div>
        )}
      </div>
    </header>
  )
}

