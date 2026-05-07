import { useAdminStats } from '../../hooks/useShop'
import { formatPrice, formatDate, statusColor } from '../../utils/helpers'
import { Link } from 'react-router-dom'
import { FiUsers, FiPackage, FiShoppingBag, FiTrendingUp, FiAlertTriangle } from 'react-icons/fi'

const StatCard = ({ icon: Icon, label, value, color }) => (
  <div className="bg-white border border-gray-100 rounded-2xl p-6">
    <div className="flex items-center justify-between mb-4">
      <span className="text-sm text-gray-500">{label}</span>
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
        <Icon size={18} className="text-white" />
      </div>
    </div>
    <p className="text-2xl font-bold text-dark">{value}</p>
  </div>
)

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

const AdminDashboard = () => {
  const { data: stats, isLoading } = useAdminStats()

  if (isLoading) return (
    <div className="p-6 animate-pulse space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1,2,3,4].map(i => <div key={i} className="h-28 bg-gray-100 rounded-2xl" />)}
      </div>
    </div>
  )

  const cards = [
    { icon: FiUsers,       label: 'Total Customers', value: stats?.totalUsers,    color: 'bg-blue-500' },
    { icon: FiPackage,     label: 'Products',        value: stats?.totalProducts, color: 'bg-purple-500' },
    { icon: FiShoppingBag, label: 'Total Orders',    value: stats?.totalOrders,   color: 'bg-amber-500' },
    { icon: FiTrendingUp,  label: 'Revenue',         value: formatPrice(stats?.totalRevenue || 0), color: 'bg-green-500' },
  ]

  const maxRev = Math.max(...(stats?.monthlyRevenue?.map(x => x.revenue) || [1]))

  return (
    <div className="p-6 space-y-8">
      <h1 className="text-2xl font-display font-semibold text-dark">Dashboard</h1>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map(c => <StatCard key={c.label} {...c} />)}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <div className="bg-white border border-gray-100 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-semibold text-dark">Recent Orders</h2>
            <Link to="/admin/orders" className="text-sm text-primary-600 hover:underline">View all</Link>
          </div>
          <div className="space-y-1">
            {!stats?.recentOrders?.length
              ? <p className="text-sm text-gray-400 text-center py-6">No orders yet</p>
              : stats.recentOrders.map(order => (
                <div key={order._id} className="flex items-center justify-between py-2.5 border-b border-gray-50 last:border-0">
                  <div>
                    <p className="text-sm font-medium text-dark">#{order._id.slice(-8).toUpperCase()}</p>
                    <p className="text-xs text-gray-400">{order.user?.name} · {formatDate(order.createdAt)}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold">{formatPrice(order.totalPrice)}</span>
                    <span className={`badge text-xs capitalize ${statusColor(order.orderStatus)}`}>
                      {order.orderStatus}
                    </span>
                  </div>
                </div>
              ))
            }
          </div>
        </div>

        {/* Low Stock */}
        <div className="bg-white border border-gray-100 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-semibold text-dark flex items-center gap-2">
              <FiAlertTriangle size={16} className="text-amber-500" /> Low Stock Alert
            </h2>
            <Link to="/admin/products" className="text-sm text-primary-600 hover:underline">Manage</Link>
          </div>
          <div className="space-y-1">
            {!stats?.lowStockProducts?.length
              ? <p className="text-sm text-gray-400 text-center py-6">All products are well stocked!</p>
              : stats.lowStockProducts.map(p => (
                <div key={p._id} className="flex items-center gap-3 py-2.5 border-b border-gray-50 last:border-0">
                  <img src={p.images?.[0] || 'https://via.placeholder.com/40'} alt={p.name}
                    className="w-10 h-12 rounded-lg object-cover bg-gray-50 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-dark truncate">{p.name}</p>
                  </div>
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-lg ${
                    p.stock === 0 ? 'bg-red-100 text-red-600' : 'bg-amber-100 text-amber-700'
                  }`}>
                    {p.stock === 0 ? 'Out of Stock' : `${p.stock} left`}
                  </span>
                </div>
              ))
            }
          </div>
        </div>
      </div>

      {/* Monthly Revenue Bar Chart */}
      {stats?.monthlyRevenue?.length > 0 && (
        <div className="bg-white border border-gray-100 rounded-2xl p-6">
          <h2 className="font-semibold text-dark mb-6">Monthly Revenue (Last 6 Months)</h2>
          <div className="flex items-end gap-3 h-40">
            {stats.monthlyRevenue.map((m, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-2">
                <span className="text-xs text-gray-400 text-center">{formatPrice(m.revenue)}</span>
                <div className="w-full rounded-t-lg bg-primary-500 opacity-80 hover:opacity-100 transition-all duration-300"
                  style={{ height: `${(m.revenue / maxRev) * 120}px`, minHeight: '4px' }} />
                <span className="text-xs text-gray-500">{MONTHS[m._id.month - 1]}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminDashboard
