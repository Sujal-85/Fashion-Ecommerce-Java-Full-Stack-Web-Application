import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { api, Page } from '../utils/api'

type Product = {
  id: string
  title: string
  price: number
  imageUrl?: string      // Single image URL (most common format from backend)
  imageUrls?: string[]   // Array of image URLs
  image_url?: string     // Alternative underscore format
  image?: string         // Simple image field
}

export default function Products() {
  const [page, setPage] = useState<Page<Product> | null>(null)
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState('')
  const [brand, setBrand] = useState('')
  const [color, setColor] = useState('')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const location = useLocation()

  async function load(params: Record<string, any> = {}) {
    setLoading(true)
    try {
      console.log('Customer Products: Loading from /products...')
      const qs = new URLSearchParams({ size: '16', ...params }).toString()
      console.log('Customer Products: Query string:', qs)
      const data = await api<Page<Product>>(`/products?${qs}`)
      console.log('Customer Products: Response:', data)
      console.log('Customer Products: First product:', data?.content?.[0])
      
      if (data && data.content && data.content.length > 0) {
        console.log('Customer Products: Found', data.content.length, 'products')
        setPage(data)
        setLoading(false)
        return
      }
      console.log('Customer Products: No products from backend, trying fallback...')
      // fallthrough to local JSON if backend empty
    } catch (e) {
      console.error('Customer Products: API error:', e)
      // ignore and try local json
    }

    // Local JSON fallback: try public file first
    try {
      const res = await fetch('/products.json', { cache: 'no-store' })
      if (res.ok) {
        const json: any[] = await res.json()
        const mapped: Product[] = json.map((j: any, idx: number) => ({
          id: String(j.id ?? j.slug ?? `product-${idx}-${Date.now()}`),
          title: String(j.title ?? j.name ?? ''),
          price: Number(j.price ?? 0),
          imageUrl: j.imageUrl || j.image_url || j.image || j.imageUrls?.[0],
          imageUrls: Array.isArray(j.imageUrls) 
            ? j.imageUrls 
            : (j.imageUrl ? [j.imageUrl] : (j.image_url ? [j.image_url] : (j.image ? [j.image] : []))),
        }))
        setPage({ content: mapped, totalElements: mapped.length, totalPages: 1, number: 0, size: mapped.length })
        return
      }
    } catch {}

    // Dynamic import fallback (for products.json located at frontend/products.json)
    try {
      const mod = await import('../../products')
      const json: any[] = (mod as any).default ?? mod
      const mapped: Product[] = (json as any[]).map((j: any, idx: number) => ({
        id: String(j.id ?? j.slug ?? `product-${idx}-${Date.now()}`),
        title: String(j.title ?? j.name ?? ''),
        price: Number(j.price ?? 0),
        imageUrl: j.imageUrl || j.image_url || j.image || j.imageUrls?.[0],
        imageUrls: Array.isArray(j.imageUrls) 
          ? j.imageUrls 
          : (j.imageUrl ? [j.imageUrl] : (j.image_url ? [j.image_url] : (j.image ? [j.image] : []))),
      }))
      setPage({ content: mapped, totalElements: mapped.length, totalPages: 1, number: 0, size: mapped.length })
    } catch (e) {
      // last resort: show empty state
      setPage({ content: [], totalElements: 0, totalPages: 0, number: 0, size: 0 })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      const sp = new URLSearchParams(location.search)
      const init: Record<string, any> = {}
      const cat = sp.get('category') || ''
      if (cat) init.category = cat
      setQ(sp.get('q') || '')
      setBrand(sp.get('brand') || '')
      setColor(sp.get('color') || '')
      setMinPrice(sp.get('minPrice') || '')
      setMaxPrice(sp.get('maxPrice') || '')
      await load(init)
    })()
    return () => { cancelled = true }
  }, [location.search])

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-semibold mb-6">All Products</h1>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Filters Sidebar */}
        <aside className="md:col-span-1 bg-white rounded-xl border border-gray-100 shadow-sm p-4 h-max">
          <div className="space-y-4">
            <div>
              <div className="text-sm font-semibold mb-2">Search</div>
              <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search products" className="input-field" />
            </div>
            <div>
              <div className="text-sm font-semibold mb-2">Brand</div>
              <input value={brand} onChange={e => setBrand(e.target.value)} placeholder="e.g., Nike" className="input-field" />
            </div>
            <div>
              <div className="text-sm font-semibold mb-2">Color</div>
              <input value={color} onChange={e => setColor(e.target.value)} placeholder="e.g., Black" className="input-field" />
            </div>
            <div>
              <div className="text-sm font-semibold mb-2">Price Range</div>
              <div className="flex gap-2">
                <input value={minPrice} onChange={e => setMinPrice(e.target.value)} placeholder="Min" className="input-field" />
                <input value={maxPrice} onChange={e => setMaxPrice(e.target.value)} placeholder="Max" className="input-field" />
              </div>
            </div>
            <div className="flex gap-2 pt-2">
              <button className="btn-primary flex-1" onClick={() => load({ q, brand, color, minPrice, maxPrice })}>Apply</button>
              <button className="btn-secondary" onClick={() => { setQ(''); setBrand(''); setColor(''); setMinPrice(''); setMaxPrice(''); load({}); }}>Reset</button>
            </div>
          </div>
        </aside>

        {/* Products Grid */}
        <section className="md:col-span-3">
          {loading ? (
            <div className="flex justify-center py-20"><div className="loading-spinner" /></div>
          ) : page?.content.length === 0 ? (
            <div className="text-center py-20">
              <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
              </svg>
              <h3 className="mt-2 text-sm font-medium text-gray-900">No products found</h3>
              <p className="mt-1 text-sm text-gray-500">Try adjusting your filters or check back later.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {page?.content.map((p, index) => {
                // Get image URL from multiple possible fields
                const product = p as any
                const imageUrl = 
                  product.imageUrl ||          // Single imageUrl field (most common)
                  product.imageUrls?.[0] ||    // Array imageUrls[0]
                  product.image_url ||         // Underscore version
                  product.image ||             // Simple image field
                  'https://via.placeholder.com/400x300?text=No+Image'
                
                console.log(`Product ${index}:`, p.title, 'Image:', imageUrl)
                
                return (
                <Link to={`/products/${p.id}`} key={p.id || `product-${index}`} className="product-card group">
                  <div className="relative overflow-hidden bg-gray-100">
                    <img
                      src={imageUrl}
                      alt={p.title}
                      referrerPolicy="no-referrer"
                      crossOrigin="anonymous"
                      loading="lazy"
                      className="h-48 w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      onError={(e) => { 
                        console.error('Image load failed for:', p.title, imageUrl)
                        const img = e.currentTarget as HTMLImageElement
                        // Try loading through a proxy or show placeholder
                        if (!img.src.includes('placeholder')) {
                          img.src = `https://images.weserv.nl/?url=${encodeURIComponent(imageUrl)}&w=400&h=300&fit=cover&default=1`
                        }
                      }}
                    />
                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button className="bg-white p-2 rounded-full shadow hover:shadow-md" title="Add to wishlist">♥</button>
                    </div>
                  </div>
                  <div className="p-3">
                    <div className="text-sm font-medium line-clamp-2" title={p.title}>{p.title}</div>
                    <div className="text-gray-700 mt-1">₹{p.price?.toFixed ? p.price.toFixed(2) : p.price}</div>
                  </div>
                </Link>
              )})}
            </div>
          )}
          <div className="mt-6 flex gap-2">
            <button disabled={!page || page.number <= 0} className="btn-secondary disabled:opacity-50" onClick={() => load({ page: String((page?.number ?? 0) - 1), q, brand, color, minPrice, maxPrice })}>Prev</button>
            <button disabled={!page || (page.number + 1) >= (page.totalPages ?? 0)} className="btn-secondary disabled:opacity-50" onClick={() => load({ page: String((page?.number ?? 0) + 1), q, brand, color, minPrice, maxPrice })}>Next</button>
          </div>
        </section>
      </div>
    </div>
  )
}



