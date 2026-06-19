import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';

const MainLayout = () => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />
      <main className="flex-grow max-w-7xl mx-auto w-full p-4 sm:p-6 lg:p-8">
        <Outlet />
      </main>
      <footer className="bg-white border-t border-slate-100 py-6 text-center text-sm text-slate-500">
        &copy; {new Date().getFullYear()} SortMyScene Booking. All rights reserved.
      </footer>
    </div>
  );
};

export default MainLayout;
