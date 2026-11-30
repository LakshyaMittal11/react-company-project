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
  StatusBar,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";

import api from "../api/axios";

// Reusable Components

import Button from "../components/Button";
import Loader from "../components/Loader";
import ErrorMessage from "../components/ErrorMessage";
import EmptyState from "../components/EmptyState";


// ==========================================
// SEVERITY OPTIONS
// ==========================================

const severityOptions = [
  {
    value: "minor",
    label: "Minor",
    color: "#4ade80",
    background: "rgba(34,197,94,0.10)",
    icon: "shield-checkmark-outline",
    description: "Small issue with limited impact.",
  },
  {
    value: "major",
    label: "Major",
    color: "#fbbf24",
    background: "rgba(245,158,11,0.10)",
    icon: "warning-outline",
    description: "Important functionality is affected.",
  },
  {
    value: "critical",
    label: "Critical",
    color: "#fb7185",
    background: "rgba(244,63,94,0.10)",
    icon: "alert-circle-outline",
    description: "Service is unavailable or severely affected.",
  },
];


// ==========================================
// SERVICE STATUS COLORS
// ==========================================

const statusColors = {
  operational: "#4ade80",
  degraded: "#fbbf24",
  outage: "#fb7185",
};


// ==========================================
// REUSABLE SECTION HEADER
// ==========================================

function SectionHeader({
  number,
  title,
  subtitle,
  icon,
  completed,
}) {

  return (

    <View style={styles.panelHeader}>

      <LinearGradient
        colors={[
          "rgba(139,92,246,0.23)",
          "rgba(99,102,241,0.08)",
        ]}
        style={styles.sectionIcon}
      >

        <Ionicons
          name={icon}
          size={23}
          color="#c4b5fd"
        />

      </LinearGradient>

      <View style={styles.panelHeadingInfo}>

        <Text style={styles.sectionNumber}>
          STEP {number}
        </Text>

        <Text style={styles.panelTitle}>
          {title}
        </Text>

        <Text style={styles.panelSubtitle}>
          {subtitle}
        </Text>

      </View>

      {completed && (

        <View style={styles.completedIcon}>

          <Ionicons
            name="checkmark"
            size={16}
            color="#4ade80"
          />

        </View>

      )}

    </View>

  );

}


// ==========================================
// CREATE TICKET SCREEN
// ==========================================

