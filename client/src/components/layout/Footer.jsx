import { Link } from 'react-router-dom'

const Footer = () => (
  <footer className="bg-dark text-gray-400 mt-auto">
    <div className="container-custom py-12">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">

        {/* Brand */}
        <div>
          <h2 className="font-display text-2xl text-white font-bold mb-3">Kishori Collection</h2>
          <p className="text-sm leading-relaxed">
            Premium clothing for every occasion. Quality you can feel, style you can show.
          </p>
        </div>

        {/* Shop Links */}
        <div>
          <h3 className="text-white font-medium mb-4">Shop</h3>
          <ul className="space-y-2 text-sm">
            {[['All Products', '/shop'], ['Men', '/shop/men'], ['Women', '/shop/women'], ['New Arrivals', '/shop?sort=newest']].map(([l, h]) => (
              <li key={l}><Link to={h} className="hover:text-white transition-colors">{l}</Link></li>
            ))}
          </ul>
        </div>

        {/* Help */}
        <div>
          <h3 className="text-white font-medium mb-4">Help</h3>
          <ul className="space-y-2 text-sm">
            {['FAQ', 'Shipping Policy', 'Returns', 'Contact Us'].map(l => (
              <li key={l}><a href="#" className="hover:text-white transition-colors">{l}</a></li>
            ))}
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h3 className="text-white font-medium mb-4">Contact</h3>
          <p className="text-sm">support@kishoricollection.com</p>
          <p className="text-sm mt-1">+91 98765 43210</p>
        </div>
      </div>

      <div className="border-t border-gray-700 mt-10 pt-6 text-sm text-center">
        © {new Date().getFullYear()} Kishori Collection. All rights reserved.
      </div>
    </div>
  </footer>
)

export default Footer
