import { Link } from 'react-router-dom'

const HomePage = () => (
  <div>
    {/* Hero */}
    <section className="bg-gradient-to-br from-primary-50 to-pink-50 section-padding">
      <div className="container-custom text-center">
        <h1 className="text-5xl md:text-6xl font-display font-bold text-dark mb-6">
          Wear Your <span className="text-primary-600">Story</span>
        </h1>
        <p className="text-lg text-gray-600 mb-8 max-w-xl mx-auto">
          Discover the latest trends in fashion. Premium quality clothing for every occasion.
        </p>
        <Link to="/shop" className="btn-primary text-base px-8 py-3">
          Shop Now
        </Link>
      </div>
    </section>

    {/* Categories */}
    <section className="section-padding container-custom">
      <h2 className="text-3xl font-display font-semibold text-center mb-10">Shop by Category</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {['Men', 'Women', 'Kids', 'Accessories'].map(cat => (
          <Link
            key={cat}
            to={`/shop/${cat.toLowerCase()}`}
            className="bg-gray-50 rounded-2xl p-8 text-center hover:bg-primary-50 hover:text-primary-600 transition-colors"
          >
            <span className="text-xl font-display font-semibold">{cat}</span>
          </Link>
        ))}
      </div>
    </section>
  </div>
)

export default HomePage
