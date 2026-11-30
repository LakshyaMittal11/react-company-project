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
    <aside
      className={`sidebar ${isOpen ? "sidebar-open" : ""}`}
    >

      {/* Brand */}

      <div className="sidebar-brand">

        <div className="sidebar-brand-icon">
          <Activity size={25} />
        </div>

        <div className="sidebar-brand-text">

          <span>PulseBoard</span>

          <small>Engineer Console</small>

        </div>

        <button
          type="button"
          className="sidebar-close"
          onClick={onClose}
          aria-label="Close sidebar"
        >
          <X size={22} />
        </button>

      </div>


      {/* Main Navigation */}

      <div className="sidebar-menu-section">

        <p className="sidebar-label">
          WORKSPACE
        </p>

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

                <Icon size={18} />

                <span>{item.name}</span>

              </NavLink>
            );
          })}

        </nav>

      </div>


      {/* Public Status */}

      <div className="sidebar-menu-section">

        <p className="sidebar-label">
          PUBLIC ACCESS
        </p>

        <nav className="sidebar-nav">

          <NavLink
            to={`/status/${user?.id}`}
            className="sidebar-link"
            onClick={onClose}
          >

            <Globe size={18} />

            <span>Public Status</span>

          </NavLink>

        </nav>

      </div>


      {/* Bottom Section */}

      <div className="sidebar-bottom">

        <div className="sidebar-account">

          <div className="sidebar-avatar">

            {user?.name?.charAt(0)?.toUpperCase() || "E"}

          </div>

          <div className="sidebar-account-info">

            <strong>
              {user?.name || "Engineer"}
            </strong>

            <small>Engineer Account</small>

          </div>

        </div>


        <button
          type="button"
          className="sidebar-link logout-button"
          onClick={logout}
        >

          <LogOut size={18} />

          <span>Logout</span>

        </button>

      </div>

    </aside>
  );
}

export default Sidebar;