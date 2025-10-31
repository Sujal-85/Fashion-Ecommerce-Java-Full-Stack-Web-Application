import { useState, useEffect } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'
import { useToast } from '../components/ToastProvider'

// Declare Razorpay on window
declare global {
  interface Window {
    Razorpay: any;
  }
}

export default function Checkout() {
  const navigate = useNavigate()
  const { show } = useToast()
  const [address, setAddress] = useState({ fullName: '', line1: '', line2: '', city: '', state: '', postalCode: '', country: 'India', phone: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState<'COD' | 'RAZORPAY'>('RAZORPAY')
  const [cartTotal, setCartTotal] = useState(0)
  const [cartItems, setCartItems] = useState<any[]>([])

  // Load Razorpay script
  useEffect(() => {
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.async = true
    script.onload = () => {
      console.log('Razorpay SDK loaded successfully')
    }
    script.onerror = () => {
      console.error('Failed to load Razorpay SDK')
      setError('Failed to load payment gateway. Please refresh the page.')
    }
    document.body.appendChild(script)
    return () => {
      if (document.body.contains(script)) {
        document.body.removeChild(script)
      }
    }
  }, [])

  // Fetch cart total and items
  useEffect(() => {
    async function fetchCart() {
      try {
        const token = localStorage.getItem('token')
        console.log('Fetching cart with token:', token ? 'present' : 'missing')
        
        const res = await axios.get('/api/cart', { 
          headers: { Authorization: token ? `Bearer ${token}` : '' }
        })
        
        console.log('Cart response:', res.data)
        const items = res.data?.items || []
        console.log('Cart items:', items)
        
        const subtotal = items.reduce((sum: number, item: any) => {
          const itemTotal = (item.unitPrice || item.price || 0) * (item.quantity || 0)
          console.log(`Item: ${item.title}, unitPrice: ${item.unitPrice}, quantity: ${item.quantity}, total: ${itemTotal}`)
          return sum + itemTotal
        }, 0)
        
        console.log('Cart subtotal:', subtotal)
        setCartItems(items)
        setCartTotal(subtotal)
        
        if (items.length === 0) {
          show({ type: 'info', title: 'Empty Cart', message: 'Your cart is empty. Add products before checkout.' })
        }
      } catch (err: any) {
        console.error('Failed to fetch cart:', err)
        console.error('Error response:', err?.response)
        setCartItems([])
        setCartTotal(0)
        if (err?.response?.status === 401) {
          show({ type: 'error', title: 'Not Signed In', message: 'Please sign in to view your cart' })
        }
      }
    }
    fetchCart()
  }, [])

  async function handleRazorpayPayment(orderId: string, amount: number) {
    console.log('Razorpay check - window.Razorpay:', window.Razorpay)
    
    if (!window.Razorpay) {
      setError('Razorpay SDK failed to load. Please check your internet connection.')
      setLoading(false)
      show({ type: 'error', title: 'Error', message: 'Razorpay SDK not loaded' })
      return
    }

    const options = {
      key: 'rzp_test_RQy2o2G1jHYSMe',
      amount: Math.round(amount * 100), // Amount in paise
      currency: 'INR',
      name: 'FashionShop',
      description: `Order Payment`,
      image: 'https://via.placeholder.com/100x100?text=FS',
      handler: async function (response: any) {
        console.log('Payment successful:', response)
        try {
          // In real implementation, verify payment with backend
          show({ type: 'success', title: 'Payment Successful', message: 'Your order has been placed!' })
          window.dispatchEvent(new CustomEvent('cart:updated'))
          navigate(`/order-confirmation/${orderId}`)
        } catch (err: any) {
          show({ type: 'error', title: 'Error', message: 'Payment processing failed' })
        }
        setLoading(false)
      },
      prefill: {
        name: address.fullName,
        contact: address.phone,
        email: 'customer@example.com'
      },
      notes: {
        order_id: orderId
      },
      theme: {
        color: '#3B82F6'
      },
      modal: {
        ondismiss: function() {
          setLoading(false)
          show({ type: 'info', title: 'Payment Cancelled', message: 'You cancelled the payment' })
        },
        escape: true,
        backdropclose: false
      }
    }

    console.log('Creating Razorpay instance with options:', options)
    
    try {
      const razorpay = new window.Razorpay(options)
      console.log('Razorpay instance created:', razorpay)
      razorpay.on('payment.failed', function (response: any){
        console.error('Payment failed:', response)
        show({ type: 'error', title: 'Payment Failed', message: response.error.description })
        setLoading(false)
      })
      razorpay.open()
      console.log('Razorpay modal opened')
    } catch (error) {
      console.error('Error creating Razorpay:', error)
      setError('Failed to initialize payment gateway')
      setLoading(false)
      show({ type: 'error', title: 'Error', message: 'Failed to open payment modal' })
    }
  }

  async function onPlaceOrder(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    
    // Check if cart has items
    if (cartItems.length === 0 || cartTotal === 0) {
      setError('Your cart is empty. Please add items to cart before checkout.')
      setLoading(false)
      show({ type: 'error', title: 'Cart Empty', message: 'Please add items to your cart first' })
      return
    }
    
    try {
      const token = localStorage.getItem('token')
      
      if (paymentMethod === 'RAZORPAY') {
        // Create order with Razorpay payment method
        const res = await axios.post('/api/orders/checkout', { 
          address,
          paymentMethod: 'RAZORPAY'
        }, { headers: { Authorization: token ? `Bearer ${token}` : '' }})
        
        const orderId = res.data.id
        const amount = res.data.grandTotal || cartTotal
        
        // Initialize Razorpay payment
        await handleRazorpayPayment(orderId, amount)
      } else {
        // Cash on Delivery
        const res = await axios.post('/api/orders/checkout', { 
          address,
          paymentMethod: 'COD'
        }, { headers: { Authorization: token ? `Bearer ${token}` : '' }})
        
        show({ type: 'success', title: 'Order Placed', message: 'Your order has been placed successfully!' })
        window.dispatchEvent(new CustomEvent('cart:updated'))
        navigate(`/order-confirmation/${res.data.id}`)
        setLoading(false)
      }
    } catch (err: any) {
      console.error('Checkout error:', err)
      console.error('Error response:', err?.response)
      const errorMsg = err?.response?.data?.message || err?.message || 'Checkout failed. Please sign in and try again.'
      setError(errorMsg)
      setLoading(false)
      show({ type: 'error', title: 'Checkout Failed', message: errorMsg })
    }
  }

  function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    setAddress(a => ({ ...a, [e.target.name]: e.target.value }))
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold mb-8 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Checkout</h1>
      
      <div className="grid md:grid-cols-3 gap-8">
        {/* Shipping Address Form */}
        <div className="md:col-span-2">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold mb-4">Shipping Address</h2>
            <form onSubmit={onPlaceOrder} className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <input 
                  name="fullName" 
                  value={address.fullName} 
                  onChange={onChange} 
                  placeholder="Full Name *" 
                  className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" 
                  required 
                />
                <input 
                  name="phone" 
                  value={address.phone} 
                  onChange={onChange} 
                  placeholder="Phone Number *" 
                  className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" 
                  required
                />
              </div>
              <input 
                name="line1" 
                value={address.line1} 
                onChange={onChange} 
                placeholder="Address Line 1 *" 
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" 
                required 
              />
              <input 
                name="line2" 
                value={address.line2} 
                onChange={onChange} 
                placeholder="Address Line 2" 
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" 
              />
              <div className="grid md:grid-cols-3 gap-4">
                <input 
                  name="city" 
                  value={address.city} 
                  onChange={onChange} 
                  placeholder="City *" 
                  className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" 
                  required 
                />
                <input 
                  name="state" 
                  value={address.state} 
                  onChange={onChange} 
                  placeholder="State *" 
                  className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" 
                  required 
                />
                <input 
                  name="postalCode" 
                  value={address.postalCode} 
                  onChange={onChange} 
                  placeholder="Postal Code *" 
                  className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" 
                  required 
                />
              </div>
              <input 
                name="country" 
                value={address.country} 
                onChange={onChange} 
                placeholder="Country" 
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" 
              />
              
              {/* Payment Method Selection */}
              <div className="mt-6">
                <h3 className="text-lg font-semibold mb-3">Payment Method</h3>
                <div className="space-y-3">
                  <label className="flex items-center p-4 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-blue-500 transition-all">
                    <input 
                      type="radio" 
                      name="paymentMethod" 
                      value="RAZORPAY" 
                      checked={paymentMethod === 'RAZORPAY'} 
                      onChange={() => setPaymentMethod('RAZORPAY')} 
                      className="w-4 h-4 text-blue-600" 
                    />
                    <div className="ml-3 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">Online Payment (Razorpay)</span>
                        <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">Recommended</span>
                      </div>
                      <p className="text-sm text-gray-500 mt-1">Pay securely via UPI, Cards, Netbanking, Wallets</p>
                    </div>
                    <img src="https://upload.wikimedia.org/wikipedia/commons/8/89/Razorpay_logo.svg" alt="Razorpay" className="h-6" />
                  </label>
                  
                  <label className="flex items-center p-4 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-blue-500 transition-all">
                    <input 
                      type="radio" 
                      name="paymentMethod" 
                      value="COD" 
                      checked={paymentMethod === 'COD'} 
                      onChange={() => setPaymentMethod('COD')} 
                      className="w-4 h-4 text-blue-600" 
                    />
                    <div className="ml-3 flex-1">
                      <span className="font-medium">Cash on Delivery</span>
                      <p className="text-sm text-gray-500 mt-1">Pay when you receive the order</p>
                    </div>
                    <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  </label>
                </div>
              </div>

              {error && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-red-700 text-sm">{error}</p>
                </div>
              )}
              
              <button 
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold text-lg hover:shadow-lg transform hover:scale-[1.02] transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Processing...
                  </span>
                ) : (
                  paymentMethod === 'RAZORPAY' ? 'Proceed to Payment' : 'Place Order'
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Order Summary */}
        <div className="md:col-span-1">
          <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl shadow-sm border border-blue-100 p-6 sticky top-24">
            <h2 className="text-xl font-semibold mb-4">Order Summary</h2>
            
            {/* Cart Items */}
            {cartItems.length > 0 && (
              <div className="mb-4 max-h-48 overflow-y-auto">
                {cartItems.map((item, idx) => (
                  <div key={idx} className="flex gap-3 mb-3 pb-3 border-b border-gray-200 last:border-0">
                    {item.imageUrl && (
                      <img 
                        src={item.imageUrl} 
                        alt={item.title} 
                        className="w-16 h-16 object-cover rounded"
                        onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none' }}
                      />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{item.title}</p>
                      <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                      <p className="text-sm font-semibold text-gray-900">₹{((item.unitPrice || item.price || 0) * item.quantity).toFixed(2)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Subtotal</span>
                <span className="font-medium">₹{cartTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Shipping</span>
                <span className="font-medium text-green-600">FREE</span>
              </div>
              <div className="border-t border-gray-300 pt-3 mt-3">
                <div className="flex justify-between">
                  <span className="text-lg font-semibold">Total</span>
                  <span className="text-lg font-bold text-blue-600">₹{cartTotal.toFixed(2)}</span>
                </div>
              </div>
            </div>
            
            <div className="mt-6 p-4 bg-white rounded-lg">
              <div className="flex items-start gap-2">
                <svg className="w-5 h-5 text-green-600 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div className="text-sm">
                  <p className="font-medium text-gray-900">Secure Payment</p>
                  <p className="text-gray-600 mt-1">Your payment information is protected</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}





