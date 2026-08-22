import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';

import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';

import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';

import MainDashboard from './pages/MainDashboard';
import DriverDashboard from './pages/DriverDashboard';
import AdminDashboard from './pages/AdminDashboard';
import RideHistory from './pages/RideHistory';
import Profile from './pages/Profile';
import Help from './pages/Help';
import About from './pages/About';
import Deals from './pages/Deals';
import Wallet from './pages/Wallet';
import KYC from './pages/KYC';
import Referral from './pages/Referral';
import Safety from './pages/Safety';
import Terms from './pages/Terms';
import Privacy from './pages/Privacy';
import ProtectedRoute from './components/ProtectedRoute';
import Footer from './components/Footer';
import { Toaster } from 'react-hot-toast';

import Auth from './pages/onboarding/Auth';

function AppContent() {
  const location = useLocation();
  const hideNavFooterRoutes = ['/', '/auth', '/login', '/signup', '/rider-dashboard', '/driver-dashboard', '/admin', '/main'];

  // Check if current path starts with any of the hidden routes (for creating robust checks)
  const shouldHideNavFooter = hideNavFooterRoutes.some(route => location.pathname === route || location.pathname.startsWith(route + '/'));

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {!shouldHideNavFooter && <Navbar />}
      <main className="flex-grow">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/auth" element={<Auth />} />

          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          <Route path="/profile" element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          } />
          <Route path="/history" element={
            <ProtectedRoute>
              <RideHistory />
            </ProtectedRoute>
          } />
          <Route path="/help" element={
            <ProtectedRoute>
              <Help />
            </ProtectedRoute>
          } />
          <Route path="/about" element={<About />} />
          <Route path="/deals" element={
            <ProtectedRoute>
              <Deals />
            </ProtectedRoute>
          } />
          <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>} />
          <Route path="/kyc" element={<ProtectedRoute><KYC /></ProtectedRoute>} />
          <Route path="/referral" element={<ProtectedRoute><Referral /></ProtectedRoute>} />
          <Route path="/wallet" element={
            <ProtectedRoute>
              <Wallet />
            </ProtectedRoute>
          } />
          <Route path="/safety" element={<Safety />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/rider-dashboard" element={
            <ProtectedRoute allowedRoles={['rider']}>
              <MainDashboard />
            </ProtectedRoute>
          } />
          <Route path="/driver-dashboard" element={
            <ProtectedRoute allowedRoles={['driver']}>
              <DriverDashboard />
            </ProtectedRoute>
          } />
          <Route path="/intercity" element={
            <ProtectedRoute allowedRoles={['rider']}>
              <MainDashboard />
            </ProtectedRoute>
          } />
          <Route path="/courier" element={
            <ProtectedRoute allowedRoles={['rider']}>
              <MainDashboard />
            </ProtectedRoute>
          } />
        </Routes>
      </main>
      {!shouldHideNavFooter && <Footer />}
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <Router>
          <Toaster position="top-center" toastOptions={{ duration: 4000, style: { background: '#333', color: '#fff' } }} />
          <AppContent />
        </Router>
      </SocketProvider>
    </AuthProvider>
  );
}

export default App;
