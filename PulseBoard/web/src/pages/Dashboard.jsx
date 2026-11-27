import { useState, useEffect, useCallback } from "react";

import { Link } from "react-router-dom";

import {
  Server,
  AlertCircle,
  ClipboardList,
  CheckCircle,
  RefreshCw,
  ArrowUpRight,
  PlusCircle,
} from "lucide-react";

import api from "../api/axios";

import { useAuth } from "../context/AuthContext";

import Loader from "../components/Loader";
import StatusBadge from "../components/StatusBadge";

import "../styles/overview.css";


function Dashboard() {

  const { user, refreshUser } = useAuth();

  const [services, setServices] = useState([]);
  const [activeIncidents, setActiveIncidents] = useState([]);
  const [assignedTickets, setAssignedTickets] = useState([]);
  const [resolvedTickets, setResolvedTickets] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");


  // Fetch Dashboard Data for manual refresh
  const fetchDashboardData = useCallback(async () => {

    setLoading(true);
    setError("");

    try {

      const [
        servicesResponse,
        activeResponse,
        assignedResponse,
        resolvedResponse,
      ] = await Promise.all([

        api.get("/services"),

        api.get("/incidents/active"),

        api.get("/incidents/assigned"),

        api.get("/incidents/resolved"),

      ]);

      setServices(
        servicesResponse.data.services || []
      );

      setActiveIncidents(
        activeResponse.data.incidents || []
      );

      setAssignedTickets(
        assignedResponse.data.incidents || []
      );

      setResolvedTickets(
        resolvedResponse.data.incidents || []
      );

    } catch (err) {

      setError(
        err.response?.data?.error?.message ||
        "Failed to load dashboard data."
      );

    } finally {

      setLoading(false);

    }

  }, []);


  // Load data when dashboard opens
  useEffect(() => {

    const controller = new AbortController();

    const config = {
      signal: controller.signal,
    };

    Promise.all([

      api.get("/services", config),

      api.get("/incidents/active", config),

      api.get("/incidents/assigned", config),

      api.get("/incidents/resolved", config),

    ])
      .then(([
        servicesResponse,
        activeResponse,
        assignedResponse,
        resolvedResponse,
      ]) => {

        if (controller.signal.aborted) return;

        setServices(
          servicesResponse.data.services || []
        );

        setActiveIncidents(
          activeResponse.data.incidents || []
        );

        setAssignedTickets(
          assignedResponse.data.incidents || []
        );

        setResolvedTickets(
          resolvedResponse.data.incidents || []
        );

      })
      .catch((err) => {

        if (controller.signal.aborted) return;

        setError(
          err.response?.data?.error?.message ||
          "Failed to load dashboard data."
        );

      })
      .finally(() => {

        if (!controller.signal.aborted) {
          setLoading(false);
        }

      });

    return () => {
      controller.abort();
    };

  }, []);


  // Refresh Dashboard and User Availability
  const handleRefresh = async () => {

    await fetchDashboardData();

    try {

      await refreshUser();

    } catch {

      setError(
        "Unable to refresh user profile."
      );

    }

  };


  // Dashboard Statistics
  const stats = [

    {
      title: "Total Services",
      value: services.length,
      icon: Server,
      color: "blue",
      path: "/dashboard/services",
    },

    {
      title: "Active Incidents",
      value: activeIncidents.length,
      icon: AlertCircle,
      color: "red",
      path: "/dashboard/incidents",
    },

    {
      title: "Assigned Tickets",
      value: assignedTickets.length,
      icon: ClipboardList,
      color: "orange",
      path: "/dashboard/assigned-tickets",
    },

    {
      title: "Resolved Tickets",
      value: resolvedTickets.length,
      icon: CheckCircle,
      color: "green",
      path: "/dashboard/history",
    },

  ];


  // Loading State
  if (loading) {
    return <Loader />;
  }


  return (
    <div className="overview-page">

      {/* Page Header */}
      <div className="overview-header">

        <div>

          <h1>
            Welcome back, {user?.name}
          </h1>

          <p>
            Monitor your services and manage incidents.
          </p>

        </div>

        <button
          className="overview-refresh"
          onClick={handleRefresh}
        >

          <RefreshCw size={18} />

          Refresh

        </button>

      </div>


      {/* Error State */}
      {error && (

        <div className="overview-error">

          <AlertCircle size={20} />

          <span>{error}</span>

          <button onClick={handleRefresh}>
            Retry
          </button>

        </div>

      )}


      {/* Statistics Cards */}
      <div className="stats-grid">

        {stats.map((item) => {

          const Icon = item.icon;

          return (

            <Link
              to={item.path}
              className="stat-card"
              key={item.title}
            >

              <div className="stat-card-top">

                <div
                  className={`stat-icon ${item.color}`}
                >

                  <Icon size={24} />

                </div>

                <ArrowUpRight
                  size={18}
                  className="stat-arrow"
                />

              </div>

              <p>{item.title}</p>

              <h2>{error ? "—" : item.value}</h2>

            </Link>

          );

        })}

      </div>


      {/* Service Status */}
      <section className="overview-panel">

        <div className="panel-header">

          <h2>Service Status</h2>

          <Link to="/dashboard/services">
            View all services
          </Link>

        </div>

        {error ? (

          <div className="empty-state">

            <p>Service data could not be loaded.</p>

          </div>

        ) : services.length === 0 ? (

          <div className="empty-state">

            <Server size={40} />

            <h3>No services found</h3>

            <p>
              Create your first service to get started.
            </p>

            <Link
              to="/dashboard/services"
              className="overview-primary-button"
            >

              <PlusCircle size={18} />

              Add Service

            </Link>

          </div>

        ) : (

          <div className="overview-list">

            {services.slice(0, 5).map((service) => (

              <div
                className="overview-list-item"
                key={service.id}
              >

                <div className="overview-item-info">

                  <Server size={22} />

                  <div>

                    <h4>{service.name}</h4>

                    <p>
                      {service.description ||
                        "No description"}
                    </p>

                  </div>

                </div>

                <StatusBadge
                  status={service.status}
                />

              </div>

            ))}

          </div>

        )}

      </section>


      {/* Assigned Tickets */}
      <section className="overview-panel">

        <div className="panel-header">

          <h2>My Assigned Tickets</h2>

          <Link to="/dashboard/assigned-tickets">
            View all tickets
          </Link>

        </div>

        {error ? (

          <div className="empty-state">

            <p>Assigned tickets could not be loaded.</p>

          </div>

        ) : assignedTickets.length === 0 ? (

          <div className="empty-state">

            <ClipboardList size={40} />

            <h3>No assigned tickets</h3>

            <p>
              New tickets will appear here when
              automatically assigned to you.
            </p>

          </div>

        ) : (

          <div className="overview-list">

            {assignedTickets.slice(0, 5).map((ticket) => (

              <Link
                to={`/dashboard/incidents/${ticket.id}`}
                className="overview-list-item"
                key={ticket.id}
              >

                <div className="overview-item-info">

                  <ClipboardList size={22} />

                  <div>

                    <h4>{ticket.title}</h4>

                    <p>
                      Ticket #{ticket.id}
                    </p>

                  </div>

                </div>

                <div className="ticket-badges">

                  <StatusBadge
                    status={ticket.severity}
                  />

                  <StatusBadge
                    status={ticket.status}
                  />

                </div>

              </Link>

            ))}

          </div>

        )}

      </section>


      {/* Recent Active Incidents */}
      <section className="overview-panel">

        <div className="panel-header">

          <h2>Recent Active Incidents</h2>

          <Link to="/dashboard/incidents">
            View all incidents
          </Link>

        </div>

        {error ? (

          <div className="empty-state">

            <p>Incident data could not be loaded.</p>

          </div>

        ) : activeIncidents.length === 0 ? (

          <div className="empty-state">

            <CheckCircle size={40} />

            <h3>No active incidents</h3>

            <p>
              You have no active incidents at the moment.
            </p>

          </div>

        ) : (

          <div className="overview-list">

            {activeIncidents.slice(0, 5).map((incident) => (

              <Link
                to={`/dashboard/incidents/${incident.id}`}
                className="overview-list-item"
                key={incident.id}
              >

                <div className="overview-item-info">

                  <AlertCircle size={22} />

                  <div>

                    <h4>{incident.title}</h4>

                    <p>
                      Incident #{incident.id}
                    </p>

                  </div>

                </div>

                <div className="ticket-badges">

                  <StatusBadge
                    status={incident.severity}
                  />

                  <StatusBadge
                    status={incident.status}
                  />

                </div>

              </Link>

            ))}

          </div>

        )}

      </section>

    </div>
  );
}

export default Dashboard;