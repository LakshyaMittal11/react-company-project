import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";

import {
  History as HistoryIcon,
  CheckCircle,
  RefreshCw,
  Search,
  Eye,
  Clock,
} from "lucide-react";

import api from "../api/axios";
import Loader from "../components/Loader";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../context/AuthContext";

import "../styles/incidents.css";
import "../styles/history.css";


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

  if (minutes === 0) {
    return "Less than 1 min";
  }

  return `${minutes} min`;
}


function History() {

  const { user } = useAuth();

  const [tickets, setTickets] = useState([]);

  const [search, setSearch] = useState("");
  const [severity, setSeverity] = useState("all");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");


  // Fetch resolved tickets for manual refresh

  const fetchHistory = useCallback(async () => {

    try {

      setLoading(true);
      setError("");

      const response = await api.get(
        "/incidents/resolved"
      );

      const resolvedTickets =
        response.data.incidents || [];

      // Latest resolved ticket first

      resolvedTickets.sort(
        (a, b) =>
          new Date(b.resolvedAt || 0) -
          new Date(a.resolvedAt || 0)
      );

      setTickets(resolvedTickets);

    } catch (err) {

      setError(
        err.response?.data?.error?.message ||
          "Failed to fetch ticket history"
      );

    } finally {

      setLoading(false);

    }

  }, []);


  // Load ticket history when page opens

  useEffect(() => {

    const controller = new AbortController();

    api.get("/incidents/resolved", {
      signal: controller.signal,
    })

      .then((response) => {

        if (controller.signal.aborted) return;

        const resolvedTickets =
          response.data.incidents || [];

        // Latest resolved ticket first

        resolvedTickets.sort(
          (a, b) =>
            new Date(b.resolvedAt || 0) -
            new Date(a.resolvedAt || 0)
        );

        setTickets(resolvedTickets);

      })

      .catch((err) => {

        if (controller.signal.aborted) return;

        setError(
          err.response?.data?.error?.message ||
            "Failed to fetch ticket history"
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


  // Tickets assigned to logged-in user

  const myResolvedTickets = tickets.filter(
    (ticket) => ticket.assignedTo === user?.id
  );


  // Search and severity filter

  const filteredTickets = tickets.filter((ticket) => {

    const query = search.trim().toLowerCase();

    const matchesSearch =
      ticket.title.toLowerCase().includes(query) ||
      String(ticket.id).includes(query) ||
      ticket.description?.toLowerCase().includes(query);

    const matchesSeverity =
      severity === "all" ||
      ticket.severity === severity;

    return matchesSearch && matchesSeverity;

  });


  return (

    <div className="history-page">

      {/* Page Header */}

      <header className="history-page-header">

        <div>

          <span className="history-page-label">
            INCIDENT MANAGEMENT / ARCHIVE
          </span>

          <h1>Ticket History</h1>

          <p>
            View resolved incidents and previous resolutions.
          </p>

        </div>

        <button
          type="button"
          className="history-refresh"
          onClick={fetchHistory}
          disabled={loading}
        >

          <RefreshCw size={16} />

          {loading ? "Loading..." : "Refresh"}

        </button>

      </header>


      {/* Summary Section */}

      <section className="history-summary-section">

        <div className="history-summary-heading">

          <h2>Resolution Summary</h2>

          <span>Completed incidents</span>

        </div>


        <div className="history-summary">

          {/* Total Resolved Tickets */}

          <div className="history-summary-card">

            <div className="history-icon green">

              <CheckCircle size={23} />

            </div>

            <div className="history-summary-content">

              <p>Total Resolved Tickets</p>

              <h2>
                {loading || error ? "—" : tickets.length}
              </h2>

              <small>
                All accessible resolved incidents
              </small>

            </div>

          </div>


          {/* My Completed Assignments */}

          <div className="history-summary-card">

            <div className="history-icon blue">

              <HistoryIcon size={23} />

            </div>

            <div className="history-summary-content">

              <p>My Completed Assignments</p>

              <h2>

                {loading || error
                  ? "—"
                  : myResolvedTickets.length}

              </h2>

              <small>
                Resolved tickets assigned to you
              </small>

            </div>

          </div>

        </div>

      </section>


      {/* Error Message */}

      {error && (

        <div className="history-error" role="alert">

          <span>{error}</span>

          <button
            type="button"
            onClick={fetchHistory}
          >

            Retry

          </button>

        </div>

      )}


      {/* History Panel */}

      <section className="history-panel">

        {/* Panel Header */}

        <div className="history-panel-header">

          <div className="history-panel-title">

            <HistoryIcon size={18} />

            <div>

              <h2>Resolved Incidents</h2>

              <p>
                Record of previously resolved tickets
              </p>

            </div>

          </div>

          <span className="history-ticket-count">

            {loading || error
              ? "—"
              : `${filteredTickets.length} Tickets`}

          </span>

        </div>


        {/* Search and Filter */}

        <div className="history-toolbar">

          <div className="history-search">

            <Search size={17} />

            <input
              type="search"
              placeholder="Search by ticket ID, title..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search resolved tickets"
            />

          </div>


          <div className="history-filter-group">

            <label htmlFor="history-severity">
              Severity
            </label>

            <select
              id="history-severity"
              className="history-filter"
              value={severity}
              onChange={(e) => setSeverity(e.target.value)}
              aria-label="Filter by severity"
            >

              <option value="all">
                All Severities
              </option>

              <option value="minor">
                Minor
              </option>

              <option value="major">
                Major
              </option>

              <option value="critical">
                Critical
              </option>

            </select>

          </div>

        </div>


        {/* History Table */}

        {loading ? (

          <div className="history-loading">

            <Loader />

          </div>

        ) : !error && (

          <>

            {filteredTickets.length === 0 ? (

              <div className="history-empty">

                <div className="history-empty-icon">

                  <HistoryIcon size={30} />

                </div>

                <h3>No resolved tickets found</h3>

                <p>
                  Completed tickets matching your
                  filters will appear here.
                </p>

                <Link
                  to="/dashboard/assigned-tickets"
                  className="history-primary"
                >

                  View Assigned Tickets

                </Link>

              </div>

            ) : (

              <div className="history-table-wrapper">

                <table className="history-table">

                  <thead>

                    <tr>

                      <th>Ticket ID</th>
                      <th>Title</th>
                      <th>Severity</th>
                      <th>Status</th>
                      <th>Assigned To</th>
                      <th>Created At</th>
                      <th>Resolved At</th>
                      <th>Resolution Time</th>
                      <th>Action</th>

                    </tr>

                  </thead>


                  <tbody>

                    {filteredTickets.map((ticket) => (

                      <tr key={ticket.id}>

                        {/* Ticket ID */}

                        <td>

                          <span className="history-ticket-id">

                            #{ticket.id}

                          </span>

                        </td>


                        {/* Ticket Title */}

                        <td>

                          <div className="history-ticket-title">

                            <strong>
                              {ticket.title}
                            </strong>

                            <small>
                              Service #{ticket.serviceId}
                            </small>

                          </div>

                        </td>


                        {/* Severity */}

                        <td>

                          <StatusBadge
                            status={ticket.severity}
                          />

                        </td>


                        {/* Status */}

                        <td>

                          <StatusBadge
                            status={ticket.status}
                          />

                        </td>


                        {/* Assigned Engineer */}

                        <td>

                          {ticket.assignedTo === user?.id ? (

                            <span className="history-assigned-you">

                              You

                            </span>

                          ) : (

                            ticket.assignedTo
                              ? `User #${ticket.assignedTo}`
                              : "Not assigned"

                          )}

                        </td>


                        {/* Created Date */}

                        <td className="history-date">

                          {new Date(
                            ticket.createdAt
                          ).toLocaleString()}

                        </td>


                        {/* Resolved Date */}

                        <td className="history-date">

                          {ticket.resolvedAt
                            ? new Date(
                                ticket.resolvedAt
                              ).toLocaleString()
                            : "—"}

                        </td>


                        {/* Resolution Duration */}

                        <td>

                          <div className="history-duration">

                            <Clock size={15} />

                            {getResolutionTime(
                              ticket.createdAt,
                              ticket.resolvedAt
                            )}

                          </div>

                        </td>


                        {/* View Ticket */}

                        <td>

                          <Link
                            to={`/dashboard/incidents/${ticket.id}`}
                            className="history-view"
                            title="View Resolution"
                            aria-label={`View ticket ${ticket.id}`}
                          >

                            <Eye size={16} />

                            View

                          </Link>

                        </td>

                      </tr>

                    ))}

                  </tbody>

                </table>

              </div>

            )}


            {/* Table Footer */}

            <div className="history-panel-footer">

              <span>

                Showing {filteredTickets.length} of{" "}
                {tickets.length} resolved tickets

              </span>

              <span>

                Latest resolved first

              </span>

            </div>

          </>

        )}

      </section>

    </div>

  );

}

export default History;