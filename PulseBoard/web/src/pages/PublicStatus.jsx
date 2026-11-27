import {
  useState,
  useEffect,
  useCallback,
} from "react";

import {
  useParams,
  Link,
} from "react-router-dom";

import {
  Activity,
  Server,
  CheckCircle,
  AlertTriangle,
  AlertCircle,
  RefreshCw,
  Copy,
  Clock,
  History,
  LogIn,
  UserPlus,
  LayoutDashboard,
} from "lucide-react";

import api from "../api/axios";
import Loader from "../components/Loader";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../context/AuthContext";

import "../styles/publicStatus.css";


// Overall status information
const statusInformation = {
  operational: {
    title: "All Systems Operational",
    description: "All services are working normally.",
    icon: CheckCircle,
  },

  degraded: {
    title: "Partial System Degradation",
    description: "Some services are experiencing issues.",
    icon: AlertTriangle,
  },

  outage: {
    title: "Service Disruption",
    description: "One or more services are experiencing an outage.",
    icon: AlertCircle,
  },

  unknown: {
    title: "No Status Available",
    description: "No services are currently being monitored.",
    icon: Activity,
  },
};


// Calculate resolution time
function getResolutionTime(createdAt, resolvedAt) {

  if (!createdAt || !resolvedAt) return "—";

  const difference =
    new Date(resolvedAt).getTime() -
    new Date(createdAt).getTime();

  if (!Number.isFinite(difference) || difference < 0) {
    return "—";
  }

  const minutes = Math.floor(difference / 60000);

  const days = Math.floor(minutes / 1440);
  const hours = Math.floor((minutes % 1440) / 60);
  const remainingMinutes = minutes % 60;

  if (days > 0) {
    return `${days}d ${hours}h ${remainingMinutes}m`;
  }

  if (hours > 0) {
    return `${hours}h ${remainingMinutes}m`;
  }

  return minutes === 0
    ? "Less than 1 min"
    : `${minutes} min`;
}


// Public incident card
function PublicIncidentCard({
  incident,
  serviceName,
}) {

  const timeline =
    incident.timeline || incident.updates || [];

  return (
    <div className="public-incident-card">

      <div className="public-incident-heading">

        <h3>{incident.title}</h3>

        <div className="public-badges">

          <StatusBadge status={incident.severity} />

          <StatusBadge status={incident.status} />

        </div>

      </div>


      {/* Service Name */}
      <div className="public-incident-date">

        <Server size={15} />

        Service: {serviceName || "—"}

      </div>


      {/* Created Date */}
      <div className="public-incident-date">

        <Clock size={15} />

        Created:{" "}

        {new Date(
          incident.createdAt
        ).toLocaleString()}

      </div>


      {/* Resolved Date */}
      {incident.resolvedAt && (

        <>

          <div className="public-incident-date">

            <CheckCircle size={15} />

            Resolved:{" "}

            {new Date(
              incident.resolvedAt
            ).toLocaleString()}

          </div>


          <div className="public-incident-date">

            <Clock size={15} />

            Resolution Time:{" "}

            {getResolutionTime(
              incident.createdAt,
              incident.resolvedAt
            )}

          </div>

        </>

      )}


      {/* Incident Timeline */}
      {timeline.length > 0 && (

        <div className="public-timeline">

          {timeline.map((update, index) => (

            <div
              className="public-timeline-item"
              key={update.id || index}
            >

              <div className="public-timeline-dot" />

              <div className="public-timeline-content">

                <div className="public-timeline-header">

                  <StatusBadge
                    status={update.status}
                  />

                  <span>

                    {new Date(
                      update.createdAt
                    ).toLocaleString()}

                  </span>

                </div>

                <p>{update.message}</p>

              </div>

            </div>

          ))}

        </div>

      )}

    </div>
  );
}


// Main Public Status Component
function PublicStatus() {

  const { userId } = useParams();

  return (
    <PublicStatusContent
      key={userId || "global"}
      userId={userId}
    />
  );
}


