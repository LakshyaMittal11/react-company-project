import { useState } from "react";

import { Outlet } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

import "../styles/dashboard.css";

function DashboardLayout() {

  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="dashboard-layout">

      {/* Sidebar */}

      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />


      {/* Mobile Sidebar Overlay */}

      {sidebarOpen && (

        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        ></div>

      )}


      {/* Main Dashboard */}

      <div className="dashboard-main">

        <Navbar
          onMenuClick={() => setSidebarOpen(true)}
        />


        {/* Page Content */}

        <main className="dashboard-content">

          <Outlet />

        </main>

      </div>

    </div>
  );
}

export default DashboardLayout;