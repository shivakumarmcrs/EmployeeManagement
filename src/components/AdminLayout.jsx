import { Outlet } from 'react-router-dom';
import Sidebar from './AdminSideBar';
import Topbar from './TopBar';
import { useState } from 'react';

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sidebar (Desktop) */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col">
        <Sidebar />
      </div>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-gray-600 bg-opacity-75 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar (Mobile) */}
      <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-xl transform transition-transform duration-300 ease-in-out lg:hidden ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <Sidebar closeSidebar={() => setSidebarOpen(false)} />
      </div>

      {/* Main Layout - matching your screenshot structure */}
      <div className="lg:pl-64 flex flex-col h-screen">
        {/* Topbar */}
        <Topbar setSidebarOpen={setSidebarOpen} />
        
        {/* Main Content Area - where Outlet renders */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="max-w-7xl mx-auto">
            {/* This Outlet will render Dashboard, EmployeeList, etc. */}
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
}