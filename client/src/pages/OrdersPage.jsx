import { Link } from 'react-router-dom'
import { useMyOrders } from '../hooks/useShop'
import { formatPrice, formatDate, statusColor } from '../utils/helpers'
import { FiPackage, FiChevronRight } from 'react-icons/fi'

const OrdersPage = () => {
  const { data: orders, isLoading } = useMyOrders()

  if (isLoading) return (
    <div className="container-custom section-padding">
      <div className="space-y-4 animate-pulse">
        {[1,2,3].map(i => <div key={i} className="h-28 bg-gray-100 rounded-2xl" />)}
      </div>
    </div>
  )

  return (
    <div className="container-custom section-padding max-w-3xl">
      <h1 className="text-3xl font-display font-semibold text-dark mb-8">My Orders</h1>

      {!orders?.length ? (
        <div className="text-center py-20">
          <FiPackage size={48} className="text-gray-300 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-dark mb-2">No orders yet</h2>
          <p className="text-gray-500 mb-6">Start shopping to see your orders here</p>
          <Link to="/shop" className="btn-primary px-8 py-3 inline-block">Shop Now</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map(order => (
            <div key={order._id} className="bg-white border border-gray-100 rounded-2xl p-5 hover:shadow-sm transition">
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="text-xs text-gray-400 mb-1">Order ID</p>
                  <p className="text-sm font-mono font-medium text-dark">#{order._id.slice(-10).toUpperCase()}</p>
                </div>
                <span className={`badge text-xs font-medium px-3 py-1 rounded-full capitalize ${statusColor(order.orderStatus)}`}>
                  {order.orderStatus}
                </span>
              </div>

              {/* Items preview */}
              <div className="flex items-center gap-2 mb-4">
                {order.orderItems?.slice(0, 3).map((item, i) => (
                  <img key={i} src={item.image || 'https://via.placeholder.com/48'}
                    alt={item.name}
                    className="w-12 h-14 object-cover rounded-lg bg-gray-50 flex-shrink-0" />
                ))}
                {order.orderItems?.length > 3 && (
                  <div className="w-12 h-14 rounded-lg bg-gray-100 flex items-center justify-center text-xs text-gray-500 font-medium">
                    +{order.orderItems.length - 3}
                  </div>
                )}
                <div className="ml-2">
                  <p className="text-sm font-medium text-dark line-clamp-1">
                    {order.orderItems?.[0]?.name}
                    {order.orderItems?.length > 1 && ` + ${order.orderItems.length - 1} more`}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">{formatDate(order.createdAt)}</p>
                </div>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                <div className="flex gap-4 text-sm">
                  <span className="text-gray-500">Total: <span className="font-semibold text-dark">{formatPrice(order.totalPrice)}</span></span>
                  <span className="text-gray-500">
                    Payment: <span className={`font-medium ${order.isPaid ? 'text-green-600' : 'text-amber-600'}`}>
                      {order.isPaid ? 'Paid' : order.paymentMethod === 'cod' ? 'COD' : 'Pending'}
                    </span>
                  </span>
                </div>
                <Link to={`/orders/${order._id}`}
                  className="text-sm text-primary-600 flex items-center gap-0.5 hover:gap-1.5 transition-all">
                  View Details <FiChevronRight size={14} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default OrdersPage
