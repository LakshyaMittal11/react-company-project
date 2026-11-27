import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  PlusCircle,
  CheckCircle,
  ArrowLeft,
} from "lucide-react";

import api from "../api/axios";
import Loader from "../components/Loader";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../context/AuthContext";

import "../styles/incidents.css";

const initialForm = {
  serviceId: "",
  title: "",
  description: "",
  severity: "minor",
};

function CreateIncident() {
  const { refreshUser } = useAuth();

  const [services, setServices] = useState([]);
  const [formData, setFormData] = useState(initialForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  // Fetch user's services
  useEffect(() => {
    const fetchServices = async () => {
      try {
        const response = await api.get("/services");

        setServices(response.data.services || []);
      } catch (err) {
        setError(
          err.response?.data?.error?.message ||
            "Failed to load services"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchServices();
  }, []);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
    setResult(null);
  };

  // Create incident
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setResult(null);

    if (!formData.serviceId) {
      setError("Please select a service");
      return;
    }

    if (formData.title.trim().length < 3) {
      setError("Title must contain at least 3 characters");
      return;
    }

    if (formData.description.trim().length < 5) {
      setError(
        "Description must contain at least 5 characters"
      );
      return;
    }

    try {
      setSaving(true);

      const payload = {
        serviceId: Number(formData.serviceId),
        title: formData.title.trim(),
        description: formData.description.trim(),
        severity: formData.severity,
      };

      const response = await api.post(
        "/incidents",
        payload
      );

      setResult(response.data);
      setFormData(initialForm);

      // Refresh user availability
      try {
        await refreshUser();
      } catch (err) {
        console.error("Profile refresh failed", err);
      }

    } catch (err) {
      setError(
        err.response?.data?.error?.message ||
          "Failed to create ticket"
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="incidents-page">

      {/* Page Header */}
      <div className="incidents-header">
        <div>
          <h1>Create Ticket</h1>
          <p>
            Report a problem with one of your services.
          </p>
        </div>

        <Link
          to="/dashboard/incidents"
          className="incident-secondary"
        >
          <ArrowLeft size={17} />
          All Incidents
        </Link>
      </div>

      {/* Error Message */}
      {error && (
        <div className="incident-error">
          {error}
        </div>
      )}

      {/* Ticket Creation Result */}
      {result && (
        <div className="ticket-result">

          <div className="ticket-result-heading">
            <CheckCircle size={24} />

            <h3>{result.message}</h3>
          </div>

          <div className="ticket-result-details">

            <p>
              <strong>Ticket ID:</strong>{" "}
              #{result.incident.id}
            </p>

            <p>
              <strong>Title:</strong>{" "}
              {result.incident.title}
            </p>

            <p>
              <strong>Assigned To:</strong>{" "}
              {result.assignedUser?.name ||
                "Waiting for available user"}
            </p>

            <p>
              <strong>Assignment:</strong>{" "}
              <StatusBadge
                status={result.incident.assignmentStatus}
              />
            </p>

            <p>
              <strong>Incident Status:</strong>{" "}
              <StatusBadge
                status={result.incident.status}
              />
            </p>

            <p>
              <strong>Service Status:</strong>{" "}
              <StatusBadge
                status={result.service?.status}
              />
            </p>

          </div>

          <Link
            to={`/dashboard/incidents/${result.incident.id}`}
            className="incident-primary"
          >
            View Ticket
          </Link>

        </div>
      )}

      {/* No Services */}
      {services.length === 0 && !error ? (
        <div className="incident-panel incident-empty">

          <AlertCircle size={45} />

          <h3>No services available</h3>

          <p>
            Create a service before reporting an incident.
          </p>

          <Link
            to="/dashboard/services"
            className="incident-primary"
          >
            Create Service
          </Link>

        </div>
      ) : (
        <div className="incident-panel create-incident-panel">

          <h2>Incident Information</h2>

          <form onSubmit={handleSubmit}>

            {/* Select Service */}
            <div className="incident-form-group">
              <label htmlFor="serviceId">
                Select Service
              </label>

              <select
                id="serviceId"
                name="serviceId"
                value={formData.serviceId}
                onChange={handleChange}
                required
              >
                <option value="">
                  Choose a service
                </option>

                {services.map((service) => (
                  <option
                    key={service.id}
                    value={service.id}
                  >
                    {service.name} ({service.status})
                  </option>
                ))}

              </select>
            </div>

            {/* Title */}
            <div className="incident-form-group">
              <label htmlFor="title">
                Incident Title
              </label>

              <input
                id="title"
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g. Payment API not working"
                minLength={3}
                maxLength={200}
                required
              />
            </div>

            {/* Description */}
            <div className="incident-form-group">
              <label htmlFor="description">
                Description
              </label>

              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe the problem..."
                rows={5}
                minLength={5}
                maxLength={2000}
                required
              />
            </div>

            {/* Severity */}
            <div className="incident-form-group">
              <label htmlFor="severity">
                Severity
              </label>

              <select
                id="severity"
                name="severity"
                value={formData.severity}
                onChange={handleChange}
              >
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

            {/* Assignment Information */}
            <div className="incident-info">

              <AlertCircle size={20} />

              <p>
                This ticket will be automatically assigned
                to an available user. If all users are busy,
                it will be added to the pending queue.
              </p>

            </div>

            <div className="incident-form-actions">

              <Link
                to="/dashboard/incidents"
                className="incident-secondary"
              >
                Cancel
              </Link>

              <button
                type="submit"
                className="incident-primary"
                disabled={saving || services.length === 0}
              >
                <PlusCircle size={18} />

                {saving
                  ? "Creating Ticket..."
                  : "Create Ticket"}
              </button>

            </div>

          </form>

        </div>
      )}

    </div>
  );
}

export default CreateIncident;