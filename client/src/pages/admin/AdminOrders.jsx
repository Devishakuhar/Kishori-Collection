import { useState } from 'react'
import { useQueryClient } from 'react-query'
import { useAdminOrders } from '../../hooks/useShop'
import { updateOrderStatus } from '../../utils/api'
import { formatPrice, formatDate, statusColor } from '../../utils/helpers'
import Pagination from '../../components/common/Pagination'
import toast from 'react-hot-toast'
import { FiChevronDown, FiX } from 'react-icons/fi'

const STATUSES = ['pending','confirmed','processing','shipped','delivered','cancelled']

const OrderDetailModal = ({ order, onClose, onUpdated }) => {
  const [status, setStatus]   = useState(order.orderStatus)
  const [tracking, setTracking] = useState(order.trackingNumber || '')
  const [note, setNote]       = useState('')
  const [loading, setLoading] = useState(false)

  const handleUpdate = async () => {
    setLoading(true)
    try {
      await updateOrderStatus(order._id, { status, note, trackingNumber: tracking })
      toast.success('Order status updated!')
      onUpdated()
    } catch { toast.error('Update failed') }
    finally { setLoading(false) }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold">Order #{order._id.slice(-10).toUpperCase()}</h2>
          <button onClick={onClose}><FiX size={20} className="text-gray-400" /></button>
        </div>

        {/* Customer */}
        <div className="bg-gray-50 rounded-xl p-4 mb-4">
          <p className="text-xs text-gray-500 mb-1">Customer</p>
          <p className="font-medium">{order.user?.name}</p>
          <p className="text-sm text-gray-500">{order.user?.email}</p>
        </div>

        {/* Shipping */}
        <div className="bg-gray-50 rounded-xl p-4 mb-4">
          <p className="text-xs text-gray-500 mb-1">Ship To</p>
          <p className="text-sm text-dark">{order.shippingAddress?.fullName}</p>
          <p className="text-sm text-gray-600">{order.shippingAddress?.street}, {order.shippingAddress?.city}</p>
          <p className="text-sm text-gray-600">{order.shippingAddress?.state} - {order.shippingAddress?.pincode}</p>
          <p className="text-sm text-gray-600">📞 {order.shippingAddress?.phone}</p>
        </div>

        {/* Items */}
        <div className="mb-4">
          <p className="text-xs text-gray-500 mb-2">Items</p>
          <div className="space-y-2">
            {order.orderItems?.map((item, i) => (
              <div key={i} className="flex items-center gap-3 p-2 bg-gray-50 rounded-lg">
                <img src={item.image || 'https://via.placeholder.com/40'} alt={item.name}
                  className="w-10 h-12 rounded-lg object-cover bg-gray-100" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{item.name}</p>
                  <p className="text-xs text-gray-400">Size: {item.size} · Qty: {item.quantity}</p>
                </div>
                <p className="text-sm font-semibold">{formatPrice(item.price * item.quantity)}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Totals */}
        <div className="bg-gray-50 rounded-xl p-4 mb-5 space-y-1.5 text-sm">
          <div className="flex justify-between text-gray-500"><span>Subtotal</span><span>{formatPrice(order.itemsPrice)}</span></div>
          <div className="flex justify-between text-gray-500"><span>Shipping</span><span>{formatPrice(order.shippingPrice)}</span></div>
          <div className="flex justify-between text-gray-500"><span>Tax</span><span>{formatPrice(order.taxPrice)}</span></div>
          <div className="flex justify-between font-bold border-t border-gray-200 pt-2 mt-2">
            <span>Total</span><span>{formatPrice(order.totalPrice)}</span>
          </div>
        </div>

        {/* Update Status */}
        <div className="space-y-3">
          <div>
            <label className="text-xs font-medium text-gray-500 mb-1 block">Update Status</label>
            <select value={status} onChange={e=>setStatus(e.target.value)} className="input-field">
              {STATUSES.map(s => <option key={s} value={s} className="capitalize">{s.charAt(0).toUpperCase()+s.slice(1)}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-gray-500 mb-1 block">Tracking Number</label>
            <input value={tracking} onChange={e=>setTracking(e.target.value)} className="input-field" placeholder="e.g. DTDC123456" />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-500 mb-1 block">Note (optional)</label>
            <input value={note} onChange={e=>setNote(e.target.value)} className="input-field" placeholder="Status note..." />
          </div>
          <button onClick={handleUpdate} disabled={loading} className="btn-primary w-full py-3">
            {loading ? 'Updating...' : 'Update Order'}
          </button>
        </div>
      </div>
    </div>
  )
}

const AdminOrders = () => {
  const qc = useQueryClient()
  const [page, setPage]     = useState(1)
  const [filter, setFilter] = useState('')
  const [selected, setSelected] = useState(null)
  const { data, isLoading } = useAdminOrders({ page, limit: 15, status: filter || undefined })

  return (
    <div className="p-6">
      <h1 className="text-2xl font-display font-semibold text-dark mb-6">Orders</h1>

      {/* Status Filter */}
      <div className="flex gap-2 flex-wrap mb-5">
        {['', ...STATUSES].map(s => (
          <button key={s} onClick={() => { setFilter(s); setPage(1) }}
            className={`text-xs px-3 py-1.5 rounded-full border transition capitalize ${
              filter === s ? 'bg-dark text-white border-dark' : 'border-gray-200 text-gray-600 hover:border-gray-400'
            }`}>
            {s || 'All'}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {['Order ID','Customer','Date','Items','Total','Payment','Status','Action'].map(h => (
                  <th key={h} className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3.5">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {isLoading && [...Array(5)].map((_,i) => (
                <tr key={i} className="animate-pulse">
                  {[1,2,3,4,5,6,7,8].map(j => (
                    <td key={j} className="px-4 py-4"><div className="h-4 bg-gray-100 rounded w-20" /></td>
                  ))}
                </tr>
              ))}
              {data?.orders?.map(order => (
                <tr key={order._id} className="hover:bg-gray-50 transition cursor-pointer" onClick={() => setSelected(order)}>
                  <td className="px-4 py-3.5 font-mono text-xs font-medium">#{order._id.slice(-8).toUpperCase()}</td>
                  <td className="px-4 py-3.5">
                    <p className="font-medium text-dark">{order.user?.name}</p>
                    <p className="text-xs text-gray-400">{order.user?.email}</p>
                  </td>
                  <td className="px-4 py-3.5 text-gray-500 text-xs">{formatDate(order.createdAt)}</td>
                  <td className="px-4 py-3.5 text-gray-600">{order.orderItems?.length} item{order.orderItems?.length !== 1 ? 's' : ''}</td>
                  <td className="px-4 py-3.5 font-semibold">{formatPrice(order.totalPrice)}</td>
                  <td className="px-4 py-3.5">
                    <span className={`text-xs font-medium ${order.isPaid ? 'text-green-600' : 'text-amber-600'}`}>
                      {order.isPaid ? '✓ Paid' : order.paymentMethod === 'cod' ? 'COD' : 'Unpaid'}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className={`badge text-xs capitalize ${statusColor(order.orderStatus)}`}>
                      {order.orderStatus}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <button className="text-primary-600 text-xs font-medium hover:underline">Manage</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!isLoading && !data?.orders?.length && (
          <div className="text-center py-12 text-gray-400">No orders found</div>
        )}
      </div>

      <Pagination page={page} pages={data?.pages || 1} onPageChange={setPage} />

      {selected && (
        <OrderDetailModal
          order={selected}
          onClose={() => setSelected(null)}
          onUpdated={() => { setSelected(null); qc.invalidateQueries(['adminOrders']) }}
        />
      )}
    </div>
  )
}

export default AdminOrders
