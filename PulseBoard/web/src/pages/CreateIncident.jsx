import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

import {
  AlertCircle,
  PlusCircle,
  CheckCircle,
  ArrowLeft,
  UserCheck,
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


const severityOptions = [
  {
    value: "minor",
    label: "Minor",
    description: "Limited service disruption.",
  },
  {
    value: "major",
    label: "Major",
    description: "Significant service disruption.",
  },
  {
    value: "critical",
    label: "Critical",
    description: "Severe service disruption.",
  },
];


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

      setError(
        "Title must contain at least 3 characters"
      );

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

    <div className="create-ticket-page">

      {/* Page Header */}

      <div className="create-ticket-header">

        <div>

          <span className="create-ticket-label">

            INCIDENT MANAGEMENT

          </span>

          <h1>Create Ticket</h1>

          <p>
            Report a problem with one of your services.
          </p>

        </div>


        <Link
          to="/dashboard/incidents"
          className="create-ticket-secondary"
        >

          <ArrowLeft size={16} />

          All Incidents

        </Link>

      </div>


      {/* Error Message */}

      {error && (

        <div
          className="create-ticket-error"
          role="alert"
        >

          <AlertCircle size={18} />

          <span>{error}</span>

        </div>

      )}


      {/* Ticket Creation Result */}

      {result && (

        <section className="create-ticket-result">

          <div className="create-result-heading">

            <CheckCircle size={24} />

            <div>

              <h3>{result.message}</h3>

              <p>
                Your ticket has been submitted successfully.
              </p>

            </div>

          </div>


          <div className="create-result-details">

            <div className="create-result-row">

              <span>Ticket ID</span>

              <strong>#{result.incident.id}</strong>

            </div>


            <div className="create-result-row">

              <span>Title</span>

              <strong>{result.incident.title}</strong>

            </div>


            <div className="create-result-row">

              <span>Assigned To</span>

              <strong>

                {result.assignedUser?.name ||
                  "Waiting for available user"}

              </strong>

            </div>


            <div className="create-result-row">

              <span>Assignment</span>

              <StatusBadge
                status={result.incident.assignmentStatus}
              />

            </div>


            <div className="create-result-row">

              <span>Incident Status</span>

              <StatusBadge
                status={result.incident.status}
              />

            </div>


            <div className="create-result-row">

              <span>Service Status</span>

              <StatusBadge
                status={result.service?.status}
              />

            </div>

          </div>


          <div className="create-result-footer">

            <Link
              to={`/dashboard/incidents/${result.incident.id}`}
              className="create-ticket-primary"
            >

              View Ticket

            </Link>

          </div>

        </section>

      )}


      {/* No Services */}

      {services.length === 0 && !error ? (

        <div className="create-ticket-empty">

          <AlertCircle size={32} />

          <h3>No services available</h3>

          <p>
            Create a service before reporting an incident.
          </p>

          <Link
            to="/dashboard/services"
            className="create-ticket-primary"
          >

            <PlusCircle size={16} />

            Create Service

          </Link>

        </div>

      ) : (

        <div className="create-ticket-layout">

          {/* Left Side - Ticket Form */}

          <section className="create-ticket-panel">

            <div className="create-panel-heading">

              <h2>Incident Details</h2>

              <p>
                Enter the information about the incident.
              </p>

            </div>


            <form
              className="create-ticket-form"
              onSubmit={handleSubmit}
            >

              {/* Select Service */}

              <div className="create-form-group">

                <label htmlFor="serviceId">

                  Affected Service

                  <span className="create-required">*</span>

                </label>


                <select
                  id="serviceId"
                  name="serviceId"
                  value={formData.serviceId}
                  onChange={handleChange}
                  disabled={saving}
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

                <small className="create-form-hint">

                  Select the service affected by this incident.

                </small>

              </div>


              {/* Incident Title */}

              <div className="create-form-group">

                <label htmlFor="title">

                  Incident Title

                  <span className="create-required">*</span>

                </label>


                <input
                  id="title"
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="e.g. Payment API not responding"
                  minLength={3}
                  maxLength={200}
                  disabled={saving}
                  required
                />

              </div>


              {/* Description */}

              <div className="create-form-group">

                <label htmlFor="description">

                  Description

                  <span className="create-required">*</span>

                </label>


                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Describe the problem..."
                  rows={6}
                  minLength={5}
                  maxLength={2000}
                  disabled={saving}
                  required
                />


                <div className="create-description-footer">

                  <small>
                    Provide relevant details about the issue.
                  </small>

                  <small>
                    {formData.description.length}/2000
                  </small>

                </div>

              </div>


              {/* Severity */}

              <fieldset className="create-form-group create-severity-fieldset">

                <legend>

                  Severity

                  <span className="create-required">*</span>

                </legend>


                <div className="create-severity-options">

                  {severityOptions.map((option) => (

                    <label
                      key={option.value}
                      className={`create-severity-option ${
                        option.value
                      } ${
                        formData.severity === option.value
                          ? "selected"
                          : ""
                      }`}
                    >

                      <input
                        type="radio"
                        name="severity"
                        value={option.value}
                        checked={
                          formData.severity === option.value
                        }
                        onChange={handleChange}
                        disabled={saving}
                        required
                      />


                      <span className="create-severity-dot" />

                      <span>{option.label}</span>

                    </label>

                  ))}

                </div>

              </fieldset>


              {/* Form Actions */}

              <div className="create-ticket-actions">

                <Link
                  to="/dashboard/incidents"
                  className="create-ticket-secondary"
                >

                  Cancel

                </Link>


                <button
                  type="submit"
                  className="create-ticket-primary"
                  disabled={
                    saving || services.length === 0
                  }
                >

                  <PlusCircle size={17} />

                  {saving
                    ? "Creating Ticket..."
                    : "Create Ticket"}

                </button>

              </div>

            </form>

          </section>


          {/* Right Side - Information */}

          <aside className="create-ticket-sidebar">

            {/* Severity Guide */}

            <section className="create-guide-panel">

              <div className="create-panel-heading">

                <h2>Severity Guide</h2>

                <p>
                  Choose the appropriate severity level.
                </p>

              </div>


              <div className="create-guide-content">

                {severityOptions.map((option) => (

                  <div
                    key={option.value}
                    className={`create-guide-item ${option.value}`}
                  >

                    <div className="create-guide-title">

                      <span className="create-severity-dot" />

                      <strong>{option.label}</strong>

                    </div>


                    <p>{option.description}</p>

                  </div>

                ))}

              </div>

            </section>


            {/* Automatic Assignment Information */}

            <section className="create-assignment-panel">

              <div className="create-assignment-heading">

                <UserCheck size={20} />

                <h3>Ticket Assignment</h3>

              </div>


              <p>

                This ticket will be automatically assigned
                to an available engineer.

              </p>


              <p>

                If all engineers are busy, it will be added
                to the pending queue.

              </p>

            </section>

          </aside>

        </div>

      )}

    </div>

  );

}

export default CreateIncident;