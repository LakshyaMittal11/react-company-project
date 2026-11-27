import { useState, useEffect, useCallback } from "react";
import { useParams, Link } from "react-router-dom";

import {
  ArrowLeft,
  RefreshCw,
  Clock,
  CheckCircle,
  Send,
  AlertCircle,
} from "lucide-react";

import api from "../api/axios";
import Loader from "../components/Loader";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../context/AuthContext";

import "../styles/incidents.css";
import "../styles/incidentDetails.css";


// Allowed incident status transitions
const allowedTransitions = {
  investigating: ["investigating", "identified"],
  identified: ["identified", "monitoring"],
  monitoring: ["monitoring", "resolved"],
  resolved: [],
};


// Main Incident Details Component
function IncidentDetails() {

  const { id } = useParams();

  return (
    <IncidentDetailsContent
      key={id}
      id={id}
    />
  );
}


// Incident Details Content
function IncidentDetailsContent({ id }) {

  const { user, refreshUser } = useAuth();

  const [incident, setIncident] = useState(null);
  const [timeline, setTimeline] = useState([]);

  const [status, setStatus] = useState("");
  const [message, setMessage] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [result, setResult] = useState(null);


  // Fetch incident details for manual refresh
  const fetchIncident = useCallback(async () => {

    setLoading(true);
    setError("");

    try {

      const response = await api.get(
        `/incidents/${id}`
      );

      const ticket = response.data.incident;

      setIncident(ticket);

      setTimeline(
        response.data.timeline ||
        response.data.updates ||
        ticket.updates ||
        []
      );

      setStatus(ticket.status);

    } catch (err) {

      setIncident(null);

      setError(
        err.response?.data?.error?.message ||
          "Failed to load incident details"
      );

    } finally {

      setLoading(false);

    }

  }, [id]);


  // Load incident details when page opens
  useEffect(() => {

    const controller = new AbortController();

    api.get(`/incidents/${id}`, {
      signal: controller.signal,
    })
      .then((response) => {

        if (controller.signal.aborted) return;

        const ticket = response.data.incident;

        setIncident(ticket);

        setTimeline(
          response.data.timeline ||
          response.data.updates ||
          ticket.updates ||
          []
        );

        setStatus(ticket.status);

      })
      .catch((err) => {

        if (controller.signal.aborted) return;

        setIncident(null);

        setError(
          err.response?.data?.error?.message ||
            "Failed to load incident details"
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

  }, [id]);


  // Check update permission
  const canUpdate =
    incident &&
    user &&
    (
      incident.userId === user.id ||
      incident.assignedTo === user.id
    ) &&
    incident.status !== "resolved";


  // Update incident status
  const handleSubmit = async (e) => {

    e.preventDefault();

    setError("");
    setSuccess("");
    setResult(null);


    // Check user permission
    if (!canUpdate) {

      setError("You cannot update this ticket");

      return;
    }


    // Validate update message
    if (message.trim().length < 5) {

      setError(
        "Update message must contain at least 5 characters"
      );

      return;
    }


    // Validate status transition
    if (
      !allowedTransitions[incident.status]?.includes(status)
    ) {

      setError("Invalid status transition");

      return;
    }


    try {

      setSaving(true);

      const response = await api.patch(
        `/incidents/${id}/status`,
        {
          status,
          message: message.trim(),
        }
      );


      // Save automatic recovery result
      setResult(response.data);


      // Success message
      setSuccess(
        status === "resolved"
          ? "Ticket resolved successfully"
          : "Incident updated successfully"
      );


      // Clear message
      setMessage("");


      // Refresh incident details
      await fetchIncident();


      // Refresh logged-in user's availability
      try {

        await refreshUser();

      } catch (err) {

        console.error(
          "Profile refresh failed",
          err
        );

      }

    } catch (err) {

      setError(
        err.response?.data?.error?.message ||
          "Failed to update incident"
      );

    } finally {

      setSaving(false);

    }
  };


  // Loading State
  if (loading) {
    return <Loader />;
  }


  // Incident Not Found
  if (!incident) {

    return (
      <div className="incidents-page">

        <div className="incident-error">

          {error || "Incident not found"}

        </div>

        <Link
          to="/dashboard/incidents"
          className="incident-secondary"
        >

          <ArrowLeft size={18} />

          Back to Incidents

        </Link>

      </div>
    );
  }


  // Available status transitions
  const currentTransitions =
    allowedTransitions[incident.status] || [];


  // Incident Lifecycle
  const lifecycle = [
    "investigating",
    "identified",
    "monitoring",
    "resolved",
  ];


  const currentStep = lifecycle.indexOf(
    incident.status
  );


  return (
    <div className="incidents-page">

      {/* Page Header */}
      <div className="incidents-header">

        <div>

          <h1>Ticket #{incident.id}</h1>

          <p>
            Incident details and resolution timeline.
          </p>

        </div>


        <div className="incident-header-actions">

          <Link
            to="/dashboard/incidents"
            className="incident-secondary"
          >

            <ArrowLeft size={17} />

            Back

          </Link>


          <button
            className="incident-secondary"
            onClick={fetchIncident}
            disabled={saving}
          >

            <RefreshCw size={17} />

            Refresh

          </button>

        </div>

      </div>


      {/* Error Message */}
      {error && (

        <div className="incident-error">

          {error}

        </div>

      )}


      {/* Success Message */}
      {success && (

        <div className="incident-success">

          <CheckCircle size={20} />

          {success}

        </div>

      )}


      {/* Ticket Information */}
      <div className="incident-panel detail-panel">

        <div className="detail-heading">

          <h2>{incident.title}</h2>


          <div className="detail-badges">

            <StatusBadge
              status={incident.severity}
            />

            <StatusBadge
              status={incident.status}
            />

            <StatusBadge
              status={incident.assignmentStatus}
            />

          </div>

        </div>


        <p className="detail-description">

          {incident.description}

        </p>


        <div className="detail-meta-grid">

          {/* Service ID */}
          <div>

            <span>Service ID</span>

            <strong>
              #{incident.serviceId}
            </strong>

          </div>


          {/* Created By */}
          <div>

            <span>Created By</span>

            <strong>

              {incident.createdBy === user?.id
                ? "You"
                : incident.createdBy
                ? `User #${incident.createdBy}`
                : "Unknown"}

            </strong>

          </div>


          {/* Assigned To */}
          <div>

            <span>Assigned To</span>

            <strong>

              {incident.assignedTo === user?.id
                ? "You"
                : incident.assignedTo
                ? `User #${incident.assignedTo}`
                : "Pending Assignment"}

            </strong>

          </div>


          {/* Created At */}
          <div>

            <span>Created At</span>

            <strong>

              {new Date(
                incident.createdAt
              ).toLocaleString()}

            </strong>

          </div>


          {/* Assigned At */}
          <div>

            <span>Assigned At</span>

            <strong>

              {incident.assignedAt
                ? new Date(
                    incident.assignedAt
                  ).toLocaleString()
                : "Not assigned"}

            </strong>

          </div>


          {/* Resolved At */}
          <div>

            <span>Resolved At</span>

            <strong>

              {incident.resolvedAt
                ? new Date(
                    incident.resolvedAt
                  ).toLocaleString()
                : "Not resolved"}

            </strong>

          </div>

        </div>

      </div>


      {/* Incident Lifecycle */}
      <div className="incident-panel detail-panel">

        <h2>Incident Progress</h2>

        <div className="lifecycle-container">

          {lifecycle.map((item, index) => (

            <div
              key={item}
              className={`lifecycle-step ${
                index < currentStep ||
                incident.status === "resolved"
                  ? "completed"
                  : index === currentStep
                  ? "current"
                  : ""
              }`}
            >

              <div className="lifecycle-circle">

                {index < currentStep ||
                incident.status === "resolved" ? (

                  <CheckCircle size={22} />

                ) : (

                  index + 1

                )}

              </div>

              <span>{item}</span>

            </div>

          ))}

        </div>

      </div>


      {/* Update Incident Form */}
      {canUpdate && (

        <div className="incident-panel detail-panel">

          <h2>Update Incident Status</h2>

          <form
            className="detail-update-form"
            onSubmit={handleSubmit}
          >

            {/* Status Selection */}
            <div className="incident-form-group">

              <label htmlFor="status">

                Select Status

              </label>

              <select
                id="status"
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value)
                }
                disabled={saving}
                required
              >

                {currentTransitions.map((item) => (

                  <option
                    key={item}
                    value={item}
                  >

                    {item.charAt(0).toUpperCase() +
                      item.slice(1)}

                  </option>

                ))}

              </select>

            </div>


            {/* Update Message */}
            <div className="incident-form-group">

              <label htmlFor="message">

                {status === "resolved"
                  ? "Resolution Message"
                  : "Update Message"}

              </label>


              <textarea
                id="message"
                value={message}
                onChange={(e) =>
                  setMessage(e.target.value)
                }
                placeholder={
                  status === "resolved"
                    ? "Explain how the problem was fixed..."
                    : "Describe the current progress..."
                }
                rows={5}
                minLength={5}
                maxLength={2000}
                disabled={saving}
                required
              />

            </div>


            {/* Resolution Information */}
            {status === "resolved" && (

              <div className="incident-info">

                <AlertCircle size={20} />

                <p>
                  Resolving this ticket will complete
                  its assignment and recalculate the
                  service status automatically.
                </p>

              </div>

            )}


            {/* Submit Button */}
            <div className="incident-form-actions">

              <button
                type="submit"
                className="incident-primary"
                disabled={saving}
              >

                <Send size={18} />

                {saving
                  ? "Submitting..."
                  : status === "resolved"
                  ? "Submit Resolution"
                  : "Update Status"}

              </button>

            </div>

          </form>

        </div>

      )}


      {/* Resolved Ticket Message */}
      {incident.status === "resolved" && (

        <div className="incident-success">

          <CheckCircle size={23} />

          This ticket has been resolved successfully.
          No further updates are allowed.

        </div>

      )}


      {/* Read Only Permission */}
      {!canUpdate && incident.status !== "resolved" && (

        <div className="incident-info">

          <AlertCircle size={20} />

          <p>
            You do not have permission to update
            this ticket.
          </p>

        </div>

      )}


      {/* Automatic Recovery Result */}
      {result && (

        <div className="incident-panel detail-panel">

          <h2>Automatic Status Update</h2>

          <div className="detail-meta-grid">

            {/* Updated Service Status */}
            <div>

              <span>Service Status</span>

              <StatusBadge
                status={result.service?.status}
              />

            </div>


            {/* Assignment Status */}
            <div>

              <span>Assignment Status</span>

              <StatusBadge
                status={result.incident?.assignmentStatus}
              />

            </div>


            {/* Updated User Availability */}
            {result.recoveredUser && (

              <div>

                <span>Assigned User Availability</span>

                <StatusBadge
                  status={result.recoveredUser.availability}
                />

              </div>

            )}

          </div>


          {/* Next Pending Ticket Assignment */}
          {result.nextAssignment?.ticket && (

            <div className="next-assignment">

              <h3>Next Pending Ticket Assigned</h3>

              <p>

                Ticket #{result.nextAssignment.ticket.id}

                {" — "}

                {result.nextAssignment.ticket.title}

              </p>


              <Link
                to={`/dashboard/incidents/${result.nextAssignment.ticket.id}`}
                className="incident-primary"
              >

                Open Next Ticket

              </Link>

            </div>

          )}

        </div>

      )}


      {/* Incident Timeline */}
      <div className="incident-panel detail-panel">

        <h2>Incident Timeline</h2>

        {timeline.length === 0 ? (

          <p className="detail-description">

            No timeline updates available.

          </p>

        ) : (

          <div className="incident-timeline">

            {timeline.map((update, index) => (

              <div
                className="timeline-item"
                key={update.id || index}
              >

                <div className="timeline-dot">

                  <Clock size={17} />

                </div>


                <div className="timeline-content">

                  <div className="timeline-header">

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

    </div>
  );
}

export default IncidentDetails;