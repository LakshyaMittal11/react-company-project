import React, { useState, useEffect } from "react";

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import api from "../api/axios";

import Button from "../components/Button";
import Loader from "../components/Loader";
import ErrorMessage from "../components/ErrorMessage";
import EmptyState from "../components/EmptyState";

const severityOptions = [
  {
    value: "minor",
    label: "Minor",
    color: "#27834d",
    background: "#eef7f0",
  },
  {
    value: "major",
    label: "Major",
    color: "#c28a26",
    background: "#fbf6eb",
  },
  {
    value: "critical",
    label: "Critical",
    color: "#bf4444",
    background: "#fdf0f0",
  },
];

const statusColors = {
  operational: "#27834d",
  degraded: "#c28a26",
  outage: "#bf4444",
};

export default function CreateTicketScreen({ navigation }) {
  const [services, setServices] = useState([]);
  const [servicesLoading, setServicesLoading] = useState(true);
  const [servicesError, setServicesError] = useState("");

  const [serviceId, setServiceId] = useState(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [severity, setSeverity] = useState("minor");

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  // Fetch available services
  useEffect(() => {
    const controller = new AbortController();

    async function fetchServices() {
      try {
        setServicesLoading(true);
        setServicesError("");

        const response = await api.get("/mobile/services", {
          signal: controller.signal,
        });

        if (controller.signal.aborted) return;

        const availableServices = response.data.services || [];

        setServices(availableServices);

        setServiceId((currentId) => {
          const exists = availableServices.some(
            (service) => service.id === currentId
          );

          return exists ? currentId : null;
        });
      } catch (err) {
        if (controller.signal.aborted) return;

        setServicesError(
          err.response?.data?.error?.message ||
            err.message ||
            "Failed to fetch services."
        );
      } finally {
        if (!controller.signal.aborted) {
          setServicesLoading(false);
        }
      }
    }

    fetchServices();

    return () => controller.abort();
  }, [reloadKey]);

  // Form validation and ticket submission
  async function handleSubmit() {
    if (submitting || submitted) return;

    setError("");

    if (!serviceId) {
      setError("Please select a service.");
      return;
    }

    const selectedService = services.find(
      (service) => service.id === serviceId
    );

    if (!selectedService) {
      setError("Selected service is unavailable.");
      return;
    }

    if (title.trim().length < 3) {
      setError("Title must contain at least 3 characters.");
      return;
    }

    if (title.trim().length > 200) {
      setError("Title cannot exceed 200 characters.");
      return;
    }

    if (description.trim().length < 5) {
      setError("Description must contain at least 5 characters.");
      return;
    }

    if (description.trim().length > 2000) {
      setError("Description cannot exceed 2000 characters.");
      return;
    }

    if (!["minor", "major", "critical"].includes(severity)) {
      setError("Please select a valid severity.");
      return;
    }

    try {
      setSubmitting(true);

      const response = await api.post("/mobile/tickets", {
        serviceId: Number(serviceId),
        title: title.trim(),
        description: description.trim(),
        severity,
      });

      const ticket = response.data.incident;

      setSubmitted(true);

      const assignmentMessage =
        ticket?.assignmentStatus === "assigned"
          ? "Your ticket has been assigned to an engineer."
          : "Your ticket is waiting for an available engineer.";

      Alert.alert(
        "Ticket Generated Successfully",
        `Ticket #${ticket.id}\n\n${assignmentMessage}`,
        [
          {
            text: "View Ticket",
            onPress: () => {
              navigation.replace("TicketDetails", {
                id: ticket.id,
              });
            },
          },
          {
            text: "Go to Home",
            onPress: () => navigation.popToTop(),
          },
        ],
        {
          cancelable: false,
        }
      );
    } catch (err) {
      setError(
        err.response?.data?.error?.message ||
          err.message ||
          "Failed to generate ticket."
      );
    } finally {
      setSubmitting(false);
    }
  }

  const isFormDisabled = submitting || submitted;

  const isSubmitDisabled =
    submitting ||
    submitted ||
    servicesLoading ||
    Boolean(servicesError) ||
    services.length === 0;

  const selectedService = services.find(
    (service) => service.id === serviceId
  );

  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={["left", "right", "bottom"]}
    >
      <KeyboardAvoidingView
        style={styles.container}
        behavior={
          Platform.OS === "ios" ? "padding" : undefined
        }
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Page Heading */}

          <View style={styles.pageHeading}>
            <Text style={styles.sectionLabel}>
              CUSTOMER SUPPORT
            </Text>

            <Text style={styles.title}>
              Report an Issue
            </Text>

            <Text style={styles.subtitle}>
              Submit a support ticket for the
              service you are experiencing issues with.
            </Text>
          </View>

          {/* Reusable Error Component */}

          <ErrorMessage
            message={error}
            title="Unable to submit ticket"
            style={styles.errorBox}
            titleStyle={styles.errorHeading}
            textStyle={styles.errorText}
          />

          {/* Section 1: Service Selection */}

          <View style={styles.formPanel}>
            <View style={styles.panelHeader}>
              <View style={styles.sectionNumber}>
                <Text style={styles.numberText}>01</Text>
              </View>

              <View style={styles.panelHeadingInfo}>
                <Text style={styles.panelTitle}>
                  Affected Service
                </Text>

                <Text style={styles.panelSubtitle}>
                  Select the service having an issue.
                </Text>
              </View>
            </View>

            <View style={styles.panelBody}>
              <View style={styles.labelRow}>
                <Text style={styles.label}>
                  Select Service *
                </Text>

                {!servicesLoading && !servicesError && (
                  <Text style={styles.serviceCount}>
                    {services.length} available
                  </Text>
                )}
              </View>

              {servicesLoading ? (
                <Loader
                  message="Loading services..."
                  color="#34495e"
                  size="large"
                  containerStyle={styles.loadingBox}
                  textStyle={styles.loadingText}
                />
              ) : servicesError ? (
                <ErrorMessage
                  message={servicesError}
                  onRetry={() =>
                    setReloadKey((previous) => previous + 1)
                  }
                  retryText="Try Again"
                  style={styles.errorBox}
                  textStyle={styles.errorText}
                  retryStyle={styles.retryText}
                />
              ) : services.length === 0 ? (
                <EmptyState
                  title="No services available"
                  message="Please try again later."
                  buttonText="Refresh Services"
                  onPress={() =>
                    setReloadKey((previous) => previous + 1)
                  }
                  style={styles.emptyBox}
                  titleStyle={styles.emptyTitle}
                  messageStyle={styles.emptyText}
                  buttonTextStyle={styles.refreshText}
                />
              ) : (
                <View style={styles.servicesContainer}>
                  {services.map((service) => {
                    const isSelected =
                      serviceId === service.id;

                    return (
                      <TouchableOpacity
                        key={service.id}
                        style={[
                          styles.serviceCard,
                          isSelected && styles.selectedService,
                        ]}
                        onPress={() => setServiceId(service.id)}
                        disabled={isFormDisabled}
                        activeOpacity={0.8}
                        accessibilityRole="radio"
                        accessibilityState={{
                          checked: isSelected,
                          disabled: isFormDisabled,
                        }}
                      >
                        <View
                          style={[
                            styles.radio,
                            isSelected && styles.selectedRadio,
                          ]}
                        >
                          {isSelected ? (
                            <View style={styles.radioInner} />
                          ) : null}
                        </View>

                        <View style={styles.serviceInfo}>
                          <Text style={styles.serviceName}>
                            {service.name}
                          </Text>

                          <View style={styles.statusRow}>
                            <View
                              style={[
                                styles.statusDot,
                                {
                                  backgroundColor:
                                    statusColors[service.status] ||
                                    "#68737e",
                                },
                              ]}
                            />

                            <Text
                              style={[
                                styles.serviceStatus,
                                {
                                  color:
                                    statusColors[service.status] ||
                                    "#68737e",
                                },
                              ]}
                            >
                              {service.status}
                            </Text>
                          </View>
                        </View>

                        {isSelected ? (
                          <Text style={styles.selectedText}>
                            Selected
                          </Text>
                        ) : null}
                      </TouchableOpacity>
                    );
                  })}
                </View>
              )}

              {selectedService &&
              !servicesLoading &&
              !servicesError ? (
                <View style={styles.selectionInfo}>
                  <Text style={styles.selectionLabel}>
                    Selected service
                  </Text>

                  <Text style={styles.selectionValue}>
                    {selectedService.name}
                  </Text>
                </View>
              ) : null}
            </View>
          </View>

          {/* Section 2: Ticket Details */}

          <View style={styles.formPanel}>
            <View style={styles.panelHeader}>
              <View style={styles.sectionNumber}>
                <Text style={styles.numberText}>02</Text>
              </View>

              <View style={styles.panelHeadingInfo}>
                <Text style={styles.panelTitle}>
                  Issue Details
                </Text>

                <Text style={styles.panelSubtitle}>
                  Explain the problem you are facing.
                </Text>
              </View>
            </View>

            <View style={styles.panelBody}>
              <Text style={styles.label}>
                Ticket Title *
              </Text>

              <TextInput
                style={styles.input}
                placeholder="e.g. Unable to complete payment"
                placeholderTextColor="#89939e"
                value={title}
                onChangeText={setTitle}
                maxLength={200}
                editable={!isFormDisabled}
              />

              <View style={styles.inputFooter}>
                <Text style={styles.inputHint}>
                  Keep the title short and clear.
                </Text>

                <Text style={styles.characterCount}>
                  {title.length}/200
                </Text>
              </View>

              <Text style={styles.label}>
                Description *
              </Text>

              <TextInput
                style={styles.textArea}
                placeholder="Describe what happened and how it affected you..."
                placeholderTextColor="#89939e"
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={5}
                textAlignVertical="top"
                maxLength={2000}
                editable={!isFormDisabled}
              />

              <View style={styles.inputFooter}>
                <Text style={styles.inputHint}>
                  Include relevant details about the issue.
                </Text>

                <Text style={styles.characterCount}>
                  {description.length}/2000
                </Text>
              </View>
            </View>
          </View>

          {/* Section 3: Severity */}

          <View style={styles.formPanel}>
            <View style={styles.panelHeader}>
              <View style={styles.sectionNumber}>
                <Text style={styles.numberText}>03</Text>
              </View>

              <View style={styles.panelHeadingInfo}>
                <Text style={styles.panelTitle}>
                  Issue Severity
                </Text>

                <Text style={styles.panelSubtitle}>
                  Select the impact of the problem.
                </Text>
              </View>
            </View>

            <View style={styles.panelBody}>
              <Text style={styles.label}>
                Severity Level *
              </Text>

              <View style={styles.severityRow}>
                {severityOptions.map((option) => {
                  const isSelected = severity === option.value;

                  return (
                    <TouchableOpacity
                      key={option.value}
                      style={[
                        styles.severityButton,
                        isSelected && {
                          borderColor: option.color,
                          backgroundColor: option.background,
                        },
                      ]}
                      onPress={() => setSeverity(option.value)}
                      disabled={isFormDisabled}
                      activeOpacity={0.8}
                      accessibilityRole="radio"
                      accessibilityState={{
                        checked: isSelected,
                        disabled: isFormDisabled,
                      }}
                    >
                      <View
                        style={[
                          styles.severityDot,
                          {
                            backgroundColor: option.color,
                          },
                        ]}
                      />

                      <Text
                        style={[
                          styles.severityText,
                          isSelected && {
                            color: option.color,
                          },
                        ]}
                      >
                        {option.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <View style={styles.severityInfo}>
                <Text style={styles.severityInfoText}>
                  {severity === "minor"
                    ? "Minor: Small issue with limited impact."
                    : severity === "major"
                    ? "Major: Important functionality is affected."
                    : "Critical: Service is unavailable or severely affected."}
                </Text>
              </View>
            </View>
          </View>

          {/* Automatic Assignment Information */}

          <View style={styles.infoBox}>
            <View style={styles.infoHeader}>
              <View style={styles.infoIcon}>
                <Text style={styles.infoIconText}>i</Text>
              </View>

              <Text style={styles.infoTitle}>
                Automatic Engineer Assignment
              </Text>
            </View>

            <Text style={styles.infoText}>
              Your ticket will be automatically
              assigned to an available engineer.
              If all engineers are busy, your ticket
              will remain pending until an engineer
              becomes available.
            </Text>

            <View style={styles.infoDivider} />

            <Text style={styles.infoText}>
              You can track its status and engineer
              updates from My Tickets.
            </Text>
          </View>

          {/* Form Actions */}

          <View style={styles.actionPanel}>
            <Text style={styles.requiredText}>
              Fields marked with * are required.
            </Text>

            {/* Reusable Submit Button */}

            <Button
              title={
                submitted
                  ? "Ticket Submitted"
                  : "Submit Ticket"
              }
              loading={submitting}
              loadingText="Submitting Ticket..."
              loadingStyle={styles.submittingContent}
              onPress={handleSubmit}
              disabled={isSubmitDisabled}
              activeOpacity={0.8}
              style={[
                styles.submitButton,
                isSubmitDisabled && styles.disabledButton,
              ]}
              textStyle={styles.submitText}
              indicatorColor="#ffffff"
            />

            {/* Reusable Cancel Button */}

            <Button
              title="Cancel"
              onPress={() => navigation.goBack()}
              disabled={isFormDisabled}
              style={[
                styles.cancelButton,
                isFormDisabled && styles.disabledButton,
              ]}
              textStyle={styles.cancelText}
            />
          </View>

          {/* Footer */}

          <View style={styles.footerContainer}>
            <Text style={styles.footer}>
              PulseBoard | Service Support Portal
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// Styles

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#f4f5f7",
  },

  container: {
    flex: 1,
  },

  scrollContent: {
    padding: 18,
    paddingBottom: 30,
  },

  // Page Heading

  pageHeading: {
    marginTop: 5,
    marginBottom: 24,
  },

  sectionLabel: {
    color: "#68737e",
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 1.3,
    marginBottom: 9,
  },

  title: {
    color: "#202b36",
    fontSize: 27,
    fontWeight: "600",
  },

  subtitle: {
    color: "#68737e",
    fontSize: 13,
    lineHeight: 22,
    marginTop: 8,
  },

  // Form Panels

  formPanel: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#dce0e5",
    borderRadius: 4,
    marginBottom: 18,
    overflow: "hidden",
  },

  panelHeader: {
    backgroundColor: "#fafbfc",
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 15,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#dce0e5",
  },

  sectionNumber: {
    width: 35,
    height: 35,
    backgroundColor: "#34495e",
    borderRadius: 4,
    justifyContent: "center",
    alignItems: "center",
  },

  numberText: {
    color: "#ffffff",
    fontSize: 13,
    fontWeight: "600",
  },

  panelHeadingInfo: {
    flex: 1,
  },

  panelTitle: {
    color: "#25313c",
    fontSize: 15,
    fontWeight: "600",
  },

  panelSubtitle: {
    color: "#68737e",
    fontSize: 11,
    lineHeight: 17,
    marginTop: 4,
  },

  panelBody: {
    padding: 15,
  },

  // Service Selection

  labelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 12,
  },

  label: {
    color: "#344150",
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 10,
  },

  serviceCount: {
    color: "#68737e",
    fontSize: 11,
    marginBottom: 10,
  },

  servicesContainer: {
    gap: 9,
  },

  serviceCard: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#dce0e5",
    borderRadius: 4,
    padding: 13,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  selectedService: {
    backgroundColor: "#f0f3f6",
    borderColor: "#60788f",
  },

  serviceInfo: {
    flex: 1,
    minWidth: 0,
  },

  serviceName: {
    color: "#25313c",
    fontSize: 14,
    fontWeight: "600",
  },

  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 7,
  },

  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },

  serviceStatus: {
    fontSize: 11,
    fontWeight: "500",
    textTransform: "capitalize",
  },

  radio: {
    width: 20,
    height: 20,
    borderWidth: 1.5,
    borderColor: "#b8c1ca",
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },

  selectedRadio: {
    borderColor: "#34495e",
  },

  radioInner: {
    width: 10,
    height: 10,
    backgroundColor: "#34495e",
    borderRadius: 5,
  },

  selectedText: {
    color: "#34495e",
    fontSize: 10,
    fontWeight: "600",
  },

  selectionInfo: {
    backgroundColor: "#f4f6f8",
    borderWidth: 1,
    borderColor: "#dce0e5",
    borderLeftWidth: 3,
    borderLeftColor: "#60788f",
    borderRadius: 3,
    padding: 12,
    marginTop: 14,
  },

  selectionLabel: {
    color: "#68737e",
    fontSize: 10,
    marginBottom: 5,
  },

  selectionValue: {
    color: "#34495e",
    fontSize: 13,
    fontWeight: "600",
  },

  // Form Inputs

  input: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#cdd4db",
    borderRadius: 4,
    minHeight: 50,
    paddingHorizontal: 12,
    paddingVertical: 12,
    color: "#25313c",
    fontSize: 13,
  },

  textArea: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#cdd4db",
    borderRadius: 4,
    minHeight: 135,
    padding: 12,
    color: "#25313c",
    fontSize: 13,
    lineHeight: 21,
  },

  inputFooter: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 10,
    marginTop: 8,
    marginBottom: 19,
  },

  inputHint: {
    flex: 1,
    color: "#68737e",
    fontSize: 10,
    lineHeight: 16,
  },

  characterCount: {
    color: "#89939e",
    fontSize: 10,
  },

  // Severity Selection

  severityRow: {
    flexDirection: "row",
    gap: 8,
  },

  severityButton: {
    flex: 1,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#cdd4db",
    borderRadius: 4,
    minHeight: 47,
    paddingHorizontal: 6,
    paddingVertical: 12,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
  },

  severityDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },

  severityText: {
    color: "#344150",
    fontSize: 12,
    fontWeight: "600",
  },

  severityInfo: {
    backgroundColor: "#f4f6f8",
    borderWidth: 1,
    borderColor: "#dce0e5",
    borderRadius: 3,
    padding: 12,
    marginTop: 13,
  },

  severityInfoText: {
    color: "#68737e",
    fontSize: 12,
    lineHeight: 20,
  },

  // Assignment Information

  infoBox: {
    backgroundColor: "#eef2f5",
    borderWidth: 1,
    borderColor: "#dce0e5",
    borderLeftWidth: 3,
    borderLeftColor: "#60788f",
    borderRadius: 3,
    padding: 15,
    marginBottom: 20,
  },

  infoHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    marginBottom: 12,
  },

  infoIcon: {
    width: 22,
    height: 22,
    backgroundColor: "#34495e",
    borderRadius: 11,
    justifyContent: "center",
    alignItems: "center",
  },

  infoIconText: {
    color: "#ffffff",
    fontSize: 13,
    fontWeight: "600",
  },

  infoTitle: {
    flex: 1,
    color: "#344150",
    fontSize: 13,
    fontWeight: "600",
  },

  infoText: {
    color: "#68737e",
    fontSize: 12,
    lineHeight: 21,
  },

  infoDivider: {
    height: 1,
    backgroundColor: "#dce0e5",
    marginVertical: 12,
  },

  // Form Actions

  actionPanel: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#dce0e5",
    borderRadius: 4,
    padding: 15,
  },

  requiredText: {
    color: "#68737e",
    fontSize: 11,
    marginBottom: 15,
  },

  submitButton: {
    backgroundColor: "#34495e",
    borderRadius: 4,
    minHeight: 50,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 12,
  },

  submitText: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "600",
  },

  submittingContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },

  disabledButton: {
    opacity: 0.6,
  },

  cancelButton: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#cdd4db",
    borderRadius: 4,
    minHeight: 45,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 10,
  },

  cancelText: {
    color: "#68737e",
    fontSize: 13,
    fontWeight: "600",
  },

  // Loading State

  loadingBox: {
    paddingVertical: 28,
    alignItems: "center",
  },

  loadingText: {
    color: "#68737e",
    fontSize: 12,
    marginTop: 12,
  },

  // Error State

  errorBox: {
    backgroundColor: "#fdf4f4",
    borderWidth: 1,
    borderColor: "#e9caca",
    borderLeftWidth: 3,
    borderLeftColor: "#bf4444",
    borderRadius: 3,
    padding: 13,
    marginBottom: 15,
  },

  errorHeading: {
    color: "#bf4444",
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 7,
  },

  errorText: {
    color: "#bf4444",
    fontSize: 12,
    lineHeight: 20,
  },

  retryText: {
    color: "#bf4444",
    fontSize: 12,
    fontWeight: "600",
    marginTop: 12,
  },

  // Empty State

  emptyBox: {
    backgroundColor: "#f4f6f8",
    borderWidth: 1,
    borderColor: "#dce0e5",
    borderRadius: 4,
    padding: 16,
  },

  emptyTitle: {
    color: "#344150",
    fontSize: 13,
    fontWeight: "600",
  },

  emptyText: {
    color: "#68737e",
    fontSize: 12,
    lineHeight: 20,
    marginTop: 6,
  },

  refreshText: {
    color: "#34495e",
    fontSize: 12,
    fontWeight: "600",
    marginTop: 12,
  },

  // Footer

  footerContainer: {
    borderTopWidth: 1,
    borderTopColor: "#dce0e5",
    marginTop: 25,
    paddingTop: 20,
    alignItems: "center",
  },

  footer: {
    color: "#68737e",
    fontSize: 11,
    textAlign: "center",
  },
});