import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { LanguageProvider } from './context/LanguageContext';
import { AuthProvider } from './context/AuthContext';
import { QuoteProvider } from './context/QuoteContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AccountModal from './components/AccountModal';
import QuoteDrawer from './components/QuoteDrawer';
import AIReceptionist from './components/AIReceptionist';
import HomePage from './pages/HomePage';
import CataloguePage from './pages/CataloguePage';
import ServicesPage from './pages/ServicesPage';
import RegionsPage from './pages/RegionsPage';
import BlogPage from './pages/BlogPage';
import BlogPostPage from './pages/BlogPostPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import AccountPage from './pages/AccountPage';
import AdminPage from './pages/AdminPage';

function AnimatedRoutes() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <main key={pathname} className="flex-1 animate-page-enter">
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/catalogue" element={<CataloguePage />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/regions" element={<RegionsPage />} />
        <Route path="/blog" element={<BlogPage />} />
        <Route path="/blog/:slug" element={<BlogPostPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/account" element={<AccountPage />} />
        <Route path="/admin" element={<AdminPage />} />
      </Routes>
    </main>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <QuoteProvider>
          <BrowserRouter>
            <div className="min-h-screen flex flex-col bg-surface text-navy">
              <Navbar />
              <AnimatedRoutes />
              <Footer />
              <AccountModal />
              <QuoteDrawer />
              <AIReceptionist />
            </div>
          </BrowserRouter>
        </QuoteProvider>
      </AuthProvider>
    </LanguageProvider>
  );
}