export default function CreateTicketScreen({ navigation }) {

  // Service States

  const [services, setServices] = useState([]);
  const [servicesLoading, setServicesLoading] = useState(true);
  const [servicesError, setServicesError] = useState("");


  // Form States

  const [serviceId, setServiceId] = useState(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [severity, setSeverity] = useState("minor");


  // Submission States

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);


  // UI State

  const [focusedField, setFocusedField] = useState(null);


  // ==========================================
  // FETCH AVAILABLE SERVICES
  // ==========================================

  useEffect(() => {

    const controller = new AbortController();

    async function fetchServices() {

      try {

        setServicesLoading(true);
        setServicesError("");

        const response = await api.get(
          "/mobile/services",
          {
            signal: controller.signal,
          }
        );

        if (controller.signal.aborted) return;

        const availableServices =
          response.data.services || [];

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


  // ==========================================
  // FORM VALIDATION AND SUBMISSION
  // ==========================================

  async function handleSubmit() {

    if (submitting || submitted) return;

    setError("");


    // Validate Service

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


    // Validate Title

    if (title.trim().length < 3) {

      setError(
        "Title must contain at least 3 characters."
      );

      return;

    }

    if (title.trim().length > 200) {

      setError(
        "Title cannot exceed 200 characters."
      );

      return;

    }


    // Validate Description

    if (description.trim().length < 5) {

      setError(
        "Description must contain at least 5 characters."
      );

      return;

    }

    if (description.trim().length > 2000) {

      setError(
        "Description cannot exceed 2000 characters."
      );

      return;

    }


    // Validate Severity

    if (!["minor", "major", "critical"].includes(severity)) {

      setError("Please select a valid severity.");
      return;

    }


    // Submit Ticket

    try {

      setSubmitting(true);

      const response = await api.post(
        "/mobile/tickets",
        {
          serviceId: Number(serviceId),
          title: title.trim(),
          description: description.trim(),
          severity,
        }
      );

      const ticket = response.data.incident;

      setSubmitted(true);


      // Assignment Message

      const assignmentMessage =
        ticket?.assignmentStatus === "assigned"
          ? "Your ticket has been assigned to an engineer."
          : "Your ticket is waiting for an available engineer.";


      // Success Alert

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


  // ==========================================
  // FORM DISABLED STATES
  // ==========================================

  const isFormDisabled = submitting || submitted;

  const isSubmitDisabled =
    submitting ||
    submitted ||
    servicesLoading ||
    Boolean(servicesError) ||
    services.length === 0;


  // ==========================================
  // SELECTED SERVICE
  // ==========================================

  const selectedService = services.find(
    (service) => service.id === serviceId
  );


  // ==========================================
  // SELECTED SEVERITY
  // ==========================================

  const selectedSeverity = severityOptions.find(
    (option) => option.value === severity
  );


  // ==========================================
  // FORM COMPLETION INDICATOR
  // ==========================================

  const serviceCompleted =
    Boolean(selectedService) &&
    !servicesLoading &&
    !servicesError;

  const detailsCompleted =
    title.trim().length >= 3 &&
    title.trim().length <= 200 &&
    description.trim().length >= 5 &&
    description.trim().length <= 2000;

  const severityCompleted = Boolean(selectedSeverity);

  const completedSteps = [
    serviceCompleted,
    detailsCompleted,
    severityCompleted,
  ].filter(Boolean).length;

  const formProgress = Math.round(
    (completedSteps / 3) * 100
  );


  // ==========================================
  // SCREEN UI
  // ==========================================

  return (

    <View style={styles.root}>

      <StatusBar
        barStyle="light-content"
        backgroundColor="#080b19"
      />


      {/* =====================================
          AURORA BACKGROUND
      ===================================== */}

      <LinearGradient
        colors={[
          "#080b19",
          "#15152c",
          "#0b1525",
        ]}
        locations={[0, 0.45, 1]}
        style={StyleSheet.absoluteFillObject}
      />

      <View
        pointerEvents="none"
        style={styles.purpleAurora}
      >

        <LinearGradient
          colors={[
            "rgba(139,92,246,0.27)",
            "rgba(109,40,217,0.07)",
            "transparent",
          ]}
          style={styles.auroraGradient}
        />

      </View>

      <View
        pointerEvents="none"
        style={styles.cyanAurora}
      >

        <LinearGradient
          colors={[
            "transparent",
            "rgba(6,182,212,0.07)",
            "rgba(6,182,212,0.18)",
          ]}
          style={styles.auroraGradient}
        />

      </View>


      <SafeAreaView
        style={styles.safeArea}
        edges={["left", "right", "bottom"]}
      >

        <KeyboardAvoidingView
          style={styles.container}
          behavior={
            Platform.OS === "ios"
              ? "padding"
              : undefined
          }
        >

          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >

            <View style={styles.content}>


              {/* ===============================
                  PAGE HEADING
              =============================== */}

              <View style={styles.pageHeading}>

                <View style={styles.headingTop}>

                  <View style={styles.portalBadge}>

                    <View style={styles.portalDot} />

                    <Text style={styles.sectionLabel}>
                      CUSTOMER SUPPORT
                    </Text>

                  </View>

                  <LinearGradient
                    colors={[
                      "#8b5cf6",
                      "#4f46e5",
                    ]}
                    style={styles.headingIcon}
                  >

                    <Ionicons
                      name="create-outline"
                      size={28}
                      color="#ffffff"
                    />

                  </LinearGradient>

                </View>

                <Text style={styles.title}>
                  Report an Issue
                </Text>

                <Text style={styles.subtitle}>
                  Tell us what went wrong. Our support
                  team will help you resolve the issue.
                </Text>

              </View>


              {/* ===============================
                  FORM PROGRESS CARD
              =============================== */}

              <View style={styles.progressCard}>

                <LinearGradient
                  colors={[
                    "rgba(139,92,246,0.15)",
                    "rgba(34,211,238,0.04)",
                  ]}
                  style={StyleSheet.absoluteFillObject}
                />

                <View style={styles.progressHeader}>

                  <View style={styles.progressHeading}>

                    <Ionicons
                      name="analytics-outline"
                      size={21}
                      color="#c4b5fd"
                    />

                    <Text style={styles.progressTitle}>
                      Form Completion
                    </Text>

                  </View>

                  <Text style={styles.progressPercentage}>
                    {formProgress}%
                  </Text>

                </View>


                <View style={styles.progressTrack}>

                  <LinearGradient
                    colors={[
                      "#7c3aed",
                      "#a78bfa",
                      "#22d3ee",
                    ]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={[
                      styles.progressFill,
                      {
                        width: `${formProgress}%`,
                      },
                    ]}
                  />

                </View>


                <View style={styles.progressSteps}>

                  {[
                    {
                      label: "Service",
                      completed: serviceCompleted,
                    },
                    {
                      label: "Details",
                      completed: detailsCompleted,
                    },
                    {
                      label: "Severity",
                      completed: severityCompleted,
                    },
                  ].map((step) => (

                    <View
                      key={step.label}
                      style={styles.progressStep}
                    >

                      <Ionicons
                        name={
                          step.completed
                            ? "checkmark-circle"
                            : "ellipse-outline"
                        }
                        size={15}
                        color={
                          step.completed
                            ? "#4ade80"
                            : "#64748b"
                        }
                      />

                      <Text
                        style={[
                          styles.progressStepText,

                          step.completed &&
                            styles.completedStepText,
                        ]}
                      >
                        {step.label}
                      </Text>

                    </View>

                  ))}

                </View>

              </View>


              {/* ===============================
                  ERROR MESSAGE
              =============================== */}

              <ErrorMessage
                message={error}
                title="Unable to submit ticket"
                style={styles.errorBox}
                titleStyle={styles.errorHeading}
                textStyle={styles.errorText}
              />


              {/* ===============================
                  STEP 01: SERVICE SELECTION
              =============================== */}

              <View style={styles.formPanel}>

                <SectionHeader
                  number="01"
                  title="Affected Service"
                  subtitle="Select the service having an issue."
                  icon="server-outline"
                  completed={serviceCompleted}
                />

                <View style={styles.panelBody}>

                  <View style={styles.labelRow}>

                    <Text style={styles.label}>
                      Select Service
                      <Text style={styles.required}> *</Text>
                    </Text>

                    {!servicesLoading && !servicesError && (

                      <View style={styles.serviceCountBadge}>

                        <Text style={styles.serviceCount}>
                          {services.length} available
                        </Text>

                      </View>

                    )}

                  </View>


                  {/* Loading State */}

                  {servicesLoading ? (

                    <Loader
                      message="Loading services..."
                      color="#a78bfa"
                      size="large"
                      containerStyle={styles.loadingBox}
                      textStyle={styles.loadingText}
                    />

                  ) : servicesError ? (

                    <ErrorMessage
                      message={servicesError}
                      onRetry={() =>
                        setReloadKey(
                          (previous) => previous + 1
                        )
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
                      icon="!"
                      buttonText="Refresh Services"
                      onPress={() =>
                        setReloadKey(
                          (previous) => previous + 1
                        )
                      }
                      style={styles.emptyBox}
                      iconStyle={styles.emptyIcon}
                      iconTextStyle={styles.emptyIconText}
                      titleStyle={styles.emptyTitle}
                      messageStyle={styles.emptyText}
                      buttonStyle={styles.emptyButton}
                      buttonTextStyle={styles.refreshText}
                    />

                  ) : (

                    <View style={styles.servicesContainer}>

                      {services.map((service) => {

                        const isSelected =
                          serviceId === service.id;

                        const statusColor =
                          statusColors[service.status] ||
                          "#94a3b8";

                        return (

                          <TouchableOpacity
                            key={service.id}

                            style={[
                              styles.serviceCard,

                              isSelected &&
                                styles.selectedService,
                            ]}

                            onPress={() =>
                              setServiceId(service.id)
                            }

                            disabled={isFormDisabled}
                            activeOpacity={0.8}
                            accessibilityRole="radio"

                            accessibilityState={{
                              checked: isSelected,
                              disabled: isFormDisabled,
                            }}
                          >

                            {isSelected && (

                              <LinearGradient
                                colors={[
                                  "rgba(139,92,246,0.14)",
                                  "rgba(99,102,241,0.03)",
                                ]}
                                style={
                                  StyleSheet.absoluteFillObject
                                }
                              />

                            )}


                            {/* Service Icon */}

                            <View
                              style={[
                                styles.serviceIcon,

                                isSelected &&
                                  styles.selectedServiceIcon,
                              ]}
                            >

                              <Ionicons
                                name="server-outline"
                                size={23}
                                color={
                                  isSelected
                                    ? "#c4b5fd"
                                    : "#94a3b8"
                                }
                              />

                            </View>


                            {/* Service Details */}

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
                                        statusColor,
                                    },
                                  ]}
                                />

                                <Text
                                  style={[
                                    styles.serviceStatus,
                                    {
                                      color: statusColor,
                                    },
                                  ]}
                                >
                                  {service.status}
                                </Text>

                              </View>

                            </View>


                            {/* Selection Indicator */}

                            <View
                              style={[
                                styles.radio,

                                isSelected &&
                                  styles.selectedRadio,
                              ]}
                            >

                              {isSelected && (

                                <Ionicons
                                  name="checkmark"
                                  size={16}
                                  color="#ffffff"
                                />

                              )}

                            </View>

                          </TouchableOpacity>

                        );

                      })}

                    </View>

                  )}


                  {/* Selected Service Information */}

                  {serviceCompleted && (

                    <View style={styles.selectionInfo}>

                      <Ionicons
                        name="checkmark-circle-outline"
                        size={24}
                        color="#4ade80"
                      />

                      <View style={styles.selectionContent}>

                        <Text style={styles.selectionLabel}>
                          SELECTED SERVICE
                        </Text>

                        <Text style={styles.selectionValue}>
                          {selectedService.name}
                        </Text>

                      </View>

                    </View>

                  )}

                </View>

              </View>


              {/* ===============================
                  STEP 02: ISSUE DETAILS
              =============================== */}

              <View style={styles.formPanel}>

                <SectionHeader
                  number="02"
                  title="Issue Details"
                  subtitle="Explain the problem you are facing."
                  icon="document-text-outline"
                  completed={detailsCompleted}
                />

                <View style={styles.panelBody}>


                  {/* Ticket Title */}

                  <Text style={styles.label}>
                    Ticket Title
                    <Text style={styles.required}> *</Text>
                  </Text>

                  <View
                    style={[
                      styles.inputWrapper,

                      focusedField === "title" &&
                        styles.focusedInput,
                    ]}
                  >

                    <Ionicons
                      name="text-outline"
                      size={20}
                      color={
                        focusedField === "title"
                          ? "#c4b5fd"
                          : "#64748b"
                      }
                    />

                    <TextInput
                      style={styles.input}
                      placeholder="e.g. Unable to complete payment"
                      placeholderTextColor="#64748b"
                      value={title}
                      onChangeText={setTitle}
                      maxLength={200}
                      editable={!isFormDisabled}
                      selectionColor="#a78bfa"
                      onFocus={() =>
                        setFocusedField("title")
                      }
                      onBlur={() =>
                        setFocusedField(null)
                      }
                    />

                  </View>

                  <View style={styles.inputFooter}>

                    <Text style={styles.inputHint}>
                      Keep the title short and clear.
                    </Text>

                    <Text style={styles.characterCount}>
                      {title.length}/200
                    </Text>

                  </View>


                  {/* Description */}

                  <Text style={styles.label}>
                    Description
                    <Text style={styles.required}> *</Text>
                  </Text>

                  <View
                    style={[
                      styles.textAreaWrapper,

                      focusedField === "description" &&
                        styles.focusedInput,
                    ]}
                  >

                    <View style={styles.textAreaHeader}>

                      <Ionicons
                        name="chatbox-ellipses-outline"
                        size={19}
                        color={
                          focusedField === "description"
                            ? "#c4b5fd"
                            : "#64748b"
                        }
                      />

                      <Text style={styles.textAreaLabel}>
                        Describe your issue
                      </Text>

                    </View>

                    <TextInput
                      style={styles.textArea}
                      placeholder="Describe what happened and how it affected you..."
                      placeholderTextColor="#64748b"
                      value={description}
                      onChangeText={setDescription}
                      multiline
                      numberOfLines={5}
                      textAlignVertical="top"
                      maxLength={2000}
                      editable={!isFormDisabled}
                      selectionColor="#a78bfa"

                      onFocus={() =>
                        setFocusedField("description")
                      }

                      onBlur={() =>
                        setFocusedField(null)
                      }
                    />

                  </View>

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


              {/* ===============================
                  STEP 03: ISSUE SEVERITY
              =============================== */}

              <View style={styles.formPanel}>

                <SectionHeader
                  number="03"
                  title="Issue Severity"
                  subtitle="Select the impact of the problem."
                  icon="speedometer-outline"
                  completed={severityCompleted}
                />

                <View style={styles.panelBody}>

                  <Text style={styles.label}>
                    Severity Level
                    <Text style={styles.required}> *</Text>
                  </Text>


                  {/* Severity Cards */}

                  <View style={styles.severityRow}>

                    {severityOptions.map((option) => {

                      const isSelected =
                        severity === option.value;

                      return (

                        <TouchableOpacity
                          key={option.value}

                          style={[
                            styles.severityButton,

                            isSelected && {
                              borderColor: option.color,
                              backgroundColor:
                                option.background,
                            },
                          ]}

                          onPress={() =>
                            setSeverity(option.value)
                          }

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
                              styles.severityIcon,
                              {
                                backgroundColor:
                                  option.background,

                                borderColor:
                                  `${option.color}25`,
                              },
                            ]}
                          >

                            <Ionicons
                              name={option.icon}
                              size={25}
                              color={option.color}
                            />

                          </View>


                          <Text
                            style={[
                              styles.severityText,
                              {
                                color: option.color,
                              },
                            ]}
                          >
                            {option.label}
                          </Text>


                          <View style={styles.severityCheck}>

                            <Ionicons
                              name={
                                isSelected
                                  ? "checkmark-circle"
                                  : "ellipse-outline"
                              }
                              size={19}
                              color={
                                isSelected
                                  ? option.color
                                  : "#475569"
                              }
                            />

                          </View>

                        </TouchableOpacity>

                      );

                    })}

                  </View>


                  {/* Severity Description */}

                  {selectedSeverity && (

                    <View
                      style={[
                        styles.severityInfo,
                        {
                          backgroundColor:
                            selectedSeverity.background,

                          borderColor:
                            `${selectedSeverity.color}30`,
                        },
                      ]}
                    >

                      <Ionicons
                        name="information-circle-outline"
                        size={22}
                        color={selectedSeverity.color}
                      />

                      <View style={styles.severityInfoContent}>

                        <Text
                          style={[
                            styles.severityInfoTitle,
                            {
                              color: selectedSeverity.color,
                            },
                          ]}
                        >
                          {selectedSeverity.label} Severity
                        </Text>

                        <Text style={styles.severityInfoText}>
                          {selectedSeverity.description}
                        </Text>

                      </View>

                    </View>

                  )}

                </View>

              </View>


              {/* ===============================
                  AUTOMATIC ENGINEER ASSIGNMENT
              =============================== */}

              <View style={styles.infoBox}>

                <LinearGradient
                  colors={[
                    "rgba(34,211,238,0.09)",
                    "rgba(99,102,241,0.05)",
                  ]}
                  style={StyleSheet.absoluteFillObject}
                />

                <View style={styles.infoHeader}>

                  <View style={styles.infoIcon}>

                    <Ionicons
                      name="people-outline"
                      size={26}
                      color="#67e8f9"
                    />

                  </View>

                  <View style={styles.infoHeadingContent}>

                    <Text style={styles.infoEyebrow}>
                      SUPPORT WORKFLOW
                    </Text>

                    <Text style={styles.infoTitle}>
                      Automatic Engineer Assignment
                    </Text>

                  </View>

                </View>


                <Text style={styles.infoText}>
                  Your ticket will be automatically
                  assigned to an available engineer.
                  If all engineers are busy, your ticket
                  will remain pending until an engineer
                  becomes available.
                </Text>


                <View style={styles.infoDivider} />


                {/* Workflow */}

                {[
                  {
                    icon: "ticket-outline",
                    title: "Ticket submitted",
                    color: "#c4b5fd",
                  },
                  {
                    icon: "person-add-outline",
                    title: "Engineer assignment",
                    color: "#67e8f9",
                  },
                  {
                    icon: "checkmark-done-outline",
                    title: "Issue resolution",
                    color: "#4ade80",
                  },
                ].map((step, index) => (

                  <View
                    key={step.title}
                    style={styles.workflowRow}
                  >

                    <View style={styles.workflowIconColumn}>

                      <View
                        style={[
                          styles.workflowIcon,
                          {
                            borderColor: `${step.color}30`,
                            backgroundColor: `${step.color}10`,
                          },
                        ]}
                      >

                        <Ionicons
                          name={step.icon}
                          size={19}
                          color={step.color}
                        />

                      </View>

                      {index < 2 && (

                        <View style={styles.workflowLine} />

                      )}

                    </View>

                    <Text style={styles.workflowText}>
                      {step.title}
                    </Text>

                  </View>

                ))}


                <View style={styles.infoDivider} />

                <View style={styles.trackingInfo}>

                  <Ionicons
                    name="notifications-outline"
                    size={20}
                    color="#67e8f9"
                  />

                  <Text style={styles.trackingText}>
                    You can track its status and engineer
                    updates from My Tickets.
                  </Text>

                </View>

              </View>


              {/* ===============================
                  FORM ACTIONS
              =============================== */}

              <View style={styles.actionPanel}>

                <View style={styles.actionHeader}>

                  <Ionicons
                    name={
                      formProgress === 100
                        ? "checkmark-circle-outline"
                        : "information-circle-outline"
                    }
                    size={22}
                    color={
                      formProgress === 100
                        ? "#4ade80"
                        : "#a78bfa"
                    }
                  />

                  <View style={styles.actionHeaderContent}>

                    <Text style={styles.actionTitle}>
                      {submitted
                        ? "Ticket submitted"
                        : formProgress === 100
                          ? "Ready to submit"
                          : "Complete your request"}
                    </Text>

                    <Text style={styles.requiredText}>
                      Fields marked with * are required.
                    </Text>

                  </View>

                </View>


                {/* Submit Button */}

                <View
                  style={[
                    styles.submitWrapper,

                    isSubmitDisabled &&
                      styles.disabledButton,
                  ]}
                >

                  <LinearGradient
                    colors={[
                      "#8b5cf6",
                      "#6366f1",
                      "#4f46e5",
                    ]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.submitGradient}
                  >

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

                      style={styles.submitButton}
                      textStyle={styles.submitText}
                      indicatorColor="#ffffff"
                    >

                      <Ionicons
                        name={
                          submitted
                            ? "checkmark-circle-outline"
                            : "paper-plane-outline"
                        }
                        size={22}
                        color="#ffffff"
                      />

                      <Text style={styles.submitText}>
                        {submitted
                          ? "Ticket Submitted"
                          : "Submit Ticket"}
                      </Text>

                      {!submitted && (

                        <Ionicons
                          name="arrow-forward"
                          size={20}
                          color="#ffffff"
                        />

                      )}

                    </Button>

                  </LinearGradient>

                </View>


                {/* Cancel Button */}

                <Button
                  onPress={() => navigation.goBack()}
                  disabled={isFormDisabled}
                  activeOpacity={0.8}

                  style={[
                    styles.cancelButton,

                    isFormDisabled &&
                      styles.disabledButton,
                  ]}
                >

                  <Ionicons
                    name="arrow-back-outline"
                    size={19}
                    color="#94a3b8"
                  />

                  <Text style={styles.cancelText}>
                    Cancel
                  </Text>

                </Button>

              </View>


              {/* ===============================
                  FOOTER
              =============================== */}

              <View style={styles.footerContainer}>

                <View style={styles.footerBrand}>

                  <Ionicons
                    name="pulse"
                    size={19}
                    color="#a78bfa"
                  />

                  <Text style={styles.footerBrandText}>
                    PulseBoard
                  </Text>

                </View>

                <Text style={styles.footer}>
                  Service Support Portal
                </Text>

                <Text style={styles.copyright}>
                  © {new Date().getFullYear()} PulseBoard
                </Text>

              </View>

            </View>

          </ScrollView>

        </KeyboardAvoidingView>

      </SafeAreaView>

    </View>

  );

}


// ==========================================
// STYLES
// ==========================================

const styles = StyleSheet.create({

  // ========================================
  // ROOT BACKGROUND
  // ========================================

  root: {
    flex: 1,
    backgroundColor: "#080b19",
  },

  safeArea: {
    flex: 1,
    backgroundColor: "transparent",
  },

  container: {
    flex: 1,
  },

  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 17,
    paddingTop: 24,
    paddingBottom: 30,
    alignItems: "center",
  },

  content: {
    width: "100%",
    maxWidth: 600,
  },


  // ========================================
  // AURORA BACKGROUND
  // ========================================

  purpleAurora: {
    position: "absolute",
    top: -120,
    right: -170,
    width: 430,
    height: 470,
    borderRadius: 240,
    overflow: "hidden",
  },

  cyanAurora: {
    position: "absolute",
    bottom: -130,
    left: -170,
    width: 430,
    height: 470,
    borderRadius: 240,
    overflow: "hidden",
  },

  auroraGradient: {
    flex: 1,
  },


  // ========================================
  // PAGE HEADING
  // ========================================

  pageHeading: {
    marginBottom: 23,
  },

  headingTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 15,
  },

  portalBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 11,
    paddingVertical: 7,

    backgroundColor:
      "rgba(139,92,246,0.10)",

    borderWidth: 1,

    borderColor:
      "rgba(167,139,250,0.22)",

    borderRadius: 20,
  },

  portalDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#a78bfa",
  },

  sectionLabel: {
    color: "#c4b5fd",
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1.4,
  },

  headingIcon: {
    width: 51,
    height: 51,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",

    borderWidth: 1,

    borderColor:
      "rgba(196,181,253,0.30)",
  },

  title: {
    color: "#f8fafc",
    fontSize: 32,
    fontWeight: "800",
    letterSpacing: -1,
  },

  subtitle: {
    color: "#94a3b8",
    fontSize: 13,
    lineHeight: 22,
    marginTop: 9,
  },


  // ========================================
  // FORM PROGRESS
  // ========================================

  progressCard: {
    position: "relative",
    padding: 17,
    marginBottom: 22,

    backgroundColor:
      "rgba(255,255,255,0.035)",

    borderWidth: 1,

    borderColor:
      "rgba(167,139,250,0.20)",

    borderRadius: 20,
    overflow: "hidden",
  },

  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
    marginBottom: 15,
  },

  progressHeading: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },

  progressTitle: {
    color: "#e2e8f0",
    fontSize: 13,
    fontWeight: "700",
  },

  progressPercentage: {
    color: "#c4b5fd",
    fontSize: 22,
    fontWeight: "800",
  },

  progressTrack: {
    height: 8,

    backgroundColor:
      "rgba(255,255,255,0.08)",

    borderRadius: 10,
    overflow: "hidden",
  },

  progressFill: {
    height: "100%",
    borderRadius: 10,
  },

  progressSteps: {
    flexDirection: "row",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 15,
  },

  progressStep: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },

  progressStepText: {
    color: "#94a3b8",
    fontSize: 11,
    fontWeight: "500",
  },

  completedStepText: {
    color: "#86efac",
  },


  // ========================================
  // FORM PANELS
  // ========================================

  formPanel: {
    backgroundColor:
      "rgba(255,255,255,0.04)",

    borderWidth: 1,

    borderColor:
      "rgba(255,255,255,0.11)",

    borderRadius: 22,
    marginBottom: 20,
    overflow: "hidden",
  },

  panelHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 17,

    backgroundColor:
      "rgba(139,92,246,0.045)",

    borderBottomWidth: 1,

    borderBottomColor:
      "rgba(255,255,255,0.08)",
  },

  sectionIcon: {
    width: 46,
    height: 46,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",

    borderWidth: 1,

    borderColor:
      "rgba(167,139,250,0.22)",
  },

  panelHeadingInfo: {
    flex: 1,
    minWidth: 0,
  },

  sectionNumber: {
    color: "#a78bfa",
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1.5,
    marginBottom: 5,
  },

  panelTitle: {
    color: "#f1f5f9",
    fontSize: 17,
    fontWeight: "700",
  },

  panelSubtitle: {
    color: "#94a3b8",
    fontSize: 11,
    lineHeight: 18,
    marginTop: 5,
  },

  completedIcon: {
    width: 27,
    height: 27,
    borderRadius: 14,

    backgroundColor:
      "rgba(34,197,94,0.10)",

    borderWidth: 1,

    borderColor:
      "rgba(74,222,128,0.22)",

    justifyContent: "center",
    alignItems: "center",
  },

  panelBody: {
    padding: 16,
  },


  // ========================================
  // FORM LABELS
  // ========================================

  labelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 13,
  },

  label: {
    color: "#e2e8f0",
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 10,
  },

  required: {
    color: "#fb7185",
  },

  serviceCountBadge: {
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 8,
    marginBottom: 8,

    backgroundColor:
      "rgba(139,92,246,0.10)",

    borderWidth: 1,

    borderColor:
      "rgba(167,139,250,0.18)",
  },

  serviceCount: {
    color: "#c4b5fd",
    fontSize: 10,
    fontWeight: "600",
  },


  // ========================================
  // SERVICE SELECTION
  // ========================================

  servicesContainer: {
    gap: 11,
  },

  serviceCard: {
    position: "relative",

    backgroundColor:
      "rgba(8,15,30,0.45)",

    borderWidth: 1,

    borderColor:
      "rgba(255,255,255,0.10)",

    borderRadius: 15,
    padding: 13,
    minHeight: 77,

    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    overflow: "hidden",
  },

  selectedService: {
    borderColor: "#a78bfa",

    backgroundColor:
      "rgba(139,92,246,0.06)",
  },

  serviceIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,

    backgroundColor:
      "rgba(148,163,184,0.07)",

    borderWidth: 1,

    borderColor:
      "rgba(148,163,184,0.12)",

    alignItems: "center",
    justifyContent: "center",
  },

  selectedServiceIcon: {
    backgroundColor:
      "rgba(139,92,246,0.15)",

    borderColor:
      "rgba(167,139,250,0.25)",
  },

  serviceInfo: {
    flex: 1,
    minWidth: 0,
  },

  serviceName: {
    color: "#f1f5f9",
    fontSize: 14,
    fontWeight: "700",
  },

  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginTop: 8,
  },

  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },

  serviceStatus: {
    fontSize: 11,
    fontWeight: "600",
    textTransform: "capitalize",
  },

  radio: {
    width: 23,
    height: 23,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "#475569",
    justifyContent: "center",
    alignItems: "center",
  },

  selectedRadio: {
    borderColor: "#a78bfa",
    backgroundColor: "#8b5cf6",
  },


  // ========================================
  // SELECTED SERVICE INFORMATION
  // ========================================

  selectionInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,

    backgroundColor:
      "rgba(34,197,94,0.06)",

    borderWidth: 1,

    borderColor:
      "rgba(74,222,128,0.18)",

    borderRadius: 13,
    padding: 13,
    marginTop: 15,
  },

  selectionContent: {
    flex: 1,
    minWidth: 0,
  },

  selectionLabel: {
    color: "#86efac",
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1,
    marginBottom: 5,
  },

  selectionValue: {
    color: "#e2e8f0",
    fontSize: 13,
    fontWeight: "600",
  },


  // ========================================
  // FORM INPUTS
  // ========================================

  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    minHeight: 54,
    paddingHorizontal: 13,

    backgroundColor:
      "rgba(8,15,30,0.55)",

    borderWidth: 1,

    borderColor:
      "rgba(255,255,255,0.13)",

    borderRadius: 13,
  },

  focusedInput: {
    borderColor: "#a78bfa",

    backgroundColor:
      "rgba(139,92,246,0.07)",
  },

  input: {
    flex: 1,
    minWidth: 0,
    minHeight: 52,
    paddingVertical: 13,
    color: "#f1f5f9",
    fontSize: 13,
  },

  textAreaWrapper: {
    backgroundColor:
      "rgba(8,15,30,0.55)",

    borderWidth: 1,

    borderColor:
      "rgba(255,255,255,0.13)",

    borderRadius: 15,
    padding: 13,
  },

  textAreaHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 11,
    paddingBottom: 11,

    borderBottomWidth: 1,

    borderBottomColor:
      "rgba(255,255,255,0.07)",
  },

  textAreaLabel: {
    color: "#94a3b8",
    fontSize: 11,
    fontWeight: "600",
  },

  textArea: {
    minHeight: 125,
    color: "#f1f5f9",
    fontSize: 13,
    lineHeight: 22,
    padding: 0,
  },

  inputFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 10,
    marginTop: 9,
    marginBottom: 18,
  },

  inputHint: {
    flex: 1,
    color: "#94a3b8",
    fontSize: 10,
    lineHeight: 17,
  },

  characterCount: {
    color: "#a5b4fc",
    fontSize: 10,
    fontWeight: "500",
  },


  // ========================================
  // SEVERITY CARDS
  // ========================================

  severityRow: {
    flexDirection: "row",
    gap: 9,
  },

  severityButton: {
    flex: 1,
    minWidth: 0,
    minHeight: 125,

    backgroundColor:
      "rgba(8,15,30,0.40)",

    borderWidth: 1,

    borderColor:
      "rgba(255,255,255,0.10)",

    borderRadius: 15,
    paddingVertical: 14,
    paddingHorizontal: 5,
    alignItems: "center",
    justifyContent: "center",
  },

  severityIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },

  severityText: {
    fontSize: 12,
    fontWeight: "700",
    textAlign: "center",
  },

  severityCheck: {
    marginTop: 10,
  },

  severityInfo: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    padding: 13,
    borderWidth: 1,
    borderRadius: 13,
    marginTop: 15,
  },

  severityInfoContent: {
    flex: 1,
  },

  severityInfoTitle: {
    fontSize: 12,
    fontWeight: "700",
    marginBottom: 6,
  },

  severityInfoText: {
    color: "#cbd5e1",
    fontSize: 11,
    lineHeight: 19,
  },


  // ========================================
  // AUTOMATIC ASSIGNMENT PANEL
  // ========================================

  infoBox: {
    position: "relative",
    padding: 18,
    marginBottom: 22,

    backgroundColor:
      "rgba(34,211,238,0.025)",

    borderWidth: 1,

    borderColor:
      "rgba(34,211,238,0.18)",

    borderRadius: 22,
    overflow: "hidden",
  },

  infoHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 15,
  },

  infoIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,

    backgroundColor:
      "rgba(34,211,238,0.10)",

    borderWidth: 1,

    borderColor:
      "rgba(34,211,238,0.22)",

    alignItems: "center",
    justifyContent: "center",
  },

  infoHeadingContent: {
    flex: 1,
    minWidth: 0,
  },

  infoEyebrow: {
    color: "#67e8f9",
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1.2,
    marginBottom: 6,
  },

  infoTitle: {
    color: "#e2e8f0",
    fontSize: 15,
    fontWeight: "700",
    lineHeight: 22,
  },

  infoText: {
    color: "#94a3b8",
    fontSize: 12,
    lineHeight: 22,
  },

  infoDivider: {
    height: 1,

    backgroundColor:
      "rgba(255,255,255,0.09)",

    marginVertical: 17,
  },


  // ========================================
  // ASSIGNMENT WORKFLOW
  // ========================================

  workflowRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },

  workflowIconColumn: {
    width: 36,
    alignItems: "center",
  },

  workflowIcon: {
    width: 36,
    height: 36,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  workflowLine: {
    width: 1,
    height: 19,

    backgroundColor:
      "rgba(34,211,238,0.22)",

    marginVertical: 4,
  },

  workflowText: {
    flex: 1,
    color: "#cbd5e1",
    fontSize: 12,
    fontWeight: "600",
    lineHeight: 19,
    paddingTop: 8,
  },

  trackingInfo: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },

  trackingText: {
    flex: 1,
    color: "#94a3b8",
    fontSize: 11,
    lineHeight: 20,
  },


  // ========================================
  // FORM ACTION PANEL
  // ========================================

  actionPanel: {
    backgroundColor:
      "rgba(255,255,255,0.035)",

    borderWidth: 1,

    borderColor:
      "rgba(255,255,255,0.10)",

    borderRadius: 22,
    padding: 17,
  },

  actionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 19,
  },

  actionHeaderContent: {
    flex: 1,
  },

  actionTitle: {
    color: "#f1f5f9",
    fontSize: 14,
    fontWeight: "700",
  },

  requiredText: {
    color: "#94a3b8",
    fontSize: 11,
    lineHeight: 18,
    marginTop: 5,
  },


  // ========================================
  // SUBMIT BUTTON
  // ========================================

  submitWrapper: {
    borderRadius: 15,

    shadowColor: "#8b5cf6",

    shadowOffset: {
      width: 0,
      height: 7,
    },

    shadowOpacity: 0.30,
    shadowRadius: 15,
    elevation: 5,
  },

  submitGradient: {
    borderRadius: 15,
    overflow: "hidden",

    borderWidth: 1,

    borderColor:
      "rgba(196,181,253,0.28)",
  },

  submitButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    minHeight: 57,
    paddingHorizontal: 12,
    paddingVertical: 13,
  },

  submitText: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "700",
  },

  submittingContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },

  disabledButton: {
    opacity: 0.5,
  },


  // ========================================
  // CANCEL BUTTON
  // ========================================

  cancelButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    minHeight: 49,
    marginTop: 12,

    backgroundColor:
      "rgba(255,255,255,0.035)",

    borderWidth: 1,

    borderColor:
      "rgba(255,255,255,0.12)",

    borderRadius: 13,
  },

  cancelText: {
    color: "#94a3b8",
    fontSize: 13,
    fontWeight: "600",
  },


  // ========================================
  // LOADING STATE
  // ========================================

  loadingBox: {
    minHeight: 130,
    paddingVertical: 28,
    justifyContent: "center",
    alignItems: "center",
  },

  loadingText: {
    color: "#94a3b8",
    fontSize: 12,
    marginTop: 13,
  },


  // ========================================
  // ERROR MESSAGE
  // ========================================

  errorBox: {
    backgroundColor:
      "rgba(244,63,94,0.08)",

    borderWidth: 1,

    borderColor:
      "rgba(244,63,94,0.23)",

    borderLeftWidth: 3,
    borderLeftColor: "#fb7185",
    borderRadius: 13,
    padding: 14,
    marginBottom: 16,
  },

  errorHeading: {
    color: "#fda4af",
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 7,
  },

  errorText: {
    color: "#fecdd3",
    fontSize: 12,
    lineHeight: 20,
  },

  retryText: {
    color: "#fb7185",
    fontSize: 12,
    fontWeight: "700",
    marginTop: 12,
  },


  // ========================================
  // EMPTY STATE
  // ========================================

  emptyBox: {
    alignItems: "center",
    padding: 22,

    backgroundColor:
      "rgba(139,92,246,0.05)",

    borderWidth: 1,

    borderColor:
      "rgba(167,139,250,0.16)",

    borderRadius: 16,
  },

  emptyIcon: {
    width: 45,
    height: 45,
    borderRadius: 14,

    backgroundColor:
      "rgba(139,92,246,0.12)",

    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },

  emptyIconText: {
    color: "#c4b5fd",
    fontSize: 23,
    fontWeight: "700",
  },

  emptyTitle: {
    color: "#e2e8f0",
    fontSize: 14,
    fontWeight: "700",
    textAlign: "center",
  },

  emptyText: {
    color: "#94a3b8",
    fontSize: 12,
    lineHeight: 20,
    marginTop: 7,
    textAlign: "center",
  },

  emptyButton: {
    marginTop: 15,
    paddingHorizontal: 15,
    paddingVertical: 11,

    backgroundColor:
      "rgba(139,92,246,0.12)",

    borderWidth: 1,

    borderColor:
      "rgba(167,139,250,0.20)",

    borderRadius: 10,
  },

  refreshText: {
    color: "#c4b5fd",
    fontSize: 12,
    fontWeight: "700",
  },


  // ========================================
  // FOOTER
  // ========================================

  footerContainer: {
    marginTop: 27,
    paddingTop: 22,
    alignItems: "center",

    borderTopWidth: 1,

    borderTopColor:
      "rgba(255,255,255,0.08)",
  },

  footerBrand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },

  footerBrandText: {
    color: "#c4b5fd",
    fontSize: 15,
    fontWeight: "700",
  },

  footer: {
    color: "#94a3b8",
    fontSize: 11,
    textAlign: "center",
    marginTop: 8,
  },

  copyright: {
    color: "#78869e",
    fontSize: 10,
    marginTop: 8,
    textAlign: "center",
  },

});