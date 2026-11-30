import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";

import {
  ClipboardList,
  RefreshCw,
  ArrowRight,
  Clock,
  CheckCircle,
  Search,
  AlertCircle,
  X,
} from "lucide-react";

import api from "../api/axios";
import Loader from "../components/Loader";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../context/AuthContext";

import "../styles/incidents.css";
import "../styles/assignedTickets.css";


function AssignedTickets() {

  const { user, refreshUser } = useAuth();

  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");


  // Fetch assigned tickets

  const fetchAssignedTickets = useCallback(async (signal) => {

    try {

      const response = await api.get(
        "/incidents/assigned",
        { signal }
      );

      if (signal?.aborted) return;

      setTickets(response.data.incidents || []);

    } catch (err) {

      if (signal?.aborted) return;

      setError(
        err.response?.data?.error?.message ||
        "Failed to fetch assigned tickets"
      );

    } finally {

      if (!signal?.aborted) {
        setLoading(false);
      }

    }

  }, []);


  // Load assigned tickets

  useEffect(() => {

    const controller = new AbortController();

    api.get("/incidents/assigned", {
      signal: controller.signal,
    })

      .then((response) => {

        if (controller.signal.aborted) return;

        setTickets(response.data.incidents || []);

      })

      .catch((err) => {

        if (controller.signal.aborted) return;

        setError(
          err.response?.data?.error?.message ||
          "Failed to fetch assigned tickets"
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


  // Refresh tickets and user availability

  const handleRefresh = async () => {

    setLoading(true);
    setError("");

    await fetchAssignedTickets();

    try {

      await refreshUser();

    } catch {

      setError("Failed to refresh user availability");

    }

  };


  // Search assigned tickets

  const filteredTickets = tickets.filter((ticket) => {

    const query = search.trim().toLowerCase();

    return (
      String(ticket.id).includes(query) ||
      ticket.title.toLowerCase().includes(query) ||
      ticket.severity.toLowerCase().includes(query) ||
      ticket.status.toLowerCase().includes(query)
    );

  });


  return (

    <div className="assigned-page">

      {/* Page Header */}

      <div className="assigned-header">

        <div>

          <span className="assigned-page-label">

            INCIDENT MANAGEMENT

          </span>

          <h1>Assigned Tickets</h1>

          <p>
            View and resolve tickets assigned to you.
          </p>

        </div>


        <button
          type="button"
          className="incident-secondary"
          onClick={handleRefresh}
          disabled={loading}
        >

          <RefreshCw size={16} />

          Refresh

        </button>

      </div>


      {/* User Availability and Ticket Count */}

      <div className="assigned-summary">

        {/* Assigned Ticket Count */}

        <div className="assigned-summary-card">

          <div className="assigned-summary-icon">

            <ClipboardList size={23} />

          </div>

          <div className="assigned-summary-content">

            <p>Assigned Tickets</p>

            <h2>

              {loading || error ? "—" : tickets.length}

            </h2>

            <small>
              Tickets currently assigned to you
            </small>

          </div>

        </div>


        {/* Availability Status */}

        <div className="assigned-summary-card">

          <div className="assigned-summary-icon">

            <Clock size={23} />

          </div>

          <div className="assigned-summary-content">

            <p>Your Availability</p>

            <div className="assigned-availability">

              <StatusBadge
                status={user?.availability}
              />

            </div>

            <small>
              Current engineer availability
            </small>

          </div>

        </div>

      </div>


      {/* Error Message */}

      {error && (

        <div className="incident-error" role="alert">

          <AlertCircle size={18} />

          <span>{error}</span>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading}
          >

            Retry

          </button>

        </div>

      )}


      {/* Assigned Tickets Panel */}

      <section className="assigned-panel">

        <div className="assigned-panel-header">

          <div>

            <h2>My Ticket Queue</h2>

            <p>
              Review and manage your assigned incidents.
            </p>

          </div>

          <span className="assigned-ticket-count">

            {loading || error
              ? "—"
              : filteredTickets.length} Tickets

          </span>

        </div>


        {/* Search Toolbar */}

        <div className="assigned-toolbar">

          <span className="assigned-toolbar-label">

            Current Assignments

          </span>


          <div className="assigned-search">

            <Search size={17} />

            <input
              type="search"
              placeholder="Search assigned tickets..."
              aria-label="Search assigned tickets"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            {search && (

              <button
                type="button"
                className="assigned-clear-search"
                onClick={() => setSearch("")}
                aria-label="Clear search"
              >

                <X size={15} />

              </button>

            )}

          </div>

        </div>


        {/* Loading State */}

        {loading ? (

          <div className="assigned-loading">

            <Loader />

          </div>

        ) : !error && tickets.length === 0 ? (

          /* No Assigned Tickets */

          <div className="assigned-empty">

            <div className="assigned-empty-icon">

              <CheckCircle size={30} />

            </div>

            <h3>No assigned tickets</h3>

            <p>

              New tickets will appear here when they
              are automatically assigned to you.

            </p>

            <button
              type="button"
              className="incident-secondary"
              onClick={handleRefresh}
            >

              <RefreshCw size={16} />

              Check for Tickets

            </button>

          </div>

        ) : !error && filteredTickets.length === 0 ? (

          /* No Search Results */

          <div className="assigned-empty">

            <Search size={32} />

            <h3>No matching tickets</h3>

            <p>
              No assigned tickets match your search.
            </p>

            <button
              type="button"
              className="incident-secondary"
              onClick={() => setSearch("")}
            >

              Clear Search

            </button>

          </div>

        ) : !error && (

          <>

            {/* Assigned Tickets Table */}

            <div className="assigned-table-wrapper">

              <table className="assigned-table">

                <thead>

                  <tr>

                    <th>Ticket ID</th>

                    <th>Incident Details</th>

                    <th>Severity</th>

                    <th>Status</th>

                    <th>Assignment</th>

                    <th>Service</th>

                    <th>Created By</th>

                    <th>Created At</th>

                    <th>Assigned At</th>

                    <th>Action</th>

                  </tr>

                </thead>


                <tbody>

                  {filteredTickets.map((ticket) => (

                    <tr key={ticket.id}>

                      {/* Ticket ID */}

                      <td>

                        <span className="assigned-ticket-id">

                          #{ticket.id}

                        </span>

                      </td>


                      {/* Ticket Title and Description */}

                      <td>

                        <div className="assigned-ticket-information">

                          <Link
                            to={`/dashboard/incidents/${ticket.id}`}
                            className="assigned-ticket-title"
                          >

                            {ticket.title}

                          </Link>

                          <p className="assigned-description">

                            {ticket.description}

                          </p>

                        </div>

                      </td>


                      {/* Severity */}

                      <td>

                        <StatusBadge
                          status={ticket.severity}
                        />

                      </td>


                      {/* Incident Status */}

                      <td>

                        <StatusBadge
                          status={ticket.status}
                        />

                      </td>


                      {/* Assignment Status */}

                      <td>

                        <StatusBadge
                          status={ticket.assignmentStatus}
                        />

                      </td>


                      {/* Service ID */}

                      <td>

                        <span className="assigned-meta">

                          #{ticket.serviceId}

                        </span>

                      </td>


                      {/* Created By */}

                      <td>

                        <span className="assigned-meta">

                          {ticket.createdBy
                            ? `User #${ticket.createdBy}`
                            : "Unknown"}

                        </span>

                      </td>


                      {/* Created Date */}

                      <td>

                        <div className="assigned-date">

                          {ticket.createdAt ? (

                            <>

                              <span>

                                {new Date(
                                  ticket.createdAt
                                ).toLocaleDateString()}

                              </span>

                              <small>

                                {new Date(
                                  ticket.createdAt
                                ).toLocaleTimeString()}

                              </small>

                            </>

                          ) : (

                            "—"

                          )}

                        </div>

                      </td>


                      {/* Assigned Date */}

                      <td>

                        <div className="assigned-date">

                          {ticket.assignedAt ? (

                            <>

                              <span>

                                {new Date(
                                  ticket.assignedAt
                                ).toLocaleDateString()}

                              </span>

                              <small>

                                {new Date(
                                  ticket.assignedAt
                                ).toLocaleTimeString()}

                              </small>

                            </>

                          ) : (

                            "—"

                          )}

                        </div>

                      </td>


                      {/* Open Ticket */}

                      <td>

                        <Link
                          to={`/dashboard/incidents/${ticket.id}`}
                          className="assigned-open"
                          aria-label={`Open ticket ${ticket.id}`}
                        >

                          Open

                          <ArrowRight size={15} />

                        </Link>

                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>


            {/* Table Footer */}

            <div className="assigned-table-footer">

              <span>

                Showing {filteredTickets.length} of{" "}
                {tickets.length} tickets

              </span>

              <span>

                Assigned to you

              </span>

            </div>

          </>

        )}

      </section>


      {/* Assignment Information */}

      <div className="assigned-information">

        <ClipboardList size={18} />

        <div>

          <h3>Automatic Ticket Assignment</h3>

          <p>

            Tickets are automatically assigned to available
            engineers. Resolve your assigned tickets to become
            available for new assignments.

          </p>

        </div>

      </div>

    </div>

  );

}

export default AssignedTickets;