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
  UserCheck,
} from "lucide-react";

import api from "../api/axios";
import Loader from "../components/Loader";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../context/AuthContext";

import "../styles/publicStatus.css";


// Overall Status Information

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


// Calculate Resolution Time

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


// Public Web Incident Card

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

          <span className="incident-source-web">
            Web
          </span>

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


          {/* Resolution Time */}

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


      {/* Web Incident Timeline */}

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


// Mobile Resolved Incident Card

function MobileResolvedIncidentCard({ incident }) {

  return (
    <div className="public-incident-card mobile-resolved-card">

      <div className="public-incident-heading">

        <h3>{incident.serviceName}</h3>

        <div className="public-badges">

          <span className="incident-source-mobile">
            Mobile
          </span>

          <StatusBadge status="resolved" />

        </div>

      </div>


      {/* Service Name */}

      <div className="public-incident-date">

        <Server size={15} />

        Service: {incident.serviceName}

      </div>


      {/* Created Date */}

      <div className="public-incident-date">

        <Clock size={15} />

        Created:{" "}

        {incident.createdAt
          ? new Date(
              incident.createdAt
            ).toLocaleString()
          : "—"}

      </div>


      {/* Resolved Date */}

      <div className="public-incident-date">

        <CheckCircle size={15} />

        Resolved:{" "}

        {incident.resolvedAt
          ? new Date(
              incident.resolvedAt
            ).toLocaleString()
          : "—"}

      </div>


      {/* Resolved By Engineer */}

      <div className="public-incident-date mobile-resolved-by">

        <UserCheck size={17} />

        Resolved By:{" "}

        <strong>

          {incident.resolvedBy || "Unknown Engineer"}

        </strong>

      </div>

    </div>
  );
}


// Service Wise Incident Summary

