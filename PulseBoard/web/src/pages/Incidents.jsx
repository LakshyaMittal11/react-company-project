import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";

import {
  AlertCircle,
  PlusCircle,
  RefreshCw,
  Search,
  Eye,
  X,
} from "lucide-react";

import api from "../api/axios";
import Loader from "../components/Loader";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../context/AuthContext";

import "../styles/incidents.css";


// Incident API endpoints

const endpoints = {
  all: "/incidents",
  active: "/incidents/active",
  resolved: "/incidents/resolved",
};


function Incidents() {

  const { user } = useAuth();

  const [incidents, setIncidents] = useState([]);

  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");


  // Fetch incidents for manual refresh

  const fetchIncidents = useCallback(async () => {

    setLoading(true);
    setError("");

    try {

      const response = await api.get(
        endpoints[filter]
      );

      setIncidents(response.data.incidents || []);

    } catch (err) {

      setError(
        err.response?.data?.error?.message ||
        "Failed to fetch incidents"
      );

    } finally {

      setLoading(false);

    }

  }, [filter]);


  // Load incidents when page opens or filter changes

  useEffect(() => {

    const controller = new AbortController();

    api.get(endpoints[filter], {
      signal: controller.signal,
    })

      .then((response) => {

        if (controller.signal.aborted) return;

        setIncidents(response.data.incidents || []);

      })

      .catch((err) => {

        if (controller.signal.aborted) return;

        setError(
          err.response?.data?.error?.message ||
          "Failed to fetch incidents"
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

  }, [filter]);


  // Handle filter changes

  const handleFilterChange = (newFilter) => {

    if (newFilter === filter) return;

    setLoading(true);
    setError("");
    setFilter(newFilter);

  };


  // Search incidents

  const filteredIncidents = incidents.filter(
    (incident) => {

      const query = search.trim().toLowerCase();

      return (
        incident.title.toLowerCase().includes(query) ||
        String(incident.id).includes(query) ||
        incident.severity.toLowerCase().includes(query) ||
        incident.status.toLowerCase().includes(query)
      );

    }
  );


  // Identify ticket assignment

  const getAssignment = (incident) => {

    if (incident.assignmentStatus === "pending") {

      return "Not assigned";

    }

    if (incident.assignedTo === user?.id) {

      return "Assigned to me";

    }

    if (incident.assignedTo) {

      return `User #${incident.assignedTo}`;

    }

    return "—";

  };


  return (

    <div className="incidents-page">

      {/* Page Header */}

      <div className="incidents-header">

        <div>

          <span className="incidents-page-label">

            INCIDENT MANAGEMENT

          </span>

          <h1>Incidents</h1>

          <p>
            Track and manage your incident tickets.
          </p>

        </div>


        <div className="incident-header-actions">

          <button
            type="button"
            className="incident-secondary"
            onClick={fetchIncidents}
            disabled={loading}
          >

            <RefreshCw size={16} />

            Refresh

          </button>


          <Link
            to="/dashboard/create-incident"
            className="incident-primary"
          >

            <PlusCircle size={17} />

            Create Ticket

          </Link>

        </div>

      </div>


      {/* Error Message */}

      {error && (

        <div className="incident-error" role="alert">

          <AlertCircle size={18} />

          <span>{error}</span>

          <button
            type="button"
            onClick={fetchIncidents}
            disabled={loading}
          >

            Retry

          </button>

        </div>

      )}


      {/* Main Incident Panel */}

      <section className="incident-panel">

        {/* Panel Heading */}

        <div className="incident-panel-header">

          <div>

            <h2>Incident Tickets</h2>

            <p>
              View and monitor your reported incidents.
            </p>

          </div>

          <span className="incident-ticket-count">

            {loading || error
              ? "—"
              : filteredIncidents.length} Tickets

          </span>

        </div>


        {/* Filter and Search */}

        <div className="incident-toolbar">

          <div className="incident-filters">

            {["all", "active", "resolved"].map((item) => (

              <button
                type="button"
                key={item}
                onClick={() => handleFilterChange(item)}
                disabled={loading}
                aria-pressed={filter === item}
                className={
                  filter === item
                    ? "incident-filter active"
                    : "incident-filter"
                }
              >

                {item === "all"
                  ? "All Tickets"
                  : item.charAt(0).toUpperCase() +
                    item.slice(1)}

              </button>

            ))}

          </div>


          <div className="incident-search">

            <Search size={17} />

            <input
              type="search"
              placeholder="Search incidents..."
              aria-label="Search incidents"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            {search && (

              <button
                type="button"
                className="incident-clear-search"
                onClick={() => setSearch("")}
                aria-label="Clear search"
              >

                <X size={15} />

              </button>

            )}

          </div>

        </div>


        {/* Incident List */}

        {loading ? (

          <div className="incident-loading">

            <Loader />

          </div>

        ) : !error && (

          <>

            {/* Empty State */}

            {filteredIncidents.length === 0 ? (

              <div className="incident-empty">

                <AlertCircle size={32} />

                <h3>No incidents found</h3>

                <p>
                  No tickets match your current filter.
                </p>

                {search && (

                  <button
                    type="button"
                    className="incident-secondary"
                    onClick={() => setSearch("")}
                  >

                    Clear Search

                  </button>

                )}

              </div>

            ) : (

              <div className="incident-table-wrapper">

                <table className="incident-table">

                  <thead>

                    <tr>

                      <th>Ticket ID</th>

                      <th>Incident Title</th>

                      <th>Severity</th>

                      <th>Status</th>

                      <th>Assignment</th>

                      <th>Assigned To</th>

                      <th>Created At</th>

                      <th>Action</th>

                    </tr>

                  </thead>


                  <tbody>

                    {filteredIncidents.map((incident) => (

                      <tr key={incident.id}>

                        {/* Ticket ID */}

                        <td>

                          <span className="incident-id">

                            #{incident.id}

                          </span>

                        </td>


                        {/* Incident Title */}

                        <td>

                          <Link
                            to={`/dashboard/incidents/${incident.id}`}
                            className="incident-title-link"
                          >

                            {incident.title}

                          </Link>

                        </td>


                        {/* Severity */}

                        <td>

                          <StatusBadge
                            status={incident.severity}
                          />

                        </td>


                        {/* Incident Status */}

                        <td>

                          <StatusBadge
                            status={incident.status}
                          />

                        </td>


                        {/* Assignment Status */}

                        <td>

                          <StatusBadge
                            status={incident.assignmentStatus}
                          />

                        </td>


                        {/* Assigned Engineer */}

                        <td>

                          <span
                            className={`incident-assigned-user ${
                              incident.assignmentStatus === "pending"
                                ? "assignment-pending"
                                : incident.assignedTo === user?.id
                                ? "assignment-self"
                                : ""
                            }`}
                          >

                            {getAssignment(incident)}

                          </span>

                        </td>


                        {/* Created Date and Time */}

                        <td>

                          <div className="incident-created-date">

                            {incident.createdAt ? (

                              <>

                                <span>

                                  {new Date(
                                    incident.createdAt
                                  ).toLocaleDateString()}

                                </span>

                                <small>

                                  {new Date(
                                    incident.createdAt
                                  ).toLocaleTimeString()}

                                </small>

                              </>

                            ) : (

                              "—"

                            )}

                          </div>

                        </td>


                        {/* View Ticket */}

                        <td>

                          <Link
                            to={`/dashboard/incidents/${incident.id}`}
                            className="incident-view"
                            title="View Ticket"
                            aria-label={`View ticket ${incident.id}`}
                          >

                            <Eye size={15} />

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

            <div className="incident-table-footer">

              <span>

                Showing {filteredIncidents.length} of{" "}
                {incidents.length} tickets

              </span>

              <span>

                {filter === "all"
                  ? "All incidents"
                  : filter === "active"
                  ? "Active incidents"
                  : "Resolved incidents"}

              </span>

            </div>

          </>

        )}

      </section>

    </div>

  );

}

export default Incidents;