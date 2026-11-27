import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";

import {
  ClipboardList,
  RefreshCw,
  ArrowRight,
  Clock,
  CalendarDays,
  CheckCircle,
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


  return (
    <div className="incidents-page">

      {/* Page Header */}
      <div className="incidents-header">

        <div>

          <h1>Assigned Tickets</h1>

          <p>
            View and resolve tickets assigned to you.
          </p>

        </div>

        <button
          className="incident-secondary"
          onClick={handleRefresh}
          disabled={loading}
        >

          <RefreshCw size={17} />

          Refresh

        </button>

      </div>


      {/* User Availability */}
      <div className="assigned-summary">

        {/* Assigned Ticket Count */}
        <div className="assigned-summary-card">

          <div className="assigned-summary-icon blue">

            <ClipboardList size={25} />

          </div>

          <div>

            <p>Assigned Tickets</p>

            <h2>
              {loading || error ? "—" : tickets.length}
            </h2>

          </div>

        </div>


        {/* Availability Status */}
        <div className="assigned-summary-card">

          <div className="assigned-summary-icon green">

            <Clock size={25} />

          </div>

          <div>

            <p>Your Availability</p>

            <StatusBadge
              status={user?.availability}
            />

          </div>

        </div>

      </div>


      {/* Error Message */}
      {error && (

        <div className="incident-error">

          {error}

        </div>

      )}


      {/* Assigned Tickets */}
      {loading ? (

        <Loader />

      ) : !error && tickets.length === 0 ? (

        <div className="incident-panel incident-empty">

          <CheckCircle size={48} />

          <h3>No assigned tickets</h3>

          <p>
            New tickets will appear here when they
            are automatically assigned to you.
          </p>

          <button
            className="incident-secondary"
            onClick={handleRefresh}
          >

            <RefreshCw size={17} />

            Check for Tickets

          </button>

        </div>

      ) : !error && (

        <div className="assigned-ticket-grid">

          {tickets.map((ticket) => (

            <div
              className="assigned-ticket-card"
              key={ticket.id}
            >

              {/* Ticket ID and Severity */}
              <div className="assigned-ticket-top">

                <span className="assigned-ticket-id">

                  Ticket #{ticket.id}

                </span>

                <StatusBadge
                  status={ticket.severity}
                />

              </div>


              {/* Ticket Information */}
              <h2>{ticket.title}</h2>

              <p className="assigned-description">

                {ticket.description}

              </p>


              {/* Ticket Status */}
              <div className="assigned-ticket-status">

                <StatusBadge
                  status={ticket.status}
                />

                <StatusBadge
                  status={ticket.assignmentStatus}
                />

              </div>


              {/* Ticket Details */}
              <div className="assigned-ticket-meta">

                <p>

                  <strong>Service ID:</strong>{" "}

                  #{ticket.serviceId}

                </p>

                <p>

                  <strong>Created By:</strong>{" "}

                  {ticket.createdBy
                    ? `User #${ticket.createdBy}`
                    : "Unknown"}

                </p>

                <p>

                  <CalendarDays size={16} />

                  Created:{" "}

                  {new Date(
                    ticket.createdAt
                  ).toLocaleString()}

                </p>

                <p>

                  <Clock size={16} />

                  Assigned:{" "}

                  {ticket.assignedAt
                    ? new Date(
                        ticket.assignedAt
                      ).toLocaleString()
                    : "—"}

                </p>

              </div>


              {/* Open and Resolve Ticket */}
              <Link
                to={`/dashboard/incidents/${ticket.id}`}
                className="incident-primary assigned-open"
              >

                Open Ticket

                <ArrowRight size={18} />

              </Link>

            </div>

          ))}

        </div>

      )}

    </div>
  );
}

export default AssignedTickets;