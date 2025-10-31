export default function Home() {
  return (
    <section>
      <div className="relative overflow-hidden bg-black text-white">
        <img src="https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=1600&auto=format&fit=crop" alt="Hero" className="absolute inset-0 w-full h-full object-cover opacity-50" />
        <div className="relative max-w-7xl mx-auto px-4 py-24 md:py-36 text-center">
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight">Fall Fashion Festival</h1>
          <p className="mt-4 text-lg text-gray-200 max-w-2xl mx-auto">Exclusive collections across Men, Women and Kids. Up to 50% off.</p>
          <div className="mt-8 flex items-center justify-center gap-4">
            <a href="/products" className="px-6 py-3 bg-white text-black rounded-md font-medium hover:bg-gray-100">Shop Now</a>
            <a href="/products?category=men" className="px-6 py-3 border border-white/60 rounded-md hover:bg-white/10">Explore Men</a>
          </div>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 py-12">
        <h2 className="text-2xl font-semibold mb-6">Shop by Category</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { title: 'Men', img: 'https://images.unsplash.com/photo-1520975916090-3105956dac38?q=80&w=800&auto=format&fit=crop' },
            { title: 'Women', img: 'https://images.unsplash.com/photo-1520975661595-6453be3f7070?q=80&w=800&auto=format&fit=crop' },
            { title: 'Kids', img: 'https://images.unsplash.com/photo-1494883759339-0b042055a4ee?q=80&w=800&auto=format&fit=crop' },
            { title: 'Accessories', img: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?q=80&w=800&auto=format&fit=crop' },
          ].map((c) => (
            <a key={c.title} href="/products" className="group rounded-lg overflow-hidden shadow-sm bg-white">
              <div className="aspect-[4/3] overflow-hidden">
                <img src={c.img} alt={c.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
              </div>
              <div className="p-4 font-medium">{c.title}</div>
            </a>
          ))}
        </div>
      </div>
      <div className="bg-gray-900 text-white">
        <div className="max-w-7xl mx-auto px-4 py-12 grid md:grid-cols-3 gap-6">
          {[
            { title: 'Free Shipping', desc: 'On orders over ₹499' },
            { title: 'Easy Returns', desc: '15-day hassle-free returns' },
            { title: 'Secure Payments', desc: '100% payment protection' },
          ].map((f) => (
            <div key={f.title} className="bg-gray-800/60 rounded-lg p-6">
              <div className="text-lg font-semibold">{f.title}</div>
              <div className="text-gray-300">{f.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}



