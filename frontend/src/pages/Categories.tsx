import { Link } from 'react-router-dom'

const categories = [
  { key: 'mens-fashion', name: "Men's Fashion", color: 'from-blue-500 to-indigo-600', image: '' },
  { key: 'womens-fashion', name: "Women's Fashion", color: 'from-pink-500 to-rose-600', image: '' },
  { key: 'electronics', name: 'Electronics', color: 'from-amber-500 to-orange-600', image: '' },
  { key: 'beauty', name: 'Beauty & Personal Care', color: 'from-fuchsia-500 to-purple-600', image: '' },
  { key: 'home', name: 'Home & Living', color: 'from-emerald-500 to-teal-600', image: '' },
  { key: 'sports', name: 'Sports & Outdoors', color: 'from-cyan-500 to-blue-500', image: '' },
  { key: 'kids', name: "Kids & Babies", color: 'from-violet-500 to-purple-600', image: '' },
  { key: 'accessories', name: 'Accessories', color: 'from-slate-500 to-gray-700', image: '' },
]

export default function Categories() {
  return (
    <div>
      <section className="relative overflow-hidden">
        <div className="container-custom py-12 md:py-16">
          <div className="relative rounded-3xl bg-gradient-to-r from-blue-600 via-violet-600 to-fuchsia-600 p-[1px] shadow-xl">
            <div className="rounded-3xl bg-white">
              <div className="px-6 py-10 md:px-12 md:py-14 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                <div>
                  <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
                    Explore Categories
                  </h1>
                  <p className="mt-2 text-gray-600 max-w-2xl">
                    Discover curated collections across fashion, electronics, home and more. Find what you love faster.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {['New arrivals', 'Popular', 'On sale', 'Trending'].map((t) => (
                    <span key={t} className="inline-flex items-center px-3 py-1.5 rounded-full text-sm font-medium bg-gray-100 text-gray-700">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container-custom pb-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {categories.map((c) => (
            <Link
              key={c.key}
              to={`/products?category=${encodeURIComponent(c.key)}`}
              className="group relative rounded-2xl p-[1px] bg-gradient-to-br from-gray-200 to-gray-100 hover:from-gray-300 hover:to-gray-200 transition-all duration-300 shadow-sm hover:shadow-md"
            >
              <div className="rounded-2xl bg-white overflow-hidden">
                <div className={`h-36 md:h-40 w-full bg-gradient-to-br ${c.color} relative`}>
                  <div className="absolute inset-0 opacity-30 group-hover:opacity-40 transition-opacity">
                    <div className="h-full w-full bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.6),rgba(255,255,255,0)_40%),radial-gradient(circle_at_70%_60%,rgba(255,255,255,0.5),rgba(255,255,255,0)_40%)]" />
                  </div>
                  <div className="absolute -bottom-4 -right-4 opacity-20 group-hover:opacity-30 transition-opacity">
                    <svg width="120" height="120" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" className="drop-shadow">
                      <circle cx="12" cy="12" r="10" />
                      <path d="M2 12h20" />
                      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                    </svg>
                  </div>
                </div>
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-semibold tracking-tight">{c.name}</h3>
                      <p className="mt-1 text-sm text-gray-500">Shop now</p>
                    </div>
                    <div className="shrink-0">
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gray-900 text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform">
                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M5 12h14" />
                          <path d="M12 5l7 7-7 7" />
                        </svg>
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
