import { useEffect, useState } from 'react'
import { http } from '../../utils/http'
import { useToast } from '../../components/ToastProvider'

type Product = { 
  id?: string; 
  title: string; 
  price: number; 
  imageUrls?: string[]; 
  published?: boolean; 
  brand?: string; 
  slug?: string; 
  stock?: number;
  description?: string;
  categoryId?: string;
  color?: string;
  sizeOptions?: string;
  tags?: string[];
  discountPct?: number;
}

export default function AdminProducts() {
  const [list, setList] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [draft, setDraft] = useState<Product>({ 
    title: '', 
    price: 0, 
    imageUrls: [], 
    published: false, 
    brand: '', 
    stock: 100,
    description: '',
    categoryId: '',
    color: '',
    sizeOptions: '',
    tags: [],
    discountPct: 0
  })
  const [categories, setCategories] = useState<any[]>([])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [loadError, setLoadError] = useState('')
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const { show } = useToast()

  async function load() {
    setLoading(true)
    setLoadError('')
    try {
      console.log('Loading products from /admin/products...')
      const productsRes = await http.get('/admin/products?size=200')
      console.log('Products Response:', productsRes.data)
      
      const productsList = (productsRes.data as any)?.content ?? []
      console.log('Products List:', productsList, 'Count:', productsList.length)
      setList(productsList)
      
      // Load categories separately to avoid blocking products
      try {
        const categoriesRes = await http.get('/categories')
        console.log('Categories Response:', categoriesRes.data)
        setCategories(categoriesRes.data ?? [])
      } catch (catError) {
        console.warn('Failed to load categories:', catError)
        setCategories([])
      }
    } catch (error: any) {
      console.error('Failed to load products:', error)
      console.error('Error details:', error?.response?.data)
      const errorMsg = error?.response?.data?.message || error?.message || 'Failed to load products. Check console for details.'
      setLoadError(errorMsg)
      setList([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  async function createProduct() {
    if (!draft.title || !draft.price) {
      setError('Title and price are required')
      return
    }
    setSaving(true)
    setError('')
    try {
      const payload: any = {
        title: draft.title,
        price: draft.price,
        imageUrls: draft.imageUrls || [],
        brand: draft.brand || 'Fashion Brand',
        slug: draft.title.toLowerCase().replace(/\s+/g, '-') + '-' + Date.now(),
        stock: draft.stock || 100,
        description: draft.description || '',
        categoryId: draft.categoryId || '',
        color: draft.color || '',
        sizeOptions: draft.sizeOptions || '',
        tags: draft.tags || [],
        discountPct: draft.discountPct || 0,
      }
      await http.post('/admin/products', payload)
      setDraft({ 
        title: '', 
        price: 0, 
        imageUrls: [], 
        published: false, 
        brand: '', 
        stock: 100,
        description: '',
        categoryId: '',
        color: '',
        sizeOptions: '',
        tags: [],
        discountPct: 0
      })
      setShowAddForm(false)
      await load()
      show({ type: 'success', title: 'Product added', message: 'The product was created successfully.' })
    } catch (e: any) {
      const msg = e?.response?.data?.message || e?.message || 'Failed to add product'
      setError(msg)
      show({ type: 'error', title: 'Add failed', message: msg })
    } finally {
      setSaving(false)
    }
  }

  async function updateProduct(p: Product) {
    if (!p.id) return
    const payload: any = {
      title: p.title,
      price: p.price,
      imageUrls: p.imageUrls || [],
      brand: p.brand || 'Fashion Brand',
      slug: p.slug || p.title.toLowerCase().replace(/\s+/g, '-'),
      stock: p.stock || 100,
    }
    try {
      await http.put(`/admin/products/${p.id}`, payload)
      setEditingId(null)
      await load()
      show({ type: 'success', title: 'Product updated', message: 'Changes saved successfully.' })
    } catch (e: any) {
      const msg = e?.response?.data?.message || e?.message || 'Update failed'
      show({ type: 'error', title: 'Update failed', message: msg })
    }
  }

  async function deleteProduct(id: string) {
    if (!confirm('Are you sure you want to delete this product?')) return
    try {
      await http.delete(`/admin/products/${id}`)
      await load()
      show({ type: 'success', title: 'Deleted', message: 'Product removed successfully.' })
    } catch (e: any) {
      show({ type: 'error', title: 'Delete failed', message: 'Failed to delete product' })
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">Products</h1>
          <p className="text-gray-600 mt-1">Manage your product catalog</p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
        >
          + Add Product
        </button>
      </div>

      {/* Load Error Display */}
      {loadError && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <svg className="w-5 h-5 text-red-600 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div className="flex-1">
              <h3 className="text-sm font-semibold text-red-800">Failed to load products</h3>
              <p className="text-sm text-red-700 mt-1">{loadError}</p>
              <button onClick={load} className="mt-2 text-sm text-red-600 hover:text-red-800 font-medium underline">
                Try again
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Product Form */}
      {showAddForm && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Add New Fashion Product
          </h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Title */}
            <div className="lg:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Product Title *</label>
              <input
                placeholder="e.g., Men's Cotton T-Shirt"
                value={draft.title}
                onChange={e => setDraft({ ...draft, title: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>

            {/* Brand */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Brand *</label>
              <input
                placeholder="e.g., Nike, Adidas, Zara"
                value={draft.brand}
                onChange={e => setDraft({ ...draft, brand: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>

            {/* Price */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Price (₹) *</label>
              <input
                placeholder="999"
                type="number"
                step="0.01"
                value={draft.price}
                onChange={e => setDraft({ ...draft, price: Number(e.target.value) })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>

            {/* Discount */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Discount (%)</label>
              <input
                placeholder="10"
                type="number"
                min="0"
                max="100"
                value={draft.discountPct || 0}
                onChange={e => setDraft({ ...draft, discountPct: Number(e.target.value) })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>

            {/* Stock */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Stock Quantity *</label>
              <input
                placeholder="100"
                type="number"
                value={draft.stock}
                onChange={e => setDraft({ ...draft, stock: Number(e.target.value) })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>

            {/* Category */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
              <select
                value={draft.categoryId}
                onChange={e => setDraft({ ...draft, categoryId: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="">Select Category</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>

            {/* Color */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Color</label>
              <input
                placeholder="e.g., Black, Blue, Red"
                value={draft.color}
                onChange={e => setDraft({ ...draft, color: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>

            {/* Size Options */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Size Options</label>
              <input
                placeholder="S, M, L, XL, XXL"
                value={draft.sizeOptions}
                onChange={e => setDraft({ ...draft, sizeOptions: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
              <p className="text-xs text-gray-500 mt-1">Comma-separated sizes</p>
            </div>

            {/* Tags */}
            <div className="lg:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Tags</label>
              <input
                placeholder="summer, casual, trendy, bestseller"
                value={draft.tags?.join(', ') || ''}
                onChange={e => setDraft({ ...draft, tags: e.target.value.split(',').map(t => t.trim()).filter(Boolean) })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
              <p className="text-xs text-gray-500 mt-1">Comma-separated tags for search</p>
            </div>

            {/* Description */}
            <div className="md:col-span-2 lg:col-span-3">
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea
                placeholder="Detailed product description, material, care instructions..."
                value={draft.description}
                onChange={e => setDraft({ ...draft, description: e.target.value })}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>

            {/* Image URLs */}
            <div className="md:col-span-2 lg:col-span-3">
              <label className="block text-sm font-medium text-gray-700 mb-1">Image URLs</label>
              <input
                placeholder="https://example.com/image1.jpg, https://example.com/image2.jpg"
                value={draft.imageUrls?.join(', ') || ''}
                onChange={e => setDraft({ ...draft, imageUrls: e.target.value.split(',').map(u => u.trim()).filter(Boolean) })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
              <p className="text-xs text-gray-500 mt-1">Comma-separated image URLs (first will be primary)</p>
              {draft.imageUrls && draft.imageUrls.length > 0 && draft.imageUrls[0] && (
                <div className="mt-2 flex gap-2">
                  {draft.imageUrls.map((url, idx) => (
                    <img key={idx} src={url} alt={`Preview ${idx + 1}`} className="h-16 w-16 object-cover rounded border" onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none' }} />
                  ))}
                </div>
              )}
            </div>
          </div>
          {error && <div className="mt-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{error}</div>}
          <div className="mt-6 flex gap-3">
            <button
              onClick={createProduct}
              disabled={saving}
              className="px-6 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg font-semibold hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {saving ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Adding...
                </span>
              ) : '+ Add Product'}
            </button>
            <button
              onClick={() => { setShowAddForm(false); setError('') }}
              className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Products Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-indigo-600 border-t-transparent"></div>
          </div>
        ) : list.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-gray-400 text-6xl mb-4">📦</div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No products yet</h3>
            <p className="text-gray-500">Start by adding your first product</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Product</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Category</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Price</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Stock</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Discount</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {list.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <div className="h-16 w-16 flex-shrink-0 bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg overflow-hidden">
                          {p.imageUrls?.[0] ? (
                            <img src={p.imageUrls[0]} alt={p.title} className="h-full w-full object-cover" />
                          ) : (
                            <div className="h-full w-full flex items-center justify-center text-gray-400">
                              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                              </svg>
                            </div>
                          )}
                        </div>
                        <div className="ml-4">
                          {editingId === p.id ? (
                            <input
                              value={p.title}
                              onChange={e => {
                                const updated = list.map(item => item.id === p.id ? { ...item, title: e.target.value } : item)
                                setList(updated)
                              }}
                              className="border border-indigo-300 rounded px-2 py-1 text-sm font-medium focus:ring-2 focus:ring-indigo-500"
                            />
                          ) : (
                            <div>
                              <div className="text-sm font-semibold text-gray-900">{p.title}</div>
                              <div className="text-xs text-gray-500 mt-1">{p.brand || 'No Brand'}</div>
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900">
                        {categories.find(c => c.id === p.categoryId)?.name || 'Uncategorized'}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {editingId === p.id ? (
                        <input
                          type="number"
                          value={p.price}
                          onChange={e => {
                            const updated = list.map(item => item.id === p.id ? { ...item, price: Number(e.target.value) } : item)
                            setList(updated)
                          }}
                          className="border border-indigo-300 rounded px-2 py-1 text-sm w-24 focus:ring-2 focus:ring-indigo-500"
                        />
                      ) : (
                        <div className="text-sm font-bold text-gray-900">₹{Number(p.price).toFixed(2)}</div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {editingId === p.id ? (
                        <input
                          type="number"
                          value={p.stock || 0}
                          onChange={e => {
                            const updated = list.map(item => item.id === p.id ? { ...item, stock: Number(e.target.value) } : item)
                            setList(updated)
                          }}
                          className="border border-indigo-300 rounded px-2 py-1 text-sm w-20 focus:ring-2 focus:ring-indigo-500"
                        />
                      ) : (
                        <div className="text-sm text-gray-900">{p.stock || 'N/A'}</div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-600">
                        {p.discountPct ? (
                          <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-semibold">
                            {p.discountPct}% OFF
                          </span>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {editingId === p.id ? (
                          <>
                            <button
                              onClick={() => updateProduct(p)}
                              className="px-3 py-1 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 transition-colors"
                            >
                              Save
                            </button>
                            <button
                              onClick={() => { setEditingId(null); load() }}
                              className="px-3 py-1 bg-gray-300 text-gray-700 text-sm rounded-lg hover:bg-gray-400 transition-colors"
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => setEditingId(p.id || null)}
                              className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                              title="Edit"
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                              </svg>
                            </button>
                            <button
                              onClick={() => p.id && deleteProduct(p.id)}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="Delete"
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Stats Footer */}
      <div className="flex items-center justify-between text-sm text-gray-600 px-2">
        <div>Total Products: <span className="font-semibold text-gray-900">{list.length}</span></div>
        <div>Last updated: {new Date().toLocaleTimeString()}</div>
      </div>
    </div>
  )
}


