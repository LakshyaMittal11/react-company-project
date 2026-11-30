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


  // Service Health Counts

  const operationalCount = services.filter(
    (service) => service.status === "operational"
  ).length;

  const degradedCount = services.filter(
    (service) => service.status === "degraded"
  ).length;

  const outageCount = services.filter(
    (service) => service.status === "outage"
  ).length;


  const operationalPercentage =
    services.length > 0
      ? Math.round(
          (operationalCount / services.length) * 100
        )
      : 0;


  // Loading State

  if (loading) {
    return <Loader />;
  }


  return (
    <div className="overview-page">

      {/* Page Header */}

      <div className="overview-header">

        <div>

          <span className="overview-page-label">
            WORKSPACE OVERVIEW
          </span>

          <h1>Dashboard</h1>

          <p>
            Welcome back, {user?.name}.
            Monitor your services and incidents.
          </p>

        </div>

        <button
          type="button"
          className="overview-refresh"
          onClick={handleRefresh}
        >

          <RefreshCw size={16} />

          Refresh

        </button>

      </div>


      {/* Error State */}

      {error && (

        <div className="overview-error" role="alert">

          <AlertCircle size={19} />

          <span>{error}</span>

          <button
            type="button"
            onClick={handleRefresh}
          >
            Retry
          </button>

        </div>

      )}


      {/* Statistics Panel */}

      <section className="overview-statistics">

        <div className="overview-section-heading">

          <h2>Workspace Summary</h2>

          <span>Your current activity</span>

        </div>

        <div className="overview-stats-grid">

          {stats.map((item) => {

            const Icon = item.icon;

            return (

              <Link
                to={item.path}
                className="overview-stat-item"
                key={item.title}
              >

                <div className="overview-stat-top">

                  <Icon size={18} />

                  <ArrowUpRight
                    size={15}
                    className="overview-stat-arrow"
                  />

                </div>

                <p>{item.title}</p>

                <h2 className={`overview-number ${item.color}`}>

                  {error ? "—" : item.value}

                </h2>

                <span className="overview-stat-link">

                  View details

                </span>

              </Link>

            );

          })}

        </div>

      </section>


      {/* Service Health */}

      <section className="overview-health-panel">

        <div className="overview-section-heading">

          <h2>Service Health</h2>

          <span>Current service status</span>

        </div>

        {error ? (

          <div className="overview-empty">

            <p>Service health could not be loaded.</p>

          </div>

        ) : services.length === 0 ? (

          <div className="overview-empty">

            <Server size={28} />

            <p>No services available to monitor.</p>

          </div>

        ) : (

          <div className="overview-health-content">

            <div className="overview-health-heading">

              <div>

                <h3>
                  {operationalPercentage}%
                </h3>

                <p>
                  {operationalCount} of {services.length}
                  {" "}services operational
                </p>

              </div>

              <span className="overview-health-label">

                Current Availability

              </span>

            </div>


            {/* Service Status Bar */}

            <div className="overview-health-track">

              {services.map((service) => (

                <div
                  key={service.id}
                  className={
                    `overview-health-segment ${service.status}`
                  }
                  title={`${service.name}: ${service.status}`}
                />

              ))}

            </div>


            {/* Service Health Summary */}

            <div className="overview-health-summary">

              <div className="overview-health-item">

                <span className="overview-health-dot operational" />

                <span>Operational</span>

                <strong>{operationalCount}</strong>

              </div>

              <div className="overview-health-item">

                <span className="overview-health-dot degraded" />

                <span>Degraded</span>

                <strong>{degradedCount}</strong>

              </div>

              <div className="overview-health-item">

                <span className="overview-health-dot outage" />

                <span>Outage</span>

                <strong>{outageCount}</strong>

              </div>

            </div>

          </div>

        )}

      </section>


      {/* Service Status */}

      <section className="overview-panel">

        <div className="overview-section-heading">

          <div>

            <h2>Service Status</h2>

            <p>Your monitored services</p>

          </div>

          <Link
            to="/dashboard/services"
            className="overview-view-link"
          >

            View all services

            <ArrowUpRight size={14} />

          </Link>

        </div>

        {error ? (

          <div className="overview-empty">

            <p>Service data could not be loaded.</p>

          </div>

        ) : services.length === 0 ? (

          <div className="overview-empty">

            <Server size={30} />

            <h3>No services found</h3>

            <p>
              Create your first service to get started.
            </p>

            <Link
              to="/dashboard/services"
              className="overview-primary-button"
            >

              <PlusCircle size={16} />

              Add Service

            </Link>

          </div>

        ) : (

          <div className="overview-table-wrapper">

            <table className="overview-table">

              <thead>

                <tr>

                  <th>Service Name</th>

                  <th>Description</th>

                  <th>Status</th>

                </tr>

              </thead>

              <tbody>

                {services.slice(0, 5).map((service) => (

                  <tr key={service.id}>

                    <td>

                      <div className="overview-table-name">

                        <Server size={17} />

                        <strong>{service.name}</strong>

                      </div>

                    </td>

                    <td className="overview-description">

                      {service.description || "No description"}

                    </td>

                    <td>

                      <StatusBadge status={service.status} />

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </section>


      {/* My Assigned Tickets */}

      <section className="overview-panel">

        <div className="overview-section-heading">

          <div>

            <h2>My Assigned Tickets</h2>

            <p>Tickets assigned to your account</p>

          </div>

          <Link
            to="/dashboard/assigned-tickets"
            className="overview-view-link"
          >

            View all tickets

            <ArrowUpRight size={14} />

          </Link>

        </div>

        {error ? (

          <div className="overview-empty">

            <p>Assigned tickets could not be loaded.</p>

          </div>

        ) : assignedTickets.length === 0 ? (

          <div className="overview-empty">

            <ClipboardList size={30} />

            <h3>No assigned tickets</h3>

            <p>
              New tickets will appear here when
              automatically assigned to you.
            </p>

          </div>

        ) : (

          <div className="overview-table-wrapper">

            <table className="overview-table">

              <thead>

                <tr>

                  <th>Ticket ID</th>

                  <th>Title</th>

                  <th>Severity</th>

                  <th>Status</th>

                  <th>Action</th>

                </tr>

              </thead>

              <tbody>

                {assignedTickets.slice(0, 5).map((ticket) => (

                  <tr key={ticket.id}>

                    <td className="overview-ticket-id">

                      #{ticket.id}

                    </td>

                    <td>

                      <Link
                        to={`/dashboard/incidents/${ticket.id}`}
                        className="overview-ticket-title"
                      >

                        {ticket.title}

                      </Link>

                    </td>

                    <td>

                      <StatusBadge status={ticket.severity} />

                    </td>

                    <td>

                      <StatusBadge status={ticket.status} />

                    </td>

                    <td>

                      <Link
                        to={`/dashboard/incidents/${ticket.id}`}
                        className="overview-table-action"
                      >

                        View

                        <ArrowUpRight size={13} />

                      </Link>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </section>


      {/* Recent Active Incidents */}

      <section className="overview-panel">

        <div className="overview-section-heading">

          <div>

            <h2>Recent Active Incidents</h2>

            <p>Incidents requiring attention</p>

          </div>

          <Link
            to="/dashboard/incidents"
            className="overview-view-link"
          >

            View all incidents

            <ArrowUpRight size={14} />

          </Link>

        </div>

        {error ? (

          <div className="overview-empty">

            <p>Incident data could not be loaded.</p>

          </div>

        ) : activeIncidents.length === 0 ? (

          <div className="overview-empty">

            <CheckCircle size={30} />

            <h3>No active incidents</h3>

            <p>
              You have no active incidents at the moment.
            </p>

          </div>

        ) : (

          <div className="overview-table-wrapper">

            <table className="overview-table">

              <thead>

                <tr>

                  <th>Incident ID</th>

                  <th>Title</th>

                  <th>Severity</th>

                  <th>Status</th>

                  <th>Action</th>

                </tr>

              </thead>

              <tbody>

                {activeIncidents.slice(0, 5).map((incident) => (

                  <tr key={incident.id}>

                    <td className="overview-ticket-id">

                      #{incident.id}

                    </td>

                    <td>

                      <Link
                        to={`/dashboard/incidents/${incident.id}`}
                        className="overview-ticket-title"
                      >

                        {incident.title}

                      </Link>

                    </td>

                    <td>

                      <StatusBadge status={incident.severity} />

                    </td>

                    <td>

                      <StatusBadge status={incident.status} />

                    </td>

                    <td>

                      <Link
                        to={`/dashboard/incidents/${incident.id}`}
                        className="overview-table-action"
                      >

                        View

                        <ArrowUpRight size={13} />

                      </Link>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </section>

    </div>
  );
}

export default Dashboard;