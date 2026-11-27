import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";

import {
  AlertCircle,
  PlusCircle,
  RefreshCw,
  Search,
  Eye,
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

      {/* Header */}
      <div className="incidents-header">

        <div>

          <h1>Incidents</h1>

          <p>
            Track and manage your incident tickets.
          </p>

        </div>


        <div className="incident-header-actions">

          <button
            className="incident-secondary"
            onClick={fetchIncidents}
            disabled={loading}
          >

            <RefreshCw size={17} />

            Refresh

          </button>


          <Link
            to="/dashboard/create-incident"
            className="incident-primary"
          >

            <PlusCircle size={18} />

            Create Ticket

          </Link>

        </div>

      </div>


      {/* Error Message */}
      {error && (

        <div className="incident-error">

          {error}

        </div>

      )}


      {/* Filter and Search */}
      <div className="incident-toolbar">

        <div className="incident-filters">

          {["all", "active", "resolved"].map((item) => (

            <button
              key={item}
              onClick={() => handleFilterChange(item)}
              disabled={loading}
              className={
                filter === item
                  ? "incident-filter active"
                  : "incident-filter"
              }
            >

              {item.charAt(0).toUpperCase() +
                item.slice(1)}

            </button>

          ))}

        </div>


        <div className="incident-search">

          <Search size={18} />

          <input
            type="search"
            placeholder="Search incidents..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

        </div>

      </div>


      {/* Incident List */}
      {loading ? (

        <Loader />

      ) : !error && (

        <div className="incident-panel">

          <div className="incident-panel-header">

            <h2>Incident Tickets</h2>

            <span>
              {filteredIncidents.length} Tickets
            </span>

          </div>


          {filteredIncidents.length === 0 ? (

            <div className="incident-empty">

              <AlertCircle size={45} />

              <h3>No incidents found</h3>

              <p>
                No tickets match your current filter.
              </p>

            </div>

          ) : (

            <div className="incident-table-wrapper">

              <table className="incident-table">

                <thead>

                  <tr>

                    <th>Ticket ID</th>
                    <th>Title</th>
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

                      <td>#{incident.id}</td>

                      <td>

                        <strong>
                          {incident.title}
                        </strong>

                      </td>

                      <td>

                        <StatusBadge
                          status={incident.severity}
                        />

                      </td>

                      <td>

                        <StatusBadge
                          status={incident.status}
                        />

                      </td>

                      <td>

                        <StatusBadge
                          status={incident.assignmentStatus}
                        />

                      </td>

                      <td>

                        {getAssignment(incident)}

                      </td>

                      <td>

                        {new Date(
                          incident.createdAt
                        ).toLocaleString()}

                      </td>

                      <td>

                        <Link
                          to={`/dashboard/incidents/${incident.id}`}
                          className="incident-view"
                          title="View Ticket"
                          aria-label={`View ticket ${incident.id}`}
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

export default Incidents;