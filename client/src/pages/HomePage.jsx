import { Link } from 'react-router-dom'
import { useQuery } from 'react-query'
import { getProducts } from '../utils/api'
import ProductGrid from '../components/product/ProductGrid'
import { FiArrowRight, FiTruck, FiRefreshCw, FiShield } from 'react-icons/fi'

const CATEGORIES = [
  { label: 'Women',       path: '/shop/women',      emoji: '👘', desc: 'Sarees, Kurtis & More' },
  { label: 'Men',         path: '/shop/men',         emoji: '👔', desc: 'Kurtas, Shirts & More' },
  { label: 'Kids',        path: '/shop/kids',        emoji: '🧒', desc: 'Cute & Comfy' },
  { label: 'Accessories', path: '/shop/accessories', emoji: '👜', desc: 'Jewellery & Bags' },
]

const PERKS = [
  { icon: FiTruck,     title: 'Free Shipping',  desc: 'On orders above ₹499' },
  { icon: FiRefreshCw, title: 'Easy Returns',   desc: '7-day hassle-free return' },
  { icon: FiShield,    title: '100% Authentic', desc: 'Quality guaranteed' },
]

const HomePage = () => {
  const { data, isLoading } = useQuery(
    'featured',
    () => getProducts({ isFeatured: true, limit: 8 }).then(r => r.data)
  )

  return (
    <div>
      {/* HERO */}
      <section className="relative bg-gradient-to-br from-rose-50 via-pink-50 to-amber-50 overflow-hidden">
        <div className="absolute inset-0 opacity-20"
          style={{ backgroundImage: 'radial-gradient(circle at 70% 50%, #f9a8d4 0%, transparent 60%)' }} />
        <div className="container-custom section-padding relative">
          <div className="max-w-2xl">
            <span className="inline-block text-xs font-semibold tracking-widest text-primary-600 uppercase mb-4 bg-primary-50 px-3 py-1 rounded-full">
              New Collection 2024
            </span>
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-display font-bold text-dark leading-tight mb-6">
              Kishori<br /><span className="text-primary-600">Collection</span>
            </h1>
            <p className="text-lg text-gray-600 mb-8 max-w-md leading-relaxed">
              Celebrate every occasion in style. Handpicked ethnic and fusion wear for the modern Indian woman and family.
            </p>
            <div className="flex gap-4 flex-wrap">
              <Link to="/shop" className="btn-primary text-base px-8 py-3 inline-flex items-center gap-2">
                Shop Now <FiArrowRight size={18} />
              </Link>
              <Link to="/shop/women" className="btn-outline text-base px-8 py-3">
                Women's Wear
              </Link>
            </div>
          </div>
        </div>
        <div className="absolute right-10 top-10 w-64 h-64 rounded-full bg-primary-100 opacity-30 blur-3xl pointer-events-none" />
        <div className="absolute right-40 bottom-0 w-40 h-40 rounded-full bg-amber-200 opacity-30 blur-2xl pointer-events-none" />
      </section>

      {/* PERKS */}
      <section className="border-y border-gray-100 bg-white">
        <div className="container-custom py-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 divide-y md:divide-y-0 md:divide-x divide-gray-100">
            {PERKS.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex items-center gap-3 py-3 md:py-0 md:px-6 first:md:pl-0 last:md:pr-0">
                <div className="w-10 h-10 bg-primary-50 rounded-full flex items-center justify-center flex-shrink-0">
                  <Icon size={18} className="text-primary-600" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-dark">{title}</p>
                  <p className="text-xs text-gray-500">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="section-padding container-custom">
        <div className="text-center mb-10">
          <h2 className="text-3xl md:text-4xl font-display font-semibold text-dark mb-2">Shop by Category</h2>
          <p className="text-gray-500">Find the perfect look for every occasion</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {CATEGORIES.map(({ label, path, emoji, desc }) => (
            <Link key={label} to={path}
              className="group bg-gray-50 hover:bg-primary-50 rounded-2xl p-6 text-center transition-all duration-300 hover:shadow-md">
              <div className="text-4xl mb-3">{emoji}</div>
              <h3 className="font-display font-semibold text-lg text-dark group-hover:text-primary-600 transition-colors">{label}</h3>
              <p className="text-xs text-gray-500 mt-1">{desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* FEATURED */}
      <section className="section-padding bg-gray-50">
        <div className="container-custom">
          <div className="flex items-end justify-between mb-10">
            <div>
              <h2 className="text-3xl md:text-4xl font-display font-semibold text-dark mb-1">Featured Products</h2>
              <p className="text-gray-500">Our handpicked bestsellers</p>
            </div>
            <Link to="/shop" className="text-primary-600 text-sm font-medium flex items-center gap-1 hover:gap-2 transition-all">
              View All <FiArrowRight size={15} />
            </Link>
          </div>
          <ProductGrid products={data?.products} isLoading={isLoading} />
        </div>
      </section>

      {/* CTA BANNER */}
      <section className="section-padding container-custom">
        <div className="bg-gradient-to-r from-primary-600 to-pink-500 rounded-3xl p-10 md:p-16 text-center text-white">
          <h2 className="text-3xl md:text-4xl font-display font-bold mb-3">New Arrivals Every Week</h2>
          <p className="text-pink-100 mb-6 text-lg">Be the first to know about our latest collections</p>
          <Link to="/shop?sort=newest"
            className="inline-block bg-white text-primary-600 font-semibold px-8 py-3 rounded-xl hover:bg-pink-50 transition">
            Shop New Arrivals
          </Link>
        </div>
      </section>
    </div>
  )
}

export default HomePage
