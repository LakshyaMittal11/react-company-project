import { useState, useEffect } from "react";

import {
  Server,
  Plus,
  Pencil,
  Archive,
  RefreshCw,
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
  const [formData, setFormData] = useState(initialForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [originalStatus, setOriginalStatus] = useState(null);


  // Fetch all services for manual refresh
  const fetchServices = async () => {

    try {

      setLoading(true);
      setError("");

      const response = await api.get("/services");

      setServices(response.data.services || []);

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

    api.get("/services", {
      signal: controller.signal,
    })
      .then((response) => {

        if (controller.signal.aborted) return;

        setServices(response.data.services || []);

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


  return (
    <div className="services-page">

      {/* Page Header */}
      <div className="services-header">

        <div>

          <h1>Services</h1>

          <p>
            Manage and monitor your services.
          </p>

        </div>


        <div className="services-actions">

          {/* Refresh Button */}
          <button
            className="services-refresh"
            onClick={fetchServices}
            disabled={loading || saving}
          >

            <RefreshCw size={17} />

            Refresh

          </button>


          {/* Add Service Button */}
          <button
            className="services-primary"
            onClick={handleAdd}
            disabled={saving || loading}
          >

            <Plus size={19} />

            Add Service

          </button>

        </div>

      </div>


      {/* Error Message */}
      {error && !showForm && (

        <div className="services-error">

          {error}

        </div>

      )}


      {/* Success Message */}
      {success && (

        <div className="services-success">

          {success}

        </div>

      )}


      {/* Services List */}
      {loading ? (

        <Loader />

      ) : (

        <div className="services-panel">

          <div className="services-panel-header">

            <h2>All Services</h2>

            <span>

              {services.length} Services

            </span>

          </div>


          {/* Empty Services */}
          {services.length === 0 ? (

            <div className="services-empty">

              <Server size={45} />

              <h3>No services found</h3>

              <p>
                Create your first service to get started.
              </p>

              <button
                className="services-primary"
                onClick={handleAdd}
                disabled={saving}
              >

                <Plus size={18} />

                Add Service

              </button>

            </div>

          ) : (

            <div className="services-table-wrapper">

              <table className="services-table">

                <thead>

                  <tr>

                    <th>Service Name</th>
                    <th>Description</th>
                    <th>Status</th>
                    <th>Last Updated</th>
                    <th>Actions</th>

                  </tr>

                </thead>


                <tbody>

                  {services.map((service) => (

                    <tr key={service.id}>

                      {/* Service Name */}
                      <td>

                        <div className="service-name">

                          <Server size={20} />

                          <strong>

                            {service.name}

                          </strong>

                        </div>

                      </td>


                      {/* Description */}
                      <td>

                        {service.description || "—"}

                      </td>


                      {/* Service Status */}
                      <td>

                        <StatusBadge
                          status={service.status}
                        />

                      </td>


                      {/* Last Updated */}
                      <td>

                        {new Date(
                          service.updatedAt
                        ).toLocaleString()}

                      </td>


                      {/* Actions */}
                      <td>

                        <div className="service-row-actions">

                          {/* Edit Service */}
                          <button
                            className="service-edit"
                            onClick={() =>
                              handleEdit(service)
                            }
                            title="Edit Service"
                            aria-label={`Edit ${service.name}`}
                            disabled={saving}
                          >

                            <Pencil size={17} />

                          </button>


                          {/* Archive Service */}
                          <button
                            className="service-archive"
                            onClick={() =>
                              handleArchive(service)
                            }
                            title="Archive Service"
                            aria-label={`Archive ${service.name}`}
                            disabled={saving}
                          >

                            <Archive size={17} />

                          </button>

                        </div>

                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          )}

        </div>

      )}


      {/* Create / Edit Modal */}
      {showForm && (

        <div className="service-modal-overlay">

          <div className="service-modal">

            {/* Modal Header */}
            <div className="service-modal-header">

              <h2>

                {editingId !== null
                  ? "Edit Service"
                  : "Create Service"}

              </h2>


              <button
                onClick={handleClose}
                disabled={saving}
                aria-label="Close"
              >

                <X size={23} />

              </button>

            </div>


            {/* Form Error */}
            {error && (

              <div className="services-error">

                {error}

              </div>

            )}


            {/* Service Form */}
            <form onSubmit={handleSubmit}>

              {/* Service Name */}
              <div className="service-form-group">

                <label>Service Name</label>

                <input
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

                <label>Description</label>

                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Enter service description"
                  rows={4}
                  maxLength={1000}
                  disabled={saving}
                />

              </div>


              {/* Service Status */}
              <div className="service-form-group">

                <label>Status</label>

                <select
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

              </div>


              {/* Modal Actions */}
              <div className="service-modal-actions">

                {/* Cancel Button */}
                <button
                  type="button"
                  className="services-refresh"
                  onClick={handleClose}
                  disabled={saving}
                >

                  Cancel

                </button>


                {/* Submit Button */}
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