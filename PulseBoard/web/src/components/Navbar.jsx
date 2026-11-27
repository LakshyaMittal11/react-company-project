import {
  Menu,
  CircleUserRound,
  RefreshCw,
} from "lucide-react";

import { useState } from "react";

import { useAuth } from "../context/AuthContext";

function Navbar({ onMenuClick }) {

  const { user, refreshUser } = useAuth();

  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const handleRefresh = async () => {

    setRefreshing(true);
    setError("");

    try {

      await refreshUser();

    } catch  {

      setError("Unable to refresh profile.");

    } finally {

      setRefreshing(false);

    }
  };

  return (
    <header className="dashboard-navbar">

      <div className="navbar-left">

        <button
          className="menu-button"
          onClick={onMenuClick}
          aria-label="Open menu"
        >

          <Menu size={24} />

        </button>

        <h3>Overview</h3>

      </div>


      <div className="navbar-right">

        {/* Refresh Availability */}
        <button
          className="refresh-button"
          onClick={handleRefresh}
          disabled={refreshing}
          title="Refresh availability"
          aria-label="Refresh availability"
        >

          <RefreshCw
            size={18}
            className={refreshing ? "loader-spinner" : ""}
          />

        </button>

        {error && (
          <small className="navbar-error">{error}</small>
        )}


        {/* User Availability */}
        <span
          className={`availability-badge ${
            user?.availability === "busy"
              ? "busy"
              : user?.availability === "available"
              ? "available"
              : "unknown"
          }`}
        >

          <span className="status-dot"></span>

          {user?.availability || "Unknown"}

        </span>


        {/* User Profile */}
        <div className="navbar-profile">

          <CircleUserRound size={34} />

          <div className="profile-info">

            <strong>{user?.name}</strong>

            <small>{user?.email}</small>

          </div>

        </div>

      </div>

    </header>
  );
}

export default Navbar;