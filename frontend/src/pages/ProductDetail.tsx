import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useNavigate } from 'react-router-dom'
import { api } from '../utils/api'
import { http } from '../utils/http'
import { useToast } from '../components/ToastProvider'

type Product = { 
  id: string; 
  title: string; 
  price: number; 
  description?: string; 
  imageUrl?: string;      // Single image URL
  imageUrls?: string[];   // Array of image URLs
  image_url?: string;     // Alternative format
  image?: string;         // Simple format
}

export default function ProductDetail() {
  const { id } = useParams()
  const [product, setProduct] = useState<Product | null>(null)
  const navigate = useNavigate()
  const [activeImg, setActiveImg] = useState(0)
  const [selectedSize, setSelectedSize] = useState('')
  const [selectedColor, setSelectedColor] = useState('')
  const [adding, setAdding] = useState(false)
  const [buying, setBuying] = useState(false)
  const { show } = useToast()

  async function addToCartApi(pid: string) {
    const payload: any = { productId: String(pid), quantity: 1 }
    if (selectedSize) payload.selectedSize = selectedSize
    if (selectedColor) payload.selectedColor = selectedColor
    try {
      return await http.post('/cart/items', payload)
    } catch (e: any) {
      const status = e?.response?.status
      if (status === 404 || status === 405) {
        try {
          return await http.post('/cart', payload)
        } catch (e2: any) {
          const st2 = e2?.response?.status
          if (st2 === 404 || st2 === 405) {
            return await http.post('/cart/add', payload)
          }
          throw e2
        }
      }
      throw e
    }
  }

  useEffect(() => {
    if (!id) return
    ;(async () => {
      try {
        const p = await api<Product>(`/products/${id}`)
        // Normalize all image field variations into imageUrls array
        if (!p.imageUrls || p.imageUrls.length === 0) {
          if (p.imageUrl) {
            p.imageUrls = [p.imageUrl]
          } else if (p.image_url) {
            p.imageUrls = [p.image_url]
          } else if ((p as any).image) {
            p.imageUrls = [(p as any).image]
          }
        }
        setProduct(p)
        return
      } catch (e) {
        // fall back to local sources matching Products.tsx mapping
      }

      // Try public products.json
      try {
        const res = await fetch('/products.json', { cache: 'no-store' })
        if (res.ok) {
          const list: any[] = await res.json()
          const mapped = list.map((j: any) => ({
            id: String(j.id ?? j.slug ?? j.title ?? j.name),
            title: String(j.title ?? j.name ?? ''),
            price: Number(j.price ?? 0),
            description: String(j.description ?? ''),
            imageUrl: j.imageUrl || j.image_url || j.image || j.imageUrls?.[0],
            imageUrls: Array.isArray(j.imageUrls)
              ? j.imageUrls
              : (j.imageUrl ? [j.imageUrl] : (j.image_url ? [j.image_url] : (j.image ? [j.image] : []))),
          })) as Product[]
          const found = mapped.find(p => p.id === id)
          if (found) { setProduct(found); return }
        }
      } catch {}

      // Dynamic import fallback (frontend/products.js)
      try {
        const mod = await import('../../products')
        const list: any[] = (mod as any).default ?? mod
        const mapped = (list as any[]).map((j: any) => ({
          id: String(j.id ?? j.slug ?? j.title ?? j.name),
          title: String(j.title ?? j.name ?? ''),
          price: Number(j.price ?? 0),
          description: String(j.description ?? ''),
          imageUrl: j.imageUrl || j.image_url || j.image || j.imageUrls?.[0],
          imageUrls: Array.isArray(j.imageUrls) 
            ? j.imageUrls 
            : (j.imageUrl ? [j.imageUrl] : (j.image_url ? [j.image_url] : (j.image ? [j.image] : []))),
        })) as Product[]
        const found = mapped.find(p => p.id === id)
        if (found) { setProduct(found); return }
      } catch {}
    })()
  }, [id])

  return (
    <div className="max-w-6xl mx-auto px-4 py-10 grid md:grid-cols-2 gap-10">
      <div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          {product?.imageUrls?.[activeImg] ? (
            <img 
              src={product.imageUrls[activeImg]} 
              alt={product.title} 
              referrerPolicy="no-referrer"
              crossOrigin="anonymous"
              className="h-96 w-full object-cover rounded" 
              onError={(e) => { 
                const img = e.currentTarget as HTMLImageElement
                if (!img.src.includes('weserv') && !img.src.includes('placeholder')) {
                  // Try using image proxy
                  img.src = `https://images.weserv.nl/?url=${encodeURIComponent(product.imageUrls![activeImg])}&w=800&h=600&fit=cover&default=1`
                } else {
                  img.src = 'https://via.placeholder.com/800x600?text=Image+Unavailable'
                }
              }} 
            />
          ) : (
            <div className="h-96 bg-gray-200 rounded flex items-center justify-center text-gray-500">No Image Available</div>
          )}
        </div>
        {product?.imageUrls && product.imageUrls.length > 1 && (
          <div className="mt-3 grid grid-cols-5 gap-2">
            {product.imageUrls.map((u, idx) => (
              <button 
                key={idx} 
                className={`h-20 rounded overflow-hidden border-2 ${idx===activeImg?'border-blue-600':'border-gray-200'} hover:border-blue-400 transition-colors`} 
                onClick={()=>setActiveImg(idx)}
                title={`View image ${idx + 1}`}
              >
                <img 
                  src={u} 
                  alt={`${product.title} - Image ${idx + 1}`}
                  referrerPolicy="no-referrer"
                  crossOrigin="anonymous"
                  className="w-full h-full object-cover" 
                  onError={(e) => {
                    const img = e.currentTarget as HTMLImageElement
                    if (!img.src.includes('weserv') && !img.src.includes('placeholder')) {
                      img.src = `https://images.weserv.nl/?url=${encodeURIComponent(u)}&w=120&h=120&fit=cover&default=1`
                    } else {
                      img.src = 'https://via.placeholder.com/120x120?text=Image'
                    }
                  }} 
                />
              </button>
            ))}
          </div>
        )}
      </div>
      <div>
        <div className="text-sm text-gray-500">In stock</div>
        <h1 className="text-3xl font-semibold mt-1">{product?.title ?? `Product #${id}`}</h1>
        {product?.price != null && <div className="text-2xl mt-2 font-semibold">₹{product.price}</div>}
        {product?.description && <p className="text-gray-600 mt-3 leading-relaxed">{product.description}</p>}

        {(() => {
          const sizes = (product as any)?.sizeOptions ? String((product as any).sizeOptions).split(',').map((s:string)=>s.trim()).filter(Boolean) : []
          return sizes.length > 0 ? (
            <div className="mt-5">
              <div className="text-sm font-medium mb-2">Select Size</div>
              <div className="flex flex-wrap gap-2">
                {sizes.map((s:string) => (
                  <button key={s} className={`px-3 py-1.5 rounded border ${selectedSize===s?'bg-black text-white':'bg-white'}`} onClick={()=>setSelectedSize(s)}>{s}</button>
                ))}
              </div>
            </div>
          ) : null
        })()}

        {product && (product as any).color && (
          <div className="mt-4">
            <div className="text-sm font-medium mb-2">Color</div>
            <button className={`px-3 py-1.5 rounded border ${selectedColor? 'bg-black text-white':'bg-white'}`} onClick={()=>setSelectedColor((product as any).color)}>{(product as any).color}</button>
          </div>
        )}

        <div className="mt-6 flex items-center gap-4">
          <button className="px-4 py-2 bg-black text-white rounded disabled:opacity-50" disabled={adding} onClick={async () => {
            if (!id) return
            try {
              setAdding(true)
              try {
                const me: any = (await http.get('/me')).data
                const roles: string[] = Array.isArray(me?.roles) ? me.roles : []
                if (roles.length > 0 && roles.every(r => String(r).toUpperCase() === 'ADMIN')) {
                  show({ type: 'error', title: 'Forbidden', message: 'Admin session cannot add to cart. Please login as a customer.' })
                  navigate('/login')
                  setAdding(false)
                  return
                }
              } catch {}
              await addToCartApi(id)
              window.dispatchEvent(new CustomEvent('cart:updated'))
              show({ type: 'success', title: 'Cart', message: 'Added to cart' })
            } catch (e: any) {
              const status = e?.response?.status
              if (status === 401) {
                show({ type: 'error', title: 'Sign in required', message: 'Please login to add to cart' })
                navigate('/login')
              } else if (status === 403) {
                show({ type: 'error', title: 'Forbidden', message: 'Please sign in with a customer account to add to cart' })
                navigate('/login')
              } else if (status === 404) {
                show({ type: 'error', title: 'Unavailable', message: 'Product not available to add to cart' })
              } else {
                console.error('Add to cart failed', { status, data: e?.response?.data })
                show({ type: 'error', title: 'Cart', message: 'Failed to add to cart' })
              }
            } finally {
              setAdding(false)
            }
          }}>Add to Cart</button>
          <button className="px-4 py-2 border rounded disabled:opacity-50" disabled={buying} onClick={async () => {
            if (!id) return
            try {
              setBuying(true)
              try {
                const me: any = (await http.get('/me')).data
                const roles: string[] = Array.isArray(me?.roles) ? me.roles : []
                if (roles.length > 0 && roles.every(r => String(r).toUpperCase() === 'ADMIN')) {
                  show({ type: 'error', title: 'Forbidden', message: 'Admin session cannot checkout. Please login as a customer.' })
                  navigate('/login')
                  setBuying(false)
                  return
                }
              } catch {}
              await addToCartApi(id)
              window.dispatchEvent(new CustomEvent('cart:updated'))
              navigate('/checkout')
            } catch (e: any) {
              const status = e?.response?.status
              if (status === 401) {
                show({ type: 'error', title: 'Sign in required', message: 'Please login to checkout' })
                navigate('/login')
              } else if (status === 403) {
                show({ type: 'error', title: 'Forbidden', message: 'Please sign in with a customer account to checkout' })
                navigate('/login')
              } else if (status === 404) {
                show({ type: 'error', title: 'Unavailable', message: 'Product not available to checkout' })
              } else {
                console.error('Buy now add to cart failed', { status, data: e?.response?.data })
                show({ type: 'error', title: 'Checkout', message: 'Failed to start checkout' })
              }
            } finally {
              setBuying(false)
            }
          }}>Buy Now</button>
          <button className="px-4 py-2 border rounded" onClick={async () => { if (!id) return; await api('/wishlist/toggle', { method: 'POST', body: { productId: id }, auth: true }); window.dispatchEvent(new CustomEvent('wishlist:updated')); alert('Wishlist updated'); }}>♥ Wishlist</button>
        </div>

        <div className="mt-8 grid grid-cols-3 gap-4 text-sm text-gray-700">
          <div className="bg-white rounded-lg p-3 border">Free Delivery over ₹499</div>
          <div className="bg-white rounded-lg p-3 border">10-day Returns</div>
          <div className="bg-white rounded-lg p-3 border">Secure Payments</div>
        </div>
      </div>
    </div>
  )
}



