import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api, Page } from '../utils/api'

type Product = { id: string; title: string; price: number; imageUrls?: string[] }

export default function Deals() {
  const [page, setPage] = useState<Page<Product> | null>(null)

  useEffect(() => {
    (async () => {
      try {
        const res = await api<Page<Product>>('/products?tag=deal&size=12')
        setPage(res)
      } catch {
        setPage({ content: [], totalElements: 0, totalPages: 0, number: 0, size: 0 } as any)
      }
    })()
  }, [])

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="rounded-2xl overflow-hidden bg-gradient-to-r from-pink-600 to-rose-500 text-white p-8 mb-8">
        <div className="text-3xl font-extrabold">Today’s Hot Deals</div>
        <div className="opacity-90">Limited-time offers curated for you</div>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {page?.content.map(p => (
          <Link key={p.id} to={`/products/${p.id}`} className="bg-white rounded-xl shadow-sm hover:shadow group">
            <div className="aspect-[4/3] overflow-hidden rounded-t-xl">
              {p.imageUrls?.[0] ? (
                <img src={p.imageUrls[0]} alt={p.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
              ) : <div className="w-full h-full bg-gray-100" />}
            </div>
            <div className="p-3">
              <div className="text-sm font-medium line-clamp-2">{p.title}</div>
              <div className="text-rose-600 font-semibold mt-1">₹{p.price}</div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}



