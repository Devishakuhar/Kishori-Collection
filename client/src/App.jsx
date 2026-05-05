import { Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { CartProvider } from './context/CartContext'

// Layout
import Navbar from './components/layout/Navbar'
import Footer from './components/layout/Footer'

// Pages
import HomePage       from './pages/HomePage'
import { ShopPage, ProductPage, CartPage, CheckoutPage, LoginPage, RegisterPage, ProfilePage, OrdersPage, WishlistPage, NotFoundPage } from './pages/placeholders'

// Admin Pages (protected)
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminProducts  from './pages/admin/AdminProducts'
import AdminOrders    from './pages/admin/AdminOrders'
import AdminUsers     from './pages/admin/AdminUsers'

// Route guards
import PrivateRoute   from './components/common/PrivateRoute'
import AdminRoute     from './components/common/AdminRoute'

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <div className="flex flex-col min-h-screen">
          <Navbar />
          <main className="flex-grow">
            <Routes>
              {/* Public Routes */}
              <Route path="/"                  element={<HomePage />} />
              <Route path="/shop"              element={<ShopPage />} />
              <Route path="/shop/:category"    element={<ShopPage />} />
              <Route path="/product/:id"       element={<ProductPage />} />
              <Route path="/cart"              element={<CartPage />} />
              <Route path="/login"             element={<LoginPage />} />
              <Route path="/register"          element={<RegisterPage />} />

              {/* Protected — must be logged in */}
              <Route element={<PrivateRoute />}>
                <Route path="/checkout"        element={<CheckoutPage />} />
                <Route path="/profile"         element={<ProfilePage />} />
                <Route path="/orders"          element={<OrdersPage />} />
                <Route path="/wishlist"        element={<WishlistPage />} />
              </Route>

              {/* Admin — must be admin role */}
              <Route element={<AdminRoute />}>
                <Route path="/admin"           element={<AdminDashboard />} />
                <Route path="/admin/products"  element={<AdminProducts />} />
                <Route path="/admin/orders"    element={<AdminOrders />} />
                <Route path="/admin/users"     element={<AdminUsers />} />
              </Route>

              {/* 404 */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </CartProvider>
    </AuthProvider>
  )
}

export default App