function ServiceIncidentSummaryCard({
  summary,
  webIncidents,
}) {

  const totalMinor = summary.totalMinor;

  const totalMajor = summary.totalMajor;

  const totalCritical = summary.totalCritical;


  return (
    <div className="service-incident-summary">

      <div className="service-summary-heading">

        <div className="service-summary-name">

          <Server size={23} />

          <h3>{summary.serviceName}</h3>

        </div>

        <StatusBadge
          status={summary.serviceStatus}
        />

      </div>


      {/* Combined Incident Counts */}

      <div className="service-summary-grid">

        <div className="service-summary-count total-count">

          <p>Total Active</p>

          <h2>{summary.totalActive}</h2>

        </div>


        <div className="service-summary-count minor-count">

          <p>Minor</p>

          <h2>{totalMinor}</h2>

        </div>


        <div className="service-summary-count major-count">

          <p>Major</p>

          <h2>{totalMajor}</h2>

        </div>


        <div className="service-summary-count critical-count">

          <p>Critical</p>

          <h2>{totalCritical}</h2>

        </div>

      </div>


      {/* Public Web Incident Details */}

      {webIncidents.length > 0 && (

        <div className="web-incident-summary">

          <h4>Public Incident Details</h4>

          {webIncidents.map((incident) => (

            <div
              className="web-incident-item"
              key={incident.id}
            >

              <PublicIncidentCard
                incident={incident}
                serviceName={summary.serviceName}
              />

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


  // Fetch Public Status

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


  // Load Public Status When Page Opens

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


  // Copy Public Page Link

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


  // Reset Copied Message

  useEffect(() => {

    if (!copied) return;

    const timer = setTimeout(() => {

      setCopied(false);

    }, 2000);

    return () => clearTimeout(timer);

  }, [copied]);


  // Extract Public Status Data

  const services = data?.services || [];

  const activeIncidents =
    data?.activeIncidents || [];


  const resolvedIncidents =
    data?.resolvedIncidents || [];


  const resolvedMobileIncidents = isGlobal
    ? data?.resolvedMobileIncidents || []
    : [];


  const totalPublicResolvedHistory =
    resolvedIncidents.length +
    resolvedMobileIncidents.length;


  const serviceIncidentSummary =
    data?.serviceIncidentSummary || [];


  const overallStatus =
    data?.overallStatus || "unknown";


  const currentStatus =
    statusInformation[overallStatus] ||
    statusInformation.unknown;


  const StatusIcon = currentStatus.icon;


  // Calculate Service Counts

  const operationalCount = services.filter(
    (service) => service.status === "operational"
  ).length;


  const degradedCount = services.filter(
    (service) => service.status === "degraded"
  ).length;


  const outageCount = services.filter(
    (service) => service.status === "outage"
  ).length;


  // Global Web and Mobile Incident Counts

  const incidentCounts = isGlobal
    ? data?.incidentCounts
    : null;


  const totalActiveIncidents = isGlobal
    ? data?.totalActiveIncidents ?? activeIncidents.length
    : activeIncidents.length;


  const totalResolvedIncidents = isGlobal
    ? data?.totalResolvedIncidents ?? totalPublicResolvedHistory
    : resolvedIncidents.length;


  // Public Status Statistics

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

      value: totalActiveIncidents,

      icon: Activity,

      color: "red",

      breakdown: incidentCounts
        ? {
            web: incidentCounts.webActive,
            mobile: incidentCounts.mobileActive,
            unknown: incidentCounts.unknownActive,
          }
        : null,
    },

    {
      label: "Resolved Incidents",

      value: totalResolvedIncidents,

      icon: History,

      color: "green",

      breakdown: incidentCounts
        ? {
            web: incidentCounts.webResolved,
            mobile: incidentCounts.mobileResolved,
            unknown: incidentCounts.unknownResolved,
          }
        : null,
    },

  ];


  // Find Service Name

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


  // Public Dashboard UI

  return (
    <div className="public-status-page">

      {/* Navbar */}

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

            {/* New Overall System Status UI */}

            <div
              className={`public-overall ${overallStatus}`}
            >

              <div className="overall-heading">

                <StatusIcon size={24} />

                <div>

                  <h2>{currentStatus.title}</h2>

                  <p>{currentStatus.description}</p>

                </div>

              </div>


              {/* Service Availability Bar */}

              <div className="availability-track">

                {services.map((service) => (

                  <div
                    key={service.id}
                    className={`availability-segment ${service.status}`}
                    title={`${service.name}: ${service.status}`}
                  />

                ))}

              </div>


              <div className="availability-info">

                <span>

                  {operationalCount} of {services.length} services operational

                </span>

                <strong>

                  {services.length > 0
                    ? Math.round(
                        (operationalCount / services.length) * 100
                      ) + "%"
                    : "N/A"}

                </strong>

              </div>

            </div>


            {/* New Summary Panels */}

            <div className="public-stats-grid">

              {/* Service Summary */}

              <section className="summary-panel">

                <h3>Service Summary</h3>

                {stats.slice(0, 4).map((stat) => (

                  <div
                    className="summary-row"
                    key={stat.label}
                  >

                    <span>{stat.label}</span>

                    <strong
                      className={`summary-value ${stat.color}`}
                    >

                      {stat.value}

                    </strong>

                  </div>

                ))}

              </section>


              {/* Incident Summary */}

              <section className="summary-panel">

                <h3>Incident Summary</h3>

                {stats.slice(4).map((stat) => (

                  <div
                    className="incident-summary-row"
                    key={stat.label}
                  >

                    <div className="summary-row">

                      <span>{stat.label}</span>

                      <strong
                        className={`summary-value ${stat.color}`}
                      >

                        {stat.value}

                      </strong>

                    </div>


                    {/* Web and Mobile Breakdown */}

                    {stat.breakdown && (

                      <div className="public-stat-breakdown">

                        <span>

                          Web:{" "}

                          <strong>

                            {stat.breakdown.web}

                          </strong>

                        </span>


                        <span>

                          Mobile:{" "}

                          <strong>

                            {stat.breakdown.mobile}

                          </strong>

                        </span>


                        {stat.breakdown.unknown > 0 && (

                          <span>

                            Unknown:{" "}

                            <strong>

                              {stat.breakdown.unknown}

                            </strong>

                          </span>

                        )}

                      </div>

                    )}

                  </div>

                ))}

              </section>

            </div>


            {/* Global Incident Counting Information */}

            {isGlobal && incidentCounts && (

              <p className="public-count-note">

                Incident totals include both Web and
                Mobile reported incidents.

              </p>

            )}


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


            {/* Public Active Incidents */}

            <section className="public-panel">

              <div className="public-panel-header">

                <h2>

                  {isGlobal
                    ? "Public Active Incidents"
                    : "Active Incidents"}

                </h2>

                <span>

                  {isGlobal
                    ? totalActiveIncidents
                    : activeIncidents.length} Incidents

                </span>

              </div>


              {/* Global Public Dashboard */}

              {isGlobal ? (

                !Array.isArray(data.serviceIncidentSummary) ? (

                  <div className="public-error">

                    Service-wise incident summary is unavailable.
                    Please check the updated backend API.

                  </div>

                ) : serviceIncidentSummary.length === 0 ? (

                  <div className="public-empty">

                    <CheckCircle size={38} />

                    <h3>No active incidents</h3>

                    <p>No ongoing incidents.</p>

                  </div>

                ) : (

                  <div className="service-incident-list">

                    {serviceIncidentSummary.map((summary) => (

                      <ServiceIncidentSummaryCard

                        key={summary.serviceId}

                        summary={summary}

                        webIncidents={activeIncidents.filter(
                          (incident) =>
                            incident.serviceId ===
                            summary.serviceId
                        )}

                      />

                    ))}

                  </div>

                )

              ) : (

                /* Individual Engineer Public Status */

                activeIncidents.length === 0 ? (

                  <div className="public-empty">

                    <CheckCircle size={38} />

                    <h3>No public active incidents</h3>

                    <p>

                      No publicly visible ongoing incidents.

                    </p>

                  </div>

                ) : (

                  activeIncidents.map((incident) => (

                    <PublicIncidentCard

                      key={incident.id}

                      incident={incident}

                      serviceName={getServiceName(incident)}

                    />

                  ))

                )

              )}

            </section>


            {/* Public Incident History */}

            <section className="public-panel">

              <div className="public-panel-header">

                <h2>

                  {isGlobal
                    ? "Public Incident History"
                    : "Past Incidents"}

                </h2>

                <span>

                  {totalPublicResolvedHistory} Resolved

                </span>

              </div>


              {totalPublicResolvedHistory === 0 ? (

                <div className="public-empty">

                  <History size={38} />

                  <p>

                    {isGlobal
                      ? "No public past incidents available."
                      : "No past incidents available."}

                  </p>

                </div>

              ) : (

                <>

                  {/* Web Resolved Incidents */}

                  {resolvedIncidents.map((incident) => (

                    <PublicIncidentCard

                      key={`web-${incident.id}`}

                      incident={incident}

                      serviceName={getServiceName(incident)}

                    />

                  ))}


                  {/* Mobile Resolved Incidents */}

                  {resolvedMobileIncidents.map((incident) => (

                    <MobileResolvedIncidentCard

                      key={`mobile-${incident.id}`}

                      incident={incident}

                    />

                  ))}

                </>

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