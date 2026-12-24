import './index.css'
import React, { useRef, useState } from 'react'
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom'
import VapiWidget from './components/VapiWidget'
import BookingModal from './components/BookingModal'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'
import Privacy from './pages/Privacy'
import Terms from './pages/Terms'
import Security from './pages/Security'

import About from './pages/About'
import Contact from './pages/Contact'
import Support from './pages/Support'
import Connect from './pages/Connect'
import Projects from './pages/Projects'
import Engivo from './pages/Engivo'

function ScrollToTop() {
  const { pathname } = useLocation();
  React.useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function AppContent({ onScheduleClick, isBookingOpen, onCloseBooking, vapiRef }) {
  const location = useLocation();
  const isConnectPage = location.pathname === '/connect';

  return (
    <div className="bg-slate-50 text-slate-900 font-sans antialiased selection:bg-brand-100 selection:text-brand-700 min-h-screen flex flex-col">
      <ScrollToTop />
      {!isConnectPage && <Navbar onScheduleClick={onScheduleClick} />}

      <Routes>
        <Route path="/" element={<Home onScheduleClick={onScheduleClick} />} />
        <Route path="/engivo" element={<Engivo onScheduleClick={onScheduleClick} />} />
        <Route path="/projects" element={<Projects onScheduleClick={onScheduleClick} />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/security" element={<Security />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/support" element={<Support />} />
        <Route path="/connect" element={<Connect />} />
      </Routes>

      {!isConnectPage && <Footer />}
      {!isConnectPage && <VapiWidget ref={vapiRef} apiKey={import.meta.env.VITE_VAPI_API_KEY} assistantId={import.meta.env.VITE_VAPI_ASSISTANT_ID} />}
      <BookingModal isOpen={isBookingOpen} onClose={onCloseBooking} />
    </div>
  );
}

function App() {
  const vapiRef = useRef(null)
  const [isBookingOpen, setIsBookingOpen] = useState(false)

  const handleOpenBooking = () => {
    setIsBookingOpen(true);
  };

  const handleCloseBooking = () => {
    setIsBookingOpen(false);
  };

  return (
    <Router>
      <AppContent
        onScheduleClick={handleOpenBooking}
        isBookingOpen={isBookingOpen}
        onCloseBooking={handleCloseBooking}
        vapiRef={vapiRef}
      />
    </Router>
  )
}

export default App