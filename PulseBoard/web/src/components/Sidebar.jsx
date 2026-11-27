import { NavLink } from "react-router-dom";

import {
  Activity,
  LayoutDashboard,
  Server,
  AlertCircle,
  PlusCircle,
  ClipboardList,
  History,
  Globe,
  LogOut,
  X,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

function Sidebar({ isOpen, onClose }) {

  const { user, logout } = useAuth();

  const menuItems = [
    {
      name: "Dashboard",
      path: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "Services",
      path: "/dashboard/services",
      icon: Server,
    },
    {
      name: "Incidents",
      path: "/dashboard/incidents",
      icon: AlertCircle,
    },
    {
      name: "Create Ticket",
      path: "/dashboard/create-incident",
      icon: PlusCircle,
    },
    {
      name: "Assigned Tickets",
      path: "/dashboard/assigned-tickets",
      icon: ClipboardList,
    },
    {
      name: "History",
      path: "/dashboard/history",
      icon: History,
    },
  ];

  return (
    <aside className={`sidebar ${isOpen ? "sidebar-open" : ""}`}>

      <div className="sidebar-brand">

        <Activity size={28} />

        <span>PulseBoard</span>

        <button
          className="sidebar-close"
          onClick={onClose}
          aria-label="Close sidebar"
        >
          <X size={22} />
        </button>

      </div>

      <p className="sidebar-label">MENU</p>

      <nav className="sidebar-nav">

        {menuItems.map((item) => {

          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/dashboard"}
              onClick={onClose}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? "active" : ""}`
              }
            >

              <Icon size={20} />

              <span>{item.name}</span>

            </NavLink>
          );
        })}

        {/* Public Status Page */}
        <NavLink
          to={`/status/${user?.id}`}
          className="sidebar-link"
          onClick={onClose}
        >

          <Globe size={20} />

          <span>Public Status</span>

        </NavLink>

      </nav>

      <div className="sidebar-bottom">

        <button
          className="sidebar-link logout-button"
          onClick={logout}
        >

          <LogOut size={20} />

          <span>Logout</span>

        </button>

      </div>

    </aside>
  );
}

export default Sidebar;