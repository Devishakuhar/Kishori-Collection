import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { createRazorpayOrder, createOrder, verifyPayment } from '../utils/api'
import { formatPrice } from '../utils/helpers'
import toast from 'react-hot-toast'

const CheckoutPage = () => {
  const { cartItems, totalPrice, clearCart } = useCart()
  const { user }    = useAuth()
  const navigate    = useNavigate()
  const [loading,   setLoading]   = useState(false)
  const [payMethod, setPayMethod] = useState('razorpay')

  const shipping   = totalPrice >= 499 ? 0 : 60
  const tax        = Number((totalPrice * 0.05).toFixed(2))
  const grandTotal = totalPrice + shipping + tax

  const [addr, setAddr] = useState({
    fullName: user?.name || '',
    phone:    user?.phone || '',
    street:   '', city: '', state: '', pincode: '',
  })

  const set = (k, v) => setAddr(a => ({ ...a, [k]: v }))

  const handlePlaceOrder = async () => {
    const { fullName, phone, street, city, state, pincode } = addr
    if (!fullName || !phone || !street || !city || !state || !pincode)
      return toast.error('Please fill in all address fields')

    const orderItems = cartItems.map(item => ({
      product:  item._id,
      name:     item.name,
      image:    item.images?.[0] || '',
      price:    item.discountPrice || item.price,
      size:     item.size,
      color:    item.color || '',
      quantity: item.quantity,
    }))

    setLoading(true)
    try {
      if (payMethod === 'cod') {
        const { data: order } = await createOrder({
          orderItems, shippingAddress: addr, paymentMethod: 'cod',
        })
        clearCart()
        navigate(`/orders`)
        toast.success('Order placed successfully!')
        return
      }

      // Razorpay flow
      const { data: rzpOrder } = await createRazorpayOrder(grandTotal)

      const options = {
        key:          rzpOrder.key,
        amount:       rzpOrder.amount,
        currency:     'INR',
        name:         'Kishori Collection',
        description:  'Fashion Order',
        order_id:     rzpOrder.orderId,
        prefill:      { name: addr.fullName, contact: addr.phone },
        theme:        { color: '#db2777' },
        handler: async (response) => {
          // 1. Create order in DB first
          const { data: order } = await createOrder({
            orderItems, shippingAddress: addr, paymentMethod: 'razorpay',
          })
          // 2. Verify payment
          await verifyPayment({
            razorpay_order_id:   response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature:  response.razorpay_signature,
            orderId:             order._id,
          })
          clearCart()
          navigate('/orders')
          toast.success('Payment successful! Order placed.')
        },
      }

      const rzp = new window.Razorpay(options)
      rzp.open()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container-custom section-padding">
      <h1 className="text-3xl font-display font-semibold text-dark mb-8">Checkout</h1>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Left: Address + Payment */}
        <div className="lg:col-span-2 space-y-6">
          {/* Shipping Address */}
          <div className="bg-white border border-gray-100 rounded-2xl p-6">
            <h2 className="font-display font-semibold text-lg mb-5">Shipping Address</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { key: 'fullName', label: 'Full Name',   full: true },
                { key: 'phone',    label: 'Phone Number', full: true },
                { key: 'street',   label: 'Street / Area', full: true },
                { key: 'city',     label: 'City' },
                { key: 'state',    label: 'State' },
                { key: 'pincode',  label: 'Pincode' },
              ].map(({ key, label, full }) => (
                <div key={key} className={full ? 'sm:col-span-2' : ''}>
                  <label className="text-xs font-medium text-gray-500 mb-1 block">{label}</label>
                  <input
                    value={addr[key]}
                    onChange={e => set(key, e.target.value)}
                    className="input-field"
                    placeholder={label}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Payment Method */}
          <div className="bg-white border border-gray-100 rounded-2xl p-6">
            <h2 className="font-display font-semibold text-lg mb-5">Payment Method</h2>
            <div className="space-y-3">
              {[
                { value: 'razorpay', label: '💳 Pay Online (Razorpay)', desc: 'UPI, Cards, Net Banking' },
                { value: 'cod',      label: '💵 Cash on Delivery',      desc: 'Pay when you receive' },
              ].map(opt => (
                <label key={opt.value}
                  className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition ${
                    payMethod === opt.value ? 'border-primary-600 bg-primary-50' : 'border-gray-200 hover:border-gray-300'
                  }`}>
                  <input type="radio" name="payment" value={opt.value}
                    checked={payMethod === opt.value}
                    onChange={() => setPayMethod(opt.value)}
                    className="accent-primary-600" />
                  <div>
                    <p className="text-sm font-medium">{opt.label}</p>
                    <p className="text-xs text-gray-400">{opt.desc}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Summary */}
        <div>
          <div className="bg-white border border-gray-100 rounded-2xl p-6 sticky top-24">
            <h2 className="font-display font-semibold text-lg mb-5">Order Summary</h2>

            {/* Items */}
            <div className="space-y-3 mb-4">
              {cartItems.map(item => (
                <div key={`${item._id}-${item.size}`} className="flex justify-between text-sm">
                  <span className="text-gray-600 truncate max-w-[60%]">
                    {item.name} × {item.quantity}
                  </span>
                  <span className="font-medium flex-shrink-0">
                    {formatPrice((item.discountPrice || item.price) * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-gray-100 pt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Subtotal</span>
                <span>{formatPrice(totalPrice)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Shipping</span>
                <span className={shipping === 0 ? 'text-green-600' : ''}>{shipping === 0 ? 'FREE' : formatPrice(shipping)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">GST (5%)</span>
                <span>{formatPrice(tax)}</span>
              </div>
              <div className="flex justify-between font-bold text-base border-t border-gray-100 pt-3 mt-3">
                <span>Total</span>
                <span>{formatPrice(grandTotal)}</span>
              </div>
            </div>

            <button onClick={handlePlaceOrder} disabled={loading}
              className="btn-primary w-full py-3.5 mt-6 text-base">
              {loading ? 'Processing...' : payMethod === 'cod' ? 'Place Order' : 'Pay Now'}
            </button>

            {payMethod === 'razorpay' && (
              <p className="text-xs text-center text-gray-400 mt-2">Secured by Razorpay</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default CheckoutPage
