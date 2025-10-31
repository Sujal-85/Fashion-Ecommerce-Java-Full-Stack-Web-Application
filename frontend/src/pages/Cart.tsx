import { useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import { Link, useNavigate } from 'react-router-dom'

type CartItem = {
  productId: string
  title: string
  imageUrl?: string | null
  selectedSize?: string | null
  selectedColor?: string | null
  quantity: number
  unitPrice: number
}

type Cart = {
  items: CartItem[]
  subtotal: number
}

export default function Cart() {
  const [cart, setCart] = useState<Cart | null>(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  async function authHeaders() {
    const token = localStorage.getItem('token')
    return { Authorization: token ? `Bearer ${token}` : '' }
  }

  async function load() {
    setLoading(true)
    try {
      const res = await axios.get('/api/cart', { headers: await authHeaders() })
      setCart(res.data)
    } catch {
      setCart({ items: [], subtotal: 0 })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const grandTotal = useMemo(() => {
    const sub = Number(cart?.items?.reduce((s, i) => s + i.unitPrice * i.quantity, 0) || 0)
    const tax = sub * 0.1
    return sub + tax
  }, [cart])

  async function updateQty(productId: string, quantity: number) {
    await axios.patch(`/api/cart/items/${productId}`, { quantity }, { headers: await authHeaders() })
    await load()
    window.dispatchEvent(new CustomEvent('cart:updated'))
  }

  async function removeItem(productId: string) {
    await axios.delete(`/api/cart/items/${productId}`, { headers: await authHeaders() })
    await load()
    window.dispatchEvent(new CustomEvent('cart:updated'))
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-semibold mb-6">Your Cart</h1>
      {loading ? (
        <div className="bg-white rounded shadow-sm p-6">Loading...</div>
      ) : cart && cart.items.length > 0 ? (
        <div className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-4">
            {cart.items.map(i => (
              <div key={i.productId} className="bg-white rounded shadow-sm p-4 flex gap-4 items-center">
                <div className="w-24 h-24 bg-gray-100 rounded overflow-hidden">
                  {i.imageUrl ? <img src={i.imageUrl} className="w-full h-full object-cover" /> : <div className="w-full h-full" />}
                </div>
                <div className="flex-1">
                  <Link to={`/products/${i.productId}`} className="font-medium hover:underline">{i.title}</Link>
                  <div className="text-gray-600 text-sm">₹{Number(i.unitPrice).toFixed(2)}</div>
                  <div className="flex items-center gap-2 mt-2">
                    <button className="px-2 py-1 border rounded" onClick={() => updateQty(i.productId, Math.max(1, i.quantity - 1))}>-</button>
                    <div className="px-3">{i.quantity}</div>
                    <button className="px-2 py-1 border rounded" onClick={() => updateQty(i.productId, i.quantity + 1)}>+</button>
                    <button className="ml-4 text-red-600" onClick={() => removeItem(i.productId)}>Remove</button>
                  </div>
                </div>
                <div className="font-medium">₹{Number(i.unitPrice * i.quantity).toFixed(2)}</div>
              </div>
            ))}
          </div>
          <div className="bg-white rounded shadow-sm p-4 h-max">
            <div className="flex justify-between"><span>Subtotal</span><span>₹{Number(cart.items.reduce((s, i) => s + i.unitPrice * i.quantity, 0)).toFixed(2)}</span></div>
            <div className="flex justify-between text-sm text-gray-600 mt-1"><span>Tax (10%)</span><span>₹{(Number(cart.items.reduce((s, i) => s + i.unitPrice * i.quantity, 0)) * 0.1).toFixed(2)}</span></div>
            <div className="border-t my-3" />
            <div className="flex justify-between font-semibold"><span>Total</span><span>₹{grandTotal.toFixed(2)}</span></div>
            <button className="w-full mt-4 bg-black text-white rounded px-4 py-2" onClick={() => navigate('/checkout')}>Proceed to Checkout</button>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded shadow-sm p-6 text-gray-600">Cart is empty</div>
      )}
    </div>
  )
}





