import { Link } from 'react-router-dom'

const NotFoundPage = () => (
  <div className="container-custom section-padding text-center py-28">
    <h1 className="text-8xl font-display font-bold text-primary-200 mb-4">404</h1>
    <h2 className="text-2xl font-display font-semibold text-dark mb-3">Page Not Found</h2>
    <p className="text-gray-500 mb-8 max-w-sm mx-auto">
      Oops! The page you're looking for doesn't exist or has been moved.
    </p>
    <div className="flex gap-3 justify-center">
      <Link to="/" className="btn-primary px-8 py-3">Go Home</Link>
      <Link to="/shop" className="btn-outline px-8 py-3">Shop Now</Link>
    </div>
  </div>
)

export default NotFoundPage
