import Header from './Header'
import Footer from './Footer'
import AuthModal from './AuthModal'
import { Outlet } from 'react-router-dom'

export default function CustomerLayout() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <AuthModal />
      <main className="flex-1 bg-gray-50">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
