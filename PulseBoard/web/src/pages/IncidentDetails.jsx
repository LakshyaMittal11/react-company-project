import { useState, useEffect, useCallback } from "react";
import { useParams, Link } from "react-router-dom";

import {
  ArrowLeft,
  RefreshCw,
  Clock,
  CheckCircle,
  Send,
  AlertCircle,
  FileText,
  Activity,
  Lock,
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


  // =====================================
  // WEB AND MOBILE TICKET PERMISSIONS
  // =====================================

  const isWebTicket = Boolean(
    incident &&
    incident.createdBy != null &&
    incident.createdBy === incident.userId
  );


  const isMobileTicket = Boolean(
    incident &&
    incident.createdBy != null &&
    incident.createdBy !== incident.userId
  );


  const isServiceOwner = Boolean(
    incident &&
    user &&
    incident.userId === user.id
  );


  const isAssignedEngineer = Boolean(
    incident &&
    user &&
    incident.assignedTo === user.id
  );


  const canUpdate = Boolean(

    incident &&
    user &&
    user.role === "admin" &&
    incident.status !== "resolved" &&

    (
      (isWebTicket && isServiceOwner) ||
      isAssignedEngineer
    )

  );


  // =====================================
  // UPDATE INCIDENT STATUS
  // =====================================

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


    // Validate minimum message length

    if (message.trim().length < 5) {

      setError(
        "Update message must contain at least 5 characters"
      );

      return;

    }


    // Validate maximum message length

    if (message.trim().length > 2000) {

      setError(
        "Update message cannot exceed 2000 characters"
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


      // Refresh engineer availability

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


  // Format date for display

  const formatDate = (value, fallback = "—") => {

    if (!value) return fallback;

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return fallback;
    }

    return date.toLocaleString();

  };


  // Loading State

  if (loading) {

    return <Loader />;

  }


  // Incident Not Found

  if (!incident) {

    return (

      <div className="incident-details-page">

        <div className="incident-error" role="alert">

          <AlertCircle size={18} />

          <span>
            {error || "Incident not found"}
          </span>

        </div>

        <div className="detail-header-actions">

          <Link
            to="/dashboard/incidents"
            className="incident-secondary"
          >

            <ArrowLeft size={17} />

            Back to Incidents

          </Link>

          <button
            type="button"
            className="incident-secondary"
            onClick={fetchIncident}
          >

            <RefreshCw size={16} />

            Retry

          </button>

        </div>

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

    <div className="incident-details-page">

      {/* Page Header */}

      <header className="detail-page-header">

        <div>

          <span className="detail-page-label">

            INCIDENT MANAGEMENT / TICKET DETAILS

          </span>

          <h1>Ticket #{incident.id}</h1>

          <p>
            Incident details and resolution timeline.
          </p>

        </div>

        <div className="detail-header-actions">

          <Link
            to="/dashboard/incidents"
            className="incident-secondary"
          >

            <ArrowLeft size={16} />

            Back to Incidents

          </Link>

          <button
            type="button"
            className="incident-secondary"
            onClick={fetchIncident}
            disabled={saving}
          >

            <RefreshCw size={16} />

            Refresh

          </button>

        </div>

      </header>


      {/* Error Message */}

      {error && (

        <div className="incident-error" role="alert">

          <AlertCircle size={18} />

          <span>{error}</span>

        </div>

      )}


      {/* Success Message */}

      {success && (

        <div className="incident-success" role="status">

          <CheckCircle size={20} />

          <span>{success}</span>

        </div>

      )}


      {/* Ticket Information */}

      <section className="detail-section">

        <div className="detail-section-header">

          <div className="detail-section-title">

            <FileText size={18} />

            <h2>Ticket Information</h2>

          </div>

          <span className="detail-reference">

            #{incident.id}

          </span>

        </div>


        <div className="detail-ticket-body">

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


          {/* Ticket Source */}

          <div className="ticket-source">

            <span>Ticket Source</span>

            <span
              className={
                isMobileTicket
                  ? "source-mobile"
                  : isWebTicket
                    ? "source-web"
                    : "source-unknown"
              }
            >

              {isMobileTicket
                ? "Mobile App"
                : isWebTicket
                  ? "Web Dashboard"
                  : "Unknown"}

            </span>

          </div>


          {/* Description */}

          <div className="detail-description-block">

            <h3>Problem Description</h3>

            <p className="detail-description">

              {incident.description}

            </p>

          </div>

        </div>


        {/* Ticket Metadata */}

        <div className="detail-meta-grid">

          <div>

            <span>Service ID</span>

            <strong>#{incident.serviceId}</strong>

          </div>


          <div>

            <span>Created By</span>

            <strong>

              {incident.createdBy === user?.id
                ? "You"
                : incident.createdBy
                  ? isMobileTicket
                    ? `Mobile User #${incident.createdBy}`
                    : isWebTicket
                      ? `Engineer #${incident.createdBy}`
                      : `User #${incident.createdBy}`
                  : "Unknown"}

            </strong>

          </div>


          <div>

            <span>Assigned To</span>

            <strong>

              {incident.assignedTo === user?.id
                ? "You"
                : incident.assignedTo
                  ? `Engineer #${incident.assignedTo}`
                  : "Pending Assignment"}

            </strong>

          </div>


          <div>

            <span>Created At</span>

            <strong>

              {formatDate(incident.createdAt)}

            </strong>

          </div>


          <div>

            <span>Assigned At</span>

            <strong>

              {formatDate(
                incident.assignedAt,
                "Not assigned"
              )}

            </strong>

          </div>


          <div>

            <span>Resolved At</span>

            <strong>

              {formatDate(
                incident.resolvedAt,
                "Not resolved"
              )}

            </strong>

          </div>

        </div>

      </section>


      {/* Incident Lifecycle */}

      <section className="detail-section">

        <div className="detail-section-header">

          <div className="detail-section-title">

            <Activity size={18} />

            <h2>Incident Progress</h2>

          </div>

          <StatusBadge status={incident.status} />

        </div>


        <div className="detail-progress-body">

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

                    <CheckCircle size={19} />

                  ) : (

                    index + 1

                  )}

                </div>

                <span>{item}</span>

                <small>

                  {index < currentStep ||
                  incident.status === "resolved"
                    ? "Completed"
                    : index === currentStep
                      ? "In progress"
                      : "Pending"}

                </small>

              </div>

            ))}

          </div>

        </div>

      </section>


      {/* Update Form and Timeline Layout */}

      <div
        className={`detail-workspace ${
          canUpdate ? "" : "detail-single-column"
        }`}
      >

        {/* Update Incident Form */}

        {canUpdate && (

          <section className="detail-section">

            <div className="detail-section-header">

              <div className="detail-section-title">

                <Send size={17} />

                <h2>Update Incident</h2>

              </div>

            </div>


            <div className="detail-update-body">

              <p className="detail-section-description">

                Record the current progress or submit
                a resolution for this ticket.

              </p>


              {/* Mobile Ticket Information */}

              {isMobileTicket && (

                <div className="detail-notice">

                  <AlertCircle size={18} />

                  <p>

                    This ticket was submitted by a Mobile User.
                    Only the assigned Engineer can update
                    and resolve this ticket.

                  </p>

                </div>

              )}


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
                    rows={6}
                    minLength={5}
                    maxLength={2000}
                    disabled={saving}
                    required
                  />

                  <div className="detail-message-footer">

                    <small>
                      Minimum 5 characters
                    </small>

                    <small>
                      {message.length}/2000
                    </small>

                  </div>

                </div>


                {/* Resolution Information */}

                {status === "resolved" && (

                  <div className="detail-notice">

                    <AlertCircle size={18} />

                    <p>

                      Resolving this ticket will complete
                      its assignment and recalculate the
                      service status automatically.

                    </p>

                  </div>

                )}


                {/* Submit Button */}

                <div className="detail-form-actions">

                  <button
                    type="submit"
                    className="incident-primary"
                    disabled={saving}
                  >

                    <Send size={16} />

                    {saving
                      ? "Submitting..."
                      : status === "resolved"
                        ? "Submit Resolution"
                        : "Update Status"}

                  </button>

                </div>

              </form>

            </div>

          </section>

        )}


        {/* Incident Timeline */}

        <section className="detail-section">

          <div className="detail-section-header">

            <div className="detail-section-title">

              <Clock size={18} />

              <h2>Incident Timeline</h2>

            </div>

            <span className="detail-reference">

              {timeline.length} Updates

            </span>

          </div>


          {timeline.length === 0 ? (

            <div className="detail-timeline-empty">

              <Clock size={30} />

              <h3>No updates available</h3>

              <p>
                Incident updates will appear here.
              </p>

            </div>

          ) : (

            <div className="incident-timeline">

              {timeline.map((update, index) => (

                <div
                  className={`timeline-item ${
                    update.status === "resolved"
                      ? "timeline-resolved"
                      : ""
                  }`}
                  key={update.id || index}
                >

                  <div className="timeline-dot">

                    {update.status === "resolved" ? (

                      <CheckCircle size={16} />

                    ) : (

                      <Clock size={15} />

                    )}

                  </div>


                  <div className="timeline-content">

                    <div className="timeline-header">

                      <StatusBadge
                        status={update.status}
                      />

                      <time>

                        {formatDate(update.createdAt)}

                      </time>

                    </div>

                    <p>{update.message}</p>

                  </div>

                </div>

              ))}

            </div>

          )}

        </section>

      </div>


      {/* Resolved Ticket Message */}

      {incident.status === "resolved" && (

        <div className="detail-resolved-panel">

          <CheckCircle size={25} />

          <div>

            <h3>Ticket Resolved</h3>

            <p>

              This ticket has been resolved successfully.
              No further updates are allowed.

            </p>

          </div>

        </div>

      )}


      {/* Read Only Permission */}

      {!canUpdate &&
        incident.status !== "resolved" && (

          <div className="detail-readonly-panel">

            <Lock size={21} />

            <div>

              <h3>Read-only Access</h3>

              <p>

                {isMobileTicket
                  ? "Only the assigned Engineer can update or resolve this Mobile User ticket."
                  : "You do not have permission to update this ticket."}

              </p>

            </div>

          </div>

        )}


      {/* Automatic Recovery Result */}

      {result && (

        <section className="detail-section">

          <div className="detail-section-header">

            <div className="detail-section-title">

              <RefreshCw size={18} />

              <h2>Automatic Status Update</h2>

            </div>

          </div>


          <div className="detail-meta-grid detail-recovery-grid">

            <div>

              <span>Service Status</span>

              <StatusBadge
                status={result.service?.status}
              />

            </div>


            <div>

              <span>Assignment Status</span>

              <StatusBadge
                status={result.incident?.assignmentStatus}
              />

            </div>


            {result.recoveredUser && (

              <div>

                <span>
                  Assigned Engineer Availability
                </span>

                <StatusBadge
                  status={result.recoveredUser.availability}
                />

              </div>

            )}

          </div>


          {/* Next Pending Ticket Assignment */}

          {result.nextAssignment?.ticket && (

            <div className="next-assignment">

              <div>

                <h3>Next Pending Ticket Assigned</h3>

                <p>

                  Ticket #{result.nextAssignment.ticket.id}

                  {" — "}

                  {result.nextAssignment.ticket.title}

                </p>

              </div>

              <Link
                to={`/dashboard/incidents/${result.nextAssignment.ticket.id}`}
                className="incident-primary"
              >

                Open Next Ticket

              </Link>

            </div>

          )}

        </section>

      )}

    </div>

  );

}

export default IncidentDetails;