// Public Status Content
function PublicStatusContent({ userId }) {

  const { isAuthenticated } = useAuth();

  const isGlobal = !userId;

  const [data, setData] = useState(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [copied, setCopied] = useState(false);

  const [copyError, setCopyError] = useState("");

  const [lastChecked, setLastChecked] = useState(null);


  // Fetch public status for manual refresh
  const fetchPublicStatus = useCallback(async () => {

    try {

      setLoading(true);
      setError("");

      const endpoint = userId
        ? `/public/status/${userId}`
        : "/public/status";

      const response = await api.get(endpoint);

      setData(response.data);

      setLastChecked(new Date());

    } catch (err) {

      setData(null);

      setError(
        err.response?.data?.error?.message ||
          "Failed to load public status"
      );

    } finally {

      setLoading(false);

    }

  }, [userId]);


  // Load public status when page opens
  useEffect(() => {

    const controller = new AbortController();

    const endpoint = userId
      ? `/public/status/${userId}`
      : "/public/status";

    api.get(endpoint, {
      signal: controller.signal,
    })
      .then((response) => {

        if (controller.signal.aborted) return;

        setData(response.data);

        setLastChecked(new Date());

      })
      .catch((err) => {

        if (controller.signal.aborted) return;

        setData(null);

        setError(
          err.response?.data?.error?.message ||
            "Failed to load public status"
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

  }, [userId]);


  // Copy public page link
  const handleCopyLink = async () => {

    try {

      setCopyError("");

      await navigator.clipboard.writeText(
        window.location.href
      );

      setCopied(true);

    } catch {

      setCopyError(
        "Unable to copy link. Please copy the browser URL."
      );

    }
  };


  // Reset copied message after 2 seconds
  useEffect(() => {

    if (!copied) return;

    const timer = setTimeout(() => {

      setCopied(false);

    }, 2000);

    return () => clearTimeout(timer);

  }, [copied]);


  // Extract public status data
  const services = data?.services || [];

  const activeIncidents =
    data?.activeIncidents || [];

  const resolvedIncidents =
    data?.resolvedIncidents || [];

  const overallStatus =
    data?.overallStatus || "unknown";


  const currentStatus =
    statusInformation[overallStatus] ||
    statusInformation.unknown;

  const StatusIcon = currentStatus.icon;


  // Calculate summary counts
  const operationalCount = services.filter(
    (service) => service.status === "operational"
  ).length;


  const degradedCount = services.filter(
    (service) => service.status === "degraded"
  ).length;


  const outageCount = services.filter(
    (service) => service.status === "outage"
  ).length;


  // Public status statistics
  const stats = [

    {
      label: "Total Services",
      value: services.length,
      icon: Server,
      color: "blue",
    },

    {
      label: "Operational",
      value: operationalCount,
      icon: CheckCircle,
      color: "green",
    },

    {
      label: "Degraded",
      value: degradedCount,
      icon: AlertTriangle,
      color: "orange",
    },

    {
      label: "Outage",
      value: outageCount,
      icon: AlertCircle,
      color: "red",
    },

    {
      label: "Active Incidents",
      value: activeIncidents.length,
      icon: Activity,
      color: "red",
    },

    {
      label: "Resolved Incidents",
      value: resolvedIncidents.length,
      icon: History,
      color: "green",
    },

  ];


  // Find service name
  const getServiceName = (incident) => {

    return (
      incident.serviceName ||
      services.find(
        (service) =>
          service.id === incident.serviceId
      )?.name ||
      `Service #${incident.serviceId}`
    );

  };


  return (
    <div className="public-status-page">

      {/* Public Navbar */}
      <header className="public-navbar">

        <Link to="/" className="public-brand">

          <Activity size={29} />

          <span>PulseBoard</span>

        </Link>


        <div className="public-nav-actions">

          {isAuthenticated ? (

            <Link
              to="/dashboard"
              className="public-primary-button"
            >

              <LayoutDashboard size={17} />

              Dashboard

            </Link>

          ) : (

            <>

              <Link
                to="/login"
                className="public-button"
              >

                <LogIn size={17} />

                Login

              </Link>


              <Link
                to="/signup"
                className="public-primary-button"
              >

                <UserPlus size={17} />

                Sign Up

              </Link>

            </>

          )}

        </div>

      </header>


      <main className="public-container">

        {/* Page Heading */}
        <div className="public-page-heading">

          <div>

            <h1>

              {isGlobal
                ? "Global System Status"
                : data?.workspace?.name
                ? `${data.workspace.name} — Status`
                : "System Status"}

            </h1>

            <p>
              Current service availability and incident updates.
            </p>

          </div>


          {/* Page Actions */}
          <div className="public-actions">

            {!isGlobal && (

              <Link
                to="/status"
                className="public-button"
              >

                All Services

              </Link>

            )}


            {/* Refresh Button */}
            <button
              className="public-button"
              onClick={fetchPublicStatus}
              disabled={loading}
            >

              <RefreshCw size={17} />

              Refresh

            </button>


            {/* Share Link Button */}
            <button
              className="public-button"
              onClick={handleCopyLink}
            >

              {copied ? (

                <CheckCircle size={17} />

              ) : (

                <Copy size={17} />

              )}

              {copied ? "Copied!" : "Share Link"}

            </button>

          </div>

        </div>


        {/* API Error */}
        {error && (

          <div className="public-error">

            {error}

          </div>

        )}


        {/* Copy Link Error */}
        {copyError && (

          <div className="public-error">

            {copyError}

          </div>

        )}


        {/* Loading State */}
        {loading ? (

          <Loader />

        ) : data && (

          <>

            {/* Overall System Status */}
            <div
              className={`public-overall ${overallStatus}`}
            >

              <StatusIcon size={42} />

              <div>

                <h2>{currentStatus.title}</h2>

                <p>{currentStatus.description}</p>

              </div>

            </div>


            {/* Summary Cards */}
            <div className="public-stats-grid">

              {stats.map((stat) => {

                const StatIcon = stat.icon;

                return (

                  <div
                    className="public-stat-card"
                    key={stat.label}
                  >

                    <div
                      className={`public-stat-icon ${stat.color}`}
                    >

                      <StatIcon size={23} />

                    </div>


                    <div>

                      <p>{stat.label}</p>

                      <h2>{stat.value}</h2>

                    </div>

                  </div>

                );

              })}

            </div>


            {/* Last Checked */}
            <div className="public-last-checked">

              <Clock size={15} />

              Last checked:{" "}

              {lastChecked?.toLocaleString()}

            </div>


            {/* All Services */}
            <section className="public-panel">

              <div className="public-panel-header">

                <h2>

                  {isGlobal
                    ? "All Services"
                    : "Service Status"}

                </h2>

                <span>

                  {services.length} Services

                </span>

              </div>


              {services.length === 0 ? (

                <div className="public-empty">

                  <Server size={35} />

                  <p>No services available.</p>

                </div>

              ) : (

                services.map((service) => (

                  <div
                    className="public-service-row"
                    key={service.id}
                  >

                    <div className="public-service-name">

                      <Server size={21} />

                      <div>

                        <strong>{service.name}</strong>


                        {/* Service Owner */}
                        {isGlobal &&
                          service.ownerName && (

                            <p>

                              Owner: {service.ownerName}

                            </p>

                          )}


                        {/* Last Updated */}
                        <p>

                          Last updated:{" "}

                          {new Date(
                            service.updatedAt
                          ).toLocaleString()}

                        </p>

                      </div>

                    </div>


                    <StatusBadge
                      status={service.status}
                    />

                  </div>

                ))

              )}

            </section>


            {/* Active Incidents */}
            <section className="public-panel">

              <div className="public-panel-header">

                <h2>Active Incidents</h2>

                <span>

                  {activeIncidents.length} Incidents

                </span>

              </div>


              {activeIncidents.length === 0 ? (

                <div className="public-empty">

                  <CheckCircle size={38} />

                  <h3>No active incidents</h3>

                  <p>
                    No ongoing incidents have been reported.
                  </p>

                </div>

              ) : (

                activeIncidents.map((incident) => (

                  <PublicIncidentCard
                    key={incident.id}
                    incident={incident}
                    serviceName={
                      getServiceName(incident)
                    }
                  />

                ))

              )}

            </section>


            {/* Past Incidents */}
            <section className="public-panel">

              <div className="public-panel-header">

                <h2>Past Incidents</h2>

                <span>

                  {resolvedIncidents.length} Resolved

                </span>

              </div>


              {resolvedIncidents.length === 0 ? (

                <div className="public-empty">

                  <History size={38} />

                  <p>No past incidents available.</p>

                </div>

              ) : (

                resolvedIncidents.map((incident) => (

                  <PublicIncidentCard
                    key={incident.id}
                    incident={incident}
                    serviceName={
                      getServiceName(incident)
                    }
                  />

                ))

              )}

            </section>

          </>

        )}

      </main>


      {/* Footer */}
      <footer className="public-footer">

        <Activity size={18} />

        <span>Powered by PulseBoard</span>

      </footer>

    </div>
  );
}

export default PublicStatus;