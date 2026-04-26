import React, { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import Sidebar from '../components/layout/Sidebar';
import StockSearch from '../components/Dashboard/StockSearch';
import StockTicker from '../components/Dashboard/StockTicker';
import AuthModal from '../components/Auth/AuthModal';

export default function MainLayout() {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const toggleSidebar = () => setIsSidebarCollapsed(!isSidebarCollapsed);

  // Extract symbol from URL if we are on the stock detail page
  const symbolMatch = location.pathname.match(/\/stock\/([^/]+)/);
  const currentSymbol = symbolMatch ? symbolMatch[1] : '';

  const handleSearch = (symbol) => {
    navigate(`/stock/${symbol}`);
  };

  const handleOpenProfile = () => {
    navigate('/profile');
  };

  return (
    <div className="flex h-screen overflow-hidden bg-bg-primary text-text-primary transition-colors duration-300 font-sans">
      <Sidebar 
        isCollapsed={isSidebarCollapsed} 
        onToggle={toggleSidebar} 
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onOpenProfile={handleOpenProfile}
      />

      {/* Main Content Area */}
      <main className="flex-1 overflow-auto flex flex-col min-h-screen">
        {/* Top Header Section (Search Only) */}
        <header className="w-full bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-600 px-4 lg:px-10 py-5 border-b border-blue-800 shadow-xl">
          <div className="max-w-7xl mx-auto w-full">
            <StockSearch 
              onSearch={handleSearch} 
              currentSymbol={currentSymbol} 
            />
          </div>
        </header>

        {/* Content Section */}
        <div className="flex-1 overflow-auto flex flex-col">
          {/* Full Width Ticker with Gap */}
          <div className="mt-4">
            <StockTicker />
          </div>

          <div className="flex-1 p-4 lg:p-10 max-w-7xl mx-auto w-full">
            <div className="mt-2">
              <Outlet />
            </div>
          </div>
        </div>
      </main>

      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
    </div>
  );
}
