import { useState, useEffect } from "react";

import {
  Server,
  Plus,
  Pencil,
  Archive,
  RefreshCw,
  RotateCcw,
  X,
} from "lucide-react";

import api from "../api/axios";
import Loader from "../components/Loader";
import StatusBadge from "../components/StatusBadge";

import "../styles/services.css";


const initialForm = {
  name: "",
  description: "",
  status: "operational",
};


function Services() {

  const [services, setServices] = useState([]);
  const [archivedServices, setArchivedServices] = useState([]);

  const [formData, setFormData] = useState(initialForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [originalStatus, setOriginalStatus] = useState(null);


  // Fetch active and archived services

  const fetchServices = async () => {

    try {

      setLoading(true);
      setError("");

      const [activeResponse, archivedResponse] =
        await Promise.all([
          api.get("/services"),
          api.get("/services/archived"),
        ]);

      setServices(
        activeResponse.data.services || []
      );

      setArchivedServices(
        archivedResponse.data.services || []
      );

    } catch (err) {

      setError(
        err.response?.data?.error?.message ||
        "Failed to fetch services"
      );

    } finally {

      setLoading(false);

    }

  };


  // Load services when page opens

  useEffect(() => {

    const controller = new AbortController();

    Promise.all([
      api.get("/services", {
        signal: controller.signal,
      }),

      api.get("/services/archived", {
        signal: controller.signal,
      }),
    ])

      .then(([activeResponse, archivedResponse]) => {

        if (controller.signal.aborted) return;

        setServices(
          activeResponse.data.services || []
        );

        setArchivedServices(
          archivedResponse.data.services || []
        );

      })

      .catch((err) => {

        if (controller.signal.aborted) return;

        setError(
          err.response?.data?.error?.message ||
          "Failed to fetch services"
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


  // Handle input changes

  const handleChange = (e) => {

    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");

  };


  // Open create form

  const handleAdd = () => {

    setFormData(initialForm);

    setEditingId(null);

    setOriginalStatus(null);

    setError("");

    setSuccess("");

    setShowForm(true);

  };


  // Open edit form

  const handleEdit = (service) => {

    setEditingId(service.id);

    setOriginalStatus(service.status);

    setFormData({
      name: service.name,
      description: service.description || "",
      status: service.status,
    });

    setError("");

    setSuccess("");

    setShowForm(true);

  };


  // Close form

  const handleClose = () => {

    setShowForm(false);

    setEditingId(null);

    setOriginalStatus(null);

    setFormData(initialForm);

    setError("");

  };


  // Create or update service

  const handleSubmit = async (e) => {

    e.preventDefault();

    setError("");
    setSuccess("");


    // Validate service name

    if (formData.name.trim().length < 2) {

      setError(
        "Service name must contain at least 2 characters"
      );

      return;

    }


    try {

      setSaving(true);

      const payload = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        status: formData.status,
      };


      // Update existing service

      if (editingId !== null) {


        // Do not overwrite unchanged automatic status

        if (formData.status === originalStatus) {

          delete payload.status;

        }

        await api.patch(
          `/services/${editingId}`,
          payload
        );

        setSuccess(
          "Service updated successfully"
        );

      } else {


        // Create new service

        await api.post("/services", payload);

        setSuccess(
          "Service created successfully"
        );

      }


      // Close modal

      handleClose();


      // Refresh service list

      await fetchServices();

    } catch (err) {

      setError(
        err.response?.data?.error?.message ||
        "Failed to save service"
      );

    } finally {

      setSaving(false);

    }

  };


  // Archive service

  const handleArchive = async (service) => {

    const confirmed = window.confirm(
      `Are you sure you want to archive "${service.name}"?`
    );

    if (!confirmed) return;


    try {

      setSaving(true);

      setError("");

      setSuccess("");

      await api.delete(
        `/services/${service.id}`
      );

      setSuccess(
        "Service archived successfully"
      );


      // Refresh service list

      await fetchServices();

    } catch (err) {

      setError(
        err.response?.data?.error?.message ||
        "Failed to archive service"
      );

    } finally {

      setSaving(false);

    }

  };


  // Restore archived service

  const handleRestore = async (service) => {

    const confirmed = window.confirm(
      `Are you sure you want to restore "${service.name}"?`
    );

    if (!confirmed) return;


    try {

      setSaving(true);

      setError("");

      setSuccess("");

      await api.patch(
        `/services/${service.id}/restore`
      );

      setSuccess(
        "Service restored successfully"
      );


      // Refresh service list

      await fetchServices();

    } catch (err) {

      setError(
        err.response?.data?.error?.message ||
        "Failed to restore service"
      );

    } finally {

      setSaving(false);

    }

  };


  // Combine active and archived services

  const allServices = [
    ...services,
    ...archivedServices,
  ];


  // Service Summary Counts
  // Only non-archived services are counted

  const operationalCount = services.filter(
    (service) => service.status === "operational"
  ).length;

  const degradedCount = services.filter(
    (service) => service.status === "degraded"
  ).length;

  const outageCount = services.filter(
    (service) => service.status === "outage"
  ).length;


  return (
    <div className="services-page">

      {/* Page Header */}

      <div className="services-header">

        <div>

          <span className="services-page-label">

            SERVICE MANAGEMENT

          </span>

          <h1>Services</h1>

          <p>
            Manage and monitor your services.
          </p>

        </div>


        <div className="services-actions">

          <button
            type="button"
            className="services-refresh"
            onClick={fetchServices}
            disabled={loading || saving}
          >

            <RefreshCw size={16} />

            Refresh

          </button>


          <button
            type="button"
            className="services-primary"
            onClick={handleAdd}
            disabled={saving || loading}
          >

            <Plus size={18} />

            Add Service

          </button>

        </div>

      </div>


      {/* Error Message */}

      {error && !showForm && (

        <div className="services-error" role="alert">

          {error}

        </div>

      )}


      {/* Success Message */}

      {success && (

        <div className="services-success" role="status">

          {success}

        </div>

      )}


      {/* Loading State */}

      {loading ? (

        <Loader />

      ) : (

        <>

          {/* Service Summary */}

          <section className="services-summary">

            <div className="services-summary-item">

              <span>Total Services</span>

              <strong className="service-total-number">

                {services.length}

              </strong>

            </div>


            <div className="services-summary-item">

              <span>

                <i className="service-status-dot operational" />

                Operational

              </span>

              <strong className="service-operational-number">

                {operationalCount}

              </strong>

            </div>


            <div className="services-summary-item">

              <span>

                <i className="service-status-dot degraded" />

                Degraded

              </span>

              <strong className="service-degraded-number">

                {degradedCount}

              </strong>

            </div>


            <div className="services-summary-item">

              <span>

                <i className="service-status-dot outage" />

                Outage

              </span>

              <strong className="service-outage-number">

                {outageCount}

              </strong>

            </div>

          </section>


          {/* Services Table */}

          <section className="services-panel">

            <div className="services-panel-header">

              <div>

                <h2>All Services</h2>

                <p>Your monitored and archived services</p>

              </div>

              <span>

                {allServices.length} Services

              </span>

            </div>


            {/* Empty State */}

            {allServices.length === 0 ? (

              <div className="services-empty">

                <Server size={32} />

                <h3>No services found</h3>

                <p>
                  Create your first service to get started.
                </p>

                <button
                  type="button"
                  className="services-primary"
                  onClick={handleAdd}
                  disabled={saving}
                >

                  <Plus size={16} />

                  Add Service

                </button>

              </div>

            ) : (

              <div className="services-table-wrapper">

                <table className="services-table">

                  <thead>

                    <tr>

                      <th>Service Name</th>

                      <th>Status</th>

                      <th>Last Updated</th>

                      <th>Actions</th>

                    </tr>

                  </thead>


                  <tbody>

                    {allServices.map((service) => (

                      <tr
                        key={service.id}
                        className={
                          service.archived
                            ? "service-archived-row"
                            : ""
                        }
                      >

                        {/* Service Name and Description */}

                        <td>

                          <div className="service-name">

                            <div className="service-icon">

                              <Server size={18} />

                            </div>

                            <div className="service-info">

                              <strong>

                                {service.name}

                              </strong>

                              <p>

                                {service.description ||
                                  "No description"}

                              </p>

                            </div>

                          </div>

                        </td>


                        {/* Service Status */}

                        <td>

                          {service.archived ? (

                            <span className="service-archived-badge">

                              <Archive size={13} />

                              Archived

                            </span>

                          ) : (

                            <StatusBadge
                              status={service.status}
                            />

                          )}

                        </td>


                        {/* Last Updated */}

                        <td>

                          <div className="service-updated">

                            {service.updatedAt ? (

                              <>

                                <span>

                                  {new Date(
                                    service.updatedAt
                                  ).toLocaleDateString()}

                                </span>

                                <small>

                                  {new Date(
                                    service.updatedAt
                                  ).toLocaleTimeString()}

                                </small>

                              </>

                            ) : (

                              "—"

                            )}

                          </div>

                        </td>


                        {/* Actions */}

                        <td>

                          <div className="service-row-actions">

                            {service.archived ? (

                              <button
                                type="button"
                                className="service-restore"
                                onClick={() =>
                                  handleRestore(service)
                                }
                                title="Restore Service"
                                aria-label={`Restore ${service.name}`}
                                disabled={saving}
                              >

                                <RotateCcw size={15} />

                                Restore

                              </button>

                            ) : (

                              <>

                                <button
                                  type="button"
                                  className="service-edit"
                                  onClick={() =>
                                    handleEdit(service)
                                  }
                                  title="Edit Service"
                                  aria-label={`Edit ${service.name}`}
                                  disabled={saving}
                                >

                                  <Pencil size={15} />

                                  Edit

                                </button>


                                <button
                                  type="button"
                                  className="service-archive"
                                  onClick={() =>
                                    handleArchive(service)
                                  }
                                  title="Archive Service"
                                  aria-label={`Archive ${service.name}`}
                                  disabled={saving}
                                >

                                  <Archive size={15} />

                                  Archive

                                </button>

                              </>

                            )}

                          </div>

                        </td>

                      </tr>

                    ))}

                  </tbody>

                </table>

              </div>

            )}

          </section>

        </>

      )}


      {/* Create / Edit Modal */}

      {showForm && (

        <div className="service-modal-overlay">

          <div
            className="service-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="service-modal-title"
          >

            {/* Modal Header */}

            <div className="service-modal-header">

              <div>

                <h2 id="service-modal-title">

                  {editingId !== null
                    ? "Edit Service"
                    : "Create Service"}

                </h2>

                <p>

                  {editingId !== null
                    ? "Update your service information."
                    : "Add a service to your monitoring workspace."}

                </p>

              </div>


              <button
                type="button"
                onClick={handleClose}
                disabled={saving}
                aria-label="Close"
              >

                <X size={21} />

              </button>

            </div>


            {/* Service Form */}

            <form
              className="service-modal-form"
              onSubmit={handleSubmit}
            >

              {error && (

                <div className="services-error" role="alert">

                  {error}

                </div>

              )}


              {/* Service Name */}

              <div className="service-form-group">

                <label htmlFor="service-name">

                  Service Name

                  <span className="service-required">*</span>

                </label>

                <input
                  id="service-name"
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Payment API"
                  minLength={2}
                  maxLength={150}
                  disabled={saving}
                  required
                />

              </div>


              {/* Service Description */}

              <div className="service-form-group">

                <label htmlFor="service-description">

                  Description

                  <span className="service-optional">
                    Optional
                  </span>

                </label>

                <textarea
                  id="service-description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Describe your service"
                  rows={4}
                  maxLength={1000}
                  disabled={saving}
                />

              </div>


              {/* Service Status */}

              <div className="service-form-group">

                <label htmlFor="service-status">

                  Status

                </label>

                <select
                  id="service-status"
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  disabled={saving}
                >

                  <option value="operational">

                    Operational

                  </option>

                  <option value="degraded">

                    Degraded

                  </option>

                  <option value="outage">

                    Outage

                  </option>

                </select>

                <small className="service-form-hint">

                  Service status is automatically updated
                  based on active incidents.

                </small>

              </div>


              {/* Modal Actions */}

              <div className="service-modal-actions">

                <button
                  type="button"
                  className="services-refresh"
                  onClick={handleClose}
                  disabled={saving}
                >

                  Cancel

                </button>


                <button
                  type="submit"
                  className="services-primary"
                  disabled={saving}
                >

                  {saving
                    ? "Saving..."
                    : editingId !== null
                    ? "Update Service"
                    : "Create Service"}

                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  );
}

export default Services;