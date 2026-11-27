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


  // Tickets assigned to the logged-in user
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
    <div className="incidents-page">

      {/* Page Header */}
      <div className="incidents-header">

        <div>

          <h1>Ticket History</h1>

          <p>
            View resolved incidents and previous resolutions.
          </p>

        </div>

        <button
          className="incident-secondary"
          onClick={fetchHistory}
          disabled={loading}
        >

          <RefreshCw size={17} />

          Refresh

        </button>

      </div>


      {/* Summary Cards */}
      <div className="history-summary">

        <div className="history-summary-card">

          <div className="history-icon green">

            <CheckCircle size={26} />

          </div>

          <div>

            <p>Total Resolved Tickets</p>

            <h2>
              {loading || error ? "—" : tickets.length}
            </h2>

          </div>

        </div>


        <div className="history-summary-card">

          <div className="history-icon blue">

            <HistoryIcon size={26} />

          </div>

          <div>

            <p>My Completed Assignments</p>

            <h2>
              {loading || error
                ? "—"
                : myResolvedTickets.length}
            </h2>

          </div>

        </div>

      </div>


      {/* Error Message */}
      {error && (

        <div className="incident-error">

          {error}

        </div>

      )}


      {/* Search and Filter */}
      <div className="incident-toolbar">

        <div className="incident-search">

          <Search size={18} />

          <input
            type="search"
            placeholder="Search resolved tickets..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

        </div>

        <select
          className="history-filter"
          value={severity}
          onChange={(e) => setSeverity(e.target.value)}
          aria-label="Filter by severity"
        >

          <option value="all">All Severities</option>
          <option value="minor">Minor</option>
          <option value="major">Major</option>
          <option value="critical">Critical</option>

        </select>

      </div>


      {/* History Table */}
      {loading ? (

        <Loader />

      ) : !error && (

        <div className="incident-panel">

          <div className="incident-panel-header">

            <h2>Resolved Incidents</h2>

            <span>
              {filteredTickets.length} Tickets
            </span>

          </div>

          {filteredTickets.length === 0 ? (

            <div className="incident-empty">

              <HistoryIcon size={48} />

              <h3>No resolved tickets found</h3>

              <p>
                Completed tickets matching your filters
                will appear here.
              </p>

              <Link
                to="/dashboard/assigned-tickets"
                className="incident-primary"
              >

                View Assigned Tickets

              </Link>

            </div>

          ) : (

            <div className="incident-table-wrapper">

              <table className="incident-table history-table">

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

                      <td>#{ticket.id}</td>

                      <td>

                        <strong>{ticket.title}</strong>

                      </td>

                      <td>

                        <StatusBadge
                          status={ticket.severity}
                        />

                      </td>

                      <td>

                        <StatusBadge
                          status={ticket.status}
                        />

                      </td>

                      <td>

                        {ticket.assignedTo === user?.id
                          ? "You"
                          : ticket.assignedTo
                          ? `User #${ticket.assignedTo}`
                          : "Not assigned"}

                      </td>

                      <td>

                        {new Date(
                          ticket.createdAt
                        ).toLocaleString()}

                      </td>

                      <td>

                        {ticket.resolvedAt
                          ? new Date(
                              ticket.resolvedAt
                            ).toLocaleString()
                          : "—"}

                      </td>

                      <td>

                        <div className="history-duration">

                          <Clock size={16} />

                          {getResolutionTime(
                            ticket.createdAt,
                            ticket.resolvedAt
                          )}

                        </div>

                      </td>

                      <td>

                        <Link
                          to={`/dashboard/incidents/${ticket.id}`}
                          className="incident-view"
                          title="View Resolution"
                          aria-label={`View ticket ${ticket.id}`}
                        >

                          <Eye size={18} />

                        </Link>

                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          )}

        </div>

      )}

    </div>
  );
}

export default History;