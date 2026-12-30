import React from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AuthModal from './components/AuthModal';
import ToastContainer from './components/ToastContainer';
import LandingPage from './pages/LandingPage';
import NgoDirectoryPage from './pages/NgoDirectoryPage';
import DonateWizardPage from './pages/DonateWizardPage';
import TrackDonationPage from './pages/TrackDonationPage';
import DonorDashboardPage from './pages/DonorDashboardPage';
import NgoOnboardingPage from './pages/NgoOnboardingPage';
import NgoDashboardPage from './pages/NgoDashboardPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import { useApp } from './context/AppContext';

export default function App() {
  const { route } = useApp();

  const renderPage = () => {
    switch (route) {
      case 'ngos':
        return <NgoDirectoryPage />;
      case 'donate':
        return <DonateWizardPage />;
      case 'track':
        return <TrackDonationPage />;
      case 'donor':
        return <DonorDashboardPage />;
      case 'ngo-onboarding':
        return <NgoOnboardingPage />;
      case 'ngo':
        return <NgoDashboardPage />;
      case 'admin':
        return <AdminDashboardPage />;
      case 'home':
      default:
        return <LandingPage />;
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <Navbar />
      <main className="flex-1">{renderPage()}</main>
      <Footer />
      <AuthModal />
      <ToastContainer />
    </div>
  );
}
