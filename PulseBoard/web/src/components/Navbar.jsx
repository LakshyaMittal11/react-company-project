import {
  Menu,
  RefreshCw,
} from "lucide-react";

import { useState } from "react";

import { useAuth } from "../context/AuthContext";

function Navbar({ onMenuClick }) {

  const { user, refreshUser } = useAuth();

  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");


  // Refresh engineer availability

  const handleRefresh = async () => {

    setRefreshing(true);
    setError("");

    try {

      await refreshUser();

    } catch {

      setError("Unable to refresh profile.");

    } finally {

      setRefreshing(false);

    }
  };


  return (
    <header className="dashboard-navbar">

      {/* Left Section */}

      <div className="navbar-left">

        <button
          type="button"
          className="menu-button"
          onClick={onMenuClick}
          aria-label="Open menu"
        >

          <Menu size={22} />

        </button>

        <div className="navbar-heading">

          <small>PulseBoard / Workspace</small>

          <h3>Engineer Console</h3>

        </div>

      </div>


      {/* Right Section */}

      <div className="navbar-right">

        {/* Availability Section */}

        <div className="navbar-availability">

          <span className="availability-label">

            Availability

          </span>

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

        </div>


        {/* Refresh Availability */}

        <button
          type="button"
          className="refresh-button"
          onClick={handleRefresh}
          disabled={refreshing}
          title="Refresh availability"
          aria-label="Refresh availability"
        >

          <RefreshCw
            size={17}
            className={refreshing ? "loader-spinner" : ""}
          />

        </button>


        {/* Error Message */}

        {error && (

          <small
            className="navbar-error"
            role="alert"
          >

            {error}

          </small>

        )}


        <div className="navbar-divider"></div>


        {/* Engineer Profile */}

        <div className="navbar-profile">

          <div className="navbar-avatar">

            {user?.name?.charAt(0)?.toUpperCase() || "E"}

          </div>

          <div className="profile-info">

            <strong>
              {user?.name}
            </strong>

            <small>
              {user?.email}
            </small>

          </div>

        </div>

      </div>

    </header>
  );
}

export default Navbar;