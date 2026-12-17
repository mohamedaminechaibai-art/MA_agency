import { useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { Navbar } from './components/Navbar'
import { Footer } from './components/Footer'
import Home from './pages/Home'
import Properties from './pages/Properties'
import PropertyDetail from './pages/PropertyDetail'
import About from './pages/About'
import Contact from './pages/Contact'
import Admin from './pages/Admin'
import { SiteProvider } from './lib/site'
import { I18nProvider } from './lib/i18n'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [pathname])
  return null
}

export default function App() {
  const { pathname } = useLocation()
  const isAdmin = pathname.startsWith('/admin')

  return (
    <I18nProvider>
    <SiteProvider>
      <div className="flex min-h-screen flex-col">
        <ScrollToTop />
        {!isAdmin && <Navbar />}
        <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/properties" element={<Properties key="buy" mode="buy" />} />
          <Route path="/properties/rent" element={<Properties key="rent" mode="rent" />} />
          <Route path="/properties/:slug" element={<PropertyDetail />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/admin" element={<Admin />} />
          <Route
            path="*"
            element={
              <div className="container-x py-24 text-center">
                <h1 className="font-display text-4xl font-extrabold text-ink">Page not found</h1>
                <p className="mt-3 text-sm text-ink/60">This page does not exist.</p>
              </div>
            }
          />
          </Routes>
        </main>
        {!isAdmin && <Footer />}
      </div>
    </SiteProvider>
    </I18nProvider>
  )
}
