import { useEffect, useState } from 'react'
import axios from 'axios'
import { Link } from 'react-router-dom'

type Wishlist = { productIds: string[] }
type WItem = { id: string; title: string; price: number; imageUrl?: string }

export default function Wishlist() {
  const [items, setItems] = useState<WItem[]>([])
  const [loading, setLoading] = useState(true)

  async function headers() {
    const token = localStorage.getItem('token')
    return { Authorization: token ? `Bearer ${token}` : '' }
  }

  async function load() {
    setLoading(true)
    try {
      const wlRes = await axios.get('/api/wishlist', { headers: await headers() })
      const ids: string[] = wlRes.data?.productIds || []
      const results: WItem[] = []
      await Promise.all(ids.map(async (id) => {
        try {
          const p = await axios.get(`/api/products/${id}`)
          const d = p.data
          results.push({ id, title: d?.title ?? `Product #${id}`, price: Number(d?.price ?? 0), imageUrl: d?.imageUrls?.[0] })
        } catch {
          results.push({ id, title: `Product #${id}`, price: 0 })
        }
      }))
      setItems(results)
    } catch {
      setItems([])
    } finally {
      setLoading(false)
    }
  }

  async function remove(pid: string) {
    await axios.post('/api/wishlist/remove', { productId: pid }, { headers: await headers() })
    await load()
    window.dispatchEvent(new CustomEvent('wishlist:updated'))
  }

  async function addToCart(pid: string) {
    try {
      const token = localStorage.getItem('token')
      await axios.post('/api/cart/items', { productId: pid, quantity: 1, selectedSize: '', selectedColor: '' }, { headers: { Authorization: token ? `Bearer ${token}` : '' } })
      window.dispatchEvent(new CustomEvent('cart:updated'))
    } catch {}
  }

  useEffect(() => { load() }, [])

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-semibold mb-6">My Wishlist</h1>
      {loading ? (
        <div className="bg-white rounded-xl shadow-sm p-6">Loading...</div>
      ) : items.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {items.map(it => (
            <div key={it.id} className="group bg-white rounded-xl shadow-sm hover:shadow transition overflow-hidden">
              <Link to={`/products/${it.id}`} className="block">
                <div className="aspect-[4/3] bg-gray-100 overflow-hidden">
                  {it.imageUrl ? (
                    <img src={it.imageUrl} alt={it.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" onError={(e)=>{ (e.currentTarget as HTMLImageElement).src='https://via.placeholder.com/400x300?text=Image' }} />
                  ) : (
                    <div className="w-full h-full" />
                  )}
                </div>
              </Link>
              <div className="p-3">
                <div className="text-sm font-medium line-clamp-2" title={it.title}>{it.title}</div>
                <div className="mt-1 font-semibold">₹{Number(it.price).toFixed(2)}</div>
                <div className="mt-3 flex gap-2">
                  <button className="px-3 py-1.5 bg-black text-white rounded" onClick={()=>addToCart(it.id)}>Add to cart</button>
                  <button className="px-3 py-1.5 border rounded" onClick={()=>remove(it.id)}>Remove</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm p-6">No items in wishlist.</div>
      )}
    </div>
  )
}



