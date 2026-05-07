import { Routes, Route } from 'react-router-dom'
import { AuthProvider }  from './context/AuthContext'
import { CartProvider }  from './context/CartContext'

// Layouts
import Navbar       from './components/layout/Navbar'
import Footer       from './components/layout/Footer'
import AdminLayout  from './components/admin/AdminLayout'

// Public pages
import HomePage     from './pages/HomePage'
import ShopPage     from './pages/ShopPage'
import ProductPage  from './pages/ProductPage'
import CartPage     from './pages/CartPage'
import LoginPage    from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import NotFoundPage from './pages/NotFoundPage'

// Protected pages
import CheckoutPage from './pages/CheckoutPage'
import ProfilePage  from './pages/ProfilePage'
import OrdersPage   from './pages/OrdersPage'
import WishlistPage from './pages/WishlistPage'

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminProducts  from './pages/admin/AdminProducts'
import AdminOrders    from './pages/admin/AdminOrders'
import AdminUsers     from './pages/admin/AdminUsers'

// Guards
import PrivateRoute from './components/common/PrivateRoute'
import AdminRoute   from './components/common/AdminRoute'

// Store layout wrapper
const StoreLayout = ({ children }) => (
  <div className="flex flex-col min-h-screen">
    <Navbar />
    <main className="flex-grow">{children}</main>
    <Footer />
  </div>
)

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Routes>

          {/* ── ADMIN — own sidebar layout ── */}
          <Route element={<AdminRoute />}>
            <Route element={<AdminLayout />}>
              <Route path="/admin"          element={<AdminDashboard />} />
              <Route path="/admin/products" element={<AdminProducts />}  />
              <Route path="/admin/orders"   element={<AdminOrders />}    />
              <Route path="/admin/users"    element={<AdminUsers />}     />
            </Route>
          </Route>

          {/* ── STORE — navbar + footer ── */}
          <Route path="/" element={<StoreLayout><HomePage /></StoreLayout>} />
          <Route path="/shop" element={<StoreLayout><ShopPage /></StoreLayout>} />
          <Route path="/shop/:category" element={<StoreLayout><ShopPage /></StoreLayout>} />
          <Route path="/product/:id" element={<StoreLayout><ProductPage /></StoreLayout>} />
          <Route path="/cart" element={<StoreLayout><CartPage /></StoreLayout>} />
          <Route path="/login" element={<StoreLayout><LoginPage /></StoreLayout>} />
          <Route path="/register" element={<StoreLayout><RegisterPage /></StoreLayout>} />

          {/* Protected */}
          <Route element={<PrivateRoute />}>
            <Route path="/checkout" element={<StoreLayout><CheckoutPage /></StoreLayout>} />
            <Route path="/profile"  element={<StoreLayout><ProfilePage /></StoreLayout>}  />
            <Route path="/orders"   element={<StoreLayout><OrdersPage /></StoreLayout>}   />
            <Route path="/wishlist" element={<StoreLayout><WishlistPage /></StoreLayout>} />
          </Route>

          {/* 404 */}
          <Route path="*" element={<StoreLayout><NotFoundPage /></StoreLayout>} />

        </Routes>
      </CartProvider>
    </AuthProvider>
  )
}

export default App
