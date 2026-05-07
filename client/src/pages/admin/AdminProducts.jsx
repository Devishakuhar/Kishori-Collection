import { useState } from 'react'
import { useQueryClient } from 'react-query'
import { useAdminProducts } from '../../hooks/useShop'
import { createProduct, updateProduct, deleteProduct } from '../../utils/api'
import { formatPrice } from '../../utils/helpers'
import Pagination from '../../components/common/Pagination'
import toast from 'react-hot-toast'
import { FiPlus, FiEdit2, FiTrash2, FiX, FiSearch } from 'react-icons/fi'

const EMPTY = {
  name:'', description:'', price:'', discountPrice:'',
  category:'women', subCategory:'', fabric:'', occasion:'',
  stock:'', sizes:[], colors:[], tags:'', isFeatured:false,
  images:[]
}
const CATS  = ['women','men','kids','accessories']
const SIZES = ['XS','S','M','L','XL','XXL','Free Size']

const ProductModal = ({ product, onClose, onSaved }) => {
  const [form, setForm]     = useState(product || EMPTY)
  const [loading, setLoading] = useState(false)
  const [imgUrl, setImgUrl]   = useState('')

  const set  = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const toggleSize = (s) => set('sizes', form.sizes.includes(s) ? form.sizes.filter(x=>x!==s) : [...form.sizes, s])
  const addImage   = () => { if (imgUrl.trim()) { set('images', [...form.images, imgUrl.trim()]); setImgUrl('') } }
  const removeImage= (i) => set('images', form.images.filter((_,idx)=>idx!==i))

  const handleSave = async () => {
    if (!form.name || !form.price || !form.stock)
      return toast.error('Name, price and stock are required')
    setLoading(true)
    try {
      const payload = { ...form, price: Number(form.price), stock: Number(form.stock),
        discountPrice: Number(form.discountPrice) || 0,
        tags: typeof form.tags === 'string' ? form.tags.split(',').map(t=>t.trim()).filter(Boolean) : form.tags }
      if (product?._id) await updateProduct(product._id, payload)
      else              await createProduct(payload)
      toast.success(product?._id ? 'Product updated!' : 'Product created!')
      onSaved()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed')
    } finally { setLoading(false) }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 overflow-y-auto py-8 px-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl p-6 my-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold">{product?._id ? 'Edit Product' : 'Add New Product'}</h2>
          <button onClick={onClose}><FiX size={20} className="text-gray-400 hover:text-dark" /></button>
        </div>

        <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
          {/* Name */}
          <div>
            <label className="text-xs font-medium text-gray-500 mb-1 block">Product Name *</label>
            <input value={form.name} onChange={e=>set('name',e.target.value)} className="input-field" placeholder="e.g. Floral Cotton Kurti" />
          </div>

          {/* Description */}
          <div>
            <label className="text-xs font-medium text-gray-500 mb-1 block">Description *</label>
            <textarea value={form.description} onChange={e=>set('description',e.target.value)}
              className="input-field resize-none" rows={3} placeholder="Product description..." />
          </div>

          {/* Price row */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-medium text-gray-500 mb-1 block">Price (₹) *</label>
              <input type="number" value={form.price} onChange={e=>set('price',e.target.value)} className="input-field" placeholder="999" />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500 mb-1 block">Discount Price (₹)</label>
              <input type="number" value={form.discountPrice} onChange={e=>set('discountPrice',e.target.value)} className="input-field" placeholder="799" />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500 mb-1 block">Stock *</label>
              <input type="number" value={form.stock} onChange={e=>set('stock',e.target.value)} className="input-field" placeholder="50" />
            </div>
          </div>

          {/* Category row */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-gray-500 mb-1 block">Category *</label>
              <select value={form.category} onChange={e=>set('category',e.target.value)} className="input-field">
                {CATS.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase()+c.slice(1)}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500 mb-1 block">Sub-Category</label>
              <input value={form.subCategory} onChange={e=>set('subCategory',e.target.value)} className="input-field" placeholder="kurti, saree, kurta..." />
            </div>
          </div>

          {/* Fabric / Occasion */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-gray-500 mb-1 block">Fabric</label>
              <input value={form.fabric} onChange={e=>set('fabric',e.target.value)} className="input-field" placeholder="Cotton, Silk..." />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500 mb-1 block">Occasion</label>
              <input value={form.occasion} onChange={e=>set('occasion',e.target.value)} className="input-field" placeholder="Casual, Festive..." />
            </div>
          </div>

          {/* Sizes */}
          <div>
            <label className="text-xs font-medium text-gray-500 mb-2 block">Sizes</label>
            <div className="flex flex-wrap gap-2">
              {SIZES.map(s => (
                <button type="button" key={s} onClick={()=>toggleSize(s)}
                  className={`text-xs px-3 py-1.5 rounded border transition ${
                    form.sizes.includes(s) ? 'bg-dark text-white border-dark' : 'border-gray-200 text-gray-600 hover:border-gray-400'
                  }`}>
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Tags */}
          <div>
            <label className="text-xs font-medium text-gray-500 mb-1 block">Tags (comma separated)</label>
            <input value={typeof form.tags==='string' ? form.tags : form.tags?.join(', ')}
              onChange={e=>set('tags',e.target.value)} className="input-field" placeholder="summer, trending, festive" />
          </div>

          {/* Images */}
          <div>
            <label className="text-xs font-medium text-gray-500 mb-1 block">Product Images (URLs)</label>
            <div className="flex gap-2 mb-2">
              <input value={imgUrl} onChange={e=>setImgUrl(e.target.value)}
                className="input-field text-sm" placeholder="https://example.com/image.jpg" />
              <button type="button" onClick={addImage} className="btn-outline px-4 py-2 text-sm whitespace-nowrap">Add</button>
            </div>
            {form.images?.length > 0 && (
              <div className="flex gap-2 flex-wrap">
                {form.images.map((img,i) => (
                  <div key={i} className="relative group">
                    <img src={img} alt="" className="w-16 h-20 object-cover rounded-lg bg-gray-100" />
                    <button onClick={()=>removeImage(i)}
                      className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white rounded-full text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Featured */}
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.isFeatured} onChange={e=>set('isFeatured',e.target.checked)}
              className="accent-primary-600 w-4 h-4" />
            <span className="text-sm text-gray-700">Mark as Featured Product</span>
          </label>
        </div>

        <div className="flex gap-3 mt-6 pt-4 border-t border-gray-100">
          <button onClick={handleSave} disabled={loading} className="btn-primary flex-1 py-3">
            {loading ? 'Saving...' : product?._id ? 'Update Product' : 'Create Product'}
          </button>
          <button onClick={onClose} className="btn-outline px-6 py-3">Cancel</button>
        </div>
      </div>
    </div>
  )
}

const AdminProducts = () => {
  const qc = useQueryClient()
  const [page, setPage]         = useState(1)
  const [search, setSearch]     = useState('')
  const [modalProduct, setModal]= useState(null) // null=closed, {}=add new, {...}=edit
  const { data, isLoading }     = useAdminProducts({ page, limit: 15 })

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"?`)) return
    try {
      await deleteProduct(id)
      toast.success('Product deleted')
      qc.invalidateQueries(['adminProducts'])
    } catch { toast.error('Delete failed') }
  }

  const displayed = search
    ? data?.products?.filter(p => p.name.toLowerCase().includes(search.toLowerCase()))
    : data?.products

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-display font-semibold text-dark">Products</h1>
        <button onClick={() => setModal({})} className="btn-primary flex items-center gap-2 py-2 px-4">
          <FiPlus size={16} /> Add Product
        </button>
      </div>

      {/* Search */}
      <div className="relative mb-5 max-w-sm">
        <FiSearch size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
        <input value={search} onChange={e=>setSearch(e.target.value)}
          className="input-field pl-10 text-sm" placeholder="Search products..." />
      </div>

      {/* Table */}
      <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {['Product','Category','Price','Stock','Status','Actions'].map(h => (
                  <th key={h} className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-5 py-3.5">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {isLoading && [...Array(5)].map((_,i) => (
                <tr key={i} className="animate-pulse">
                  <td className="px-5 py-4"><div className="h-4 bg-gray-100 rounded w-40" /></td>
                  {[1,2,3,4,5].map(j => <td key={j} className="px-5 py-4"><div className="h-4 bg-gray-100 rounded w-16" /></td>)}
                </tr>
              ))}
              {displayed?.map(product => (
                <tr key={product._id} className="hover:bg-gray-50 transition">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <img src={product.images?.[0] || 'https://via.placeholder.com/40'}
                        alt={product.name} className="w-10 h-12 rounded-lg object-cover bg-gray-100 flex-shrink-0" />
                      <div>
                        <p className="font-medium text-dark line-clamp-1 max-w-[200px]">{product.name}</p>
                        <p className="text-xs text-gray-400 capitalize">{product.subCategory}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 capitalize text-gray-600">{product.category}</td>
                  <td className="px-5 py-4">
                    <span className="font-medium">{formatPrice(product.discountPrice || product.price)}</span>
                    {product.discountPrice > 0 && (
                      <span className="text-xs text-gray-400 line-through ml-1">{formatPrice(product.price)}</span>
                    )}
                  </td>
                  <td className="px-5 py-4">
                    <span className={`font-medium ${product.stock === 0 ? 'text-red-500' : product.stock < 10 ? 'text-amber-500' : 'text-green-600'}`}>
                      {product.stock}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <span className={`badge text-xs ${product.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                      {product.isActive ? 'Active' : 'Inactive'}
                    </span>
                    {product.isFeatured && <span className="badge bg-amber-100 text-amber-700 text-xs ml-1">Featured</span>}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <button onClick={() => setModal(product)}
                        className="text-blue-500 hover:text-blue-700 transition">
                        <FiEdit2 size={15} />
                      </button>
                      <button onClick={() => handleDelete(product._id, product.name)}
                        className="text-red-400 hover:text-red-600 transition">
                        <FiTrash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!isLoading && !displayed?.length && (
          <div className="text-center py-12 text-gray-400">No products found</div>
        )}
      </div>

      <Pagination page={page} pages={data?.pages || 1} onPageChange={setPage} />

      {modalProduct !== null && (
        <ProductModal
          product={modalProduct?._id ? modalProduct : null}
          onClose={() => setModal(null)}
          onSaved={() => { setModal(null); qc.invalidateQueries(['adminProducts']) }}
        />
      )}
    </div>
  )
}

export default AdminProducts
