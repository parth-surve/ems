import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

const Layout = () => {
  return (
    <div className="flex h-screen overflow-hidden bg-[var(--bg-primary)]">
      <Sidebar />
      <div className="flex-1 flex flex-col font-sans main-layout overflow-y-auto w-full relative">
        <Topbar />
        <main className="main-content flex-grow animate-fade-in pb-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
