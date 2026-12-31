
import { useEffect, useMemo, useState } from "react";

import {
  checkBackendHealth,
  getIncidents,
  updateIncidentStatus,
  createIncident,
  getIncidentById,
  updateInvestigationNotes,
  getAuthToken,
  logoutUser,
  getAnalysts,
  assignAnalyst,
  getIncidentRecommendations,
  getIncidentActivities,
  lookupThreatIntelligence,

  // Response Action Tracking
  createResponseAction,
  getResponseActions,
  approveResponseAction,
  rejectResponseAction,
  startResponseAction,
  completeResponseAction,
  failResponseAction,
  generateIncidentPlaybook
} from "./services/api";

import Auth from "./Auth";
import ResetPassword from "./ResetPassword";
import "./App.css";

// ============================================
// NAVIGATION
// ============================================

const navigation = [
  { name: "Overview", icon: "grid" },
  { name: "Incidents", icon: "alert" },
  { name: "Threat Intelligence", icon: "shield" },
  { name: "Reports", icon: "chart" },
  { name: "Settings", icon: "settings" },
];

// ============================================
// ICON COMPONENT
// ============================================

function Icon({ name, size = 18 }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  };

  const paths = {
    grid: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
      </>
    ),
    alert: (
      <>
        <path d="M12 3 2.5 20h19L12 3Z" />
        <path d="M12 9v5" />
        <path d="M12 17h.01" />
      </>
    ),
    shield: (
      <>
        <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
        <path d="m9 12 2 2 4-4" />
      </>
    ),
    chart: (
      <>
        <path d="M3 3v18h18" />
        <path d="m7 14 4-4 4 3 6-7" />
      </>
    ),
    settings: (
      <>
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-1.7 1.7-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5v.2h-2.4v-.2a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1L8 17l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H6.7v-2.4h.2a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.9L8 8.6l1.7-1.7.1.1a1.7 1.7 0 0 0 1.9.3 1.7 1.7 0 0 0 1-1.5v-.2h2.4v.2a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1 1.7 1.7-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.5 1h.2V14h-.2a1.7 1.7 0 0 0-1.5 1Z" />
      </>
    ),
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    arrow: <path d="M5 12h14m-6-6 6 6-6 6" />,
    logout: (
      <>
        <path d="M10 17l5-5-5-5" />
        <path d="M15 12H3" />
        <path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" />
      </>
    ),
    search: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-4-4" />
      </>
    ),
    bell: (
      <>
        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
        <path d="M10 21h4" />
      </>
    ),
    plus: <path d="M12 5v14m-7-7h14" />,
    back: <path d="m15 18-6-6 6-6" />,
  };

  return <svg {...common}>{paths[name] || null}</svg>;
}

// ============================================
// METRIC CARD
// ============================================

function MetricCard({
  title,
  value,
  change,
  icon,
  color,
  description,
}) {
  return (
    <div className="metric-card">
      <div className="metric-card-top">
        <span className="metric-title">{title}</span>
        <span className={`metric-icon ${color || ""}`}>
          <Icon name={icon} size={19} />
        </span>
      </div>

      <div className="metric-value">{value}</div>

      <div className="metric-bottom">
        <span className="metric-change">{change}</span>
        <span className="metric-description">{description}</span>
      </div>
    </div>
  );
}

// ============================================
// ACTIVITY CHART
// ============================================

function ActivityChart() {
  const bars = [35, 55, 42, 75, 48, 65, 88, 52, 70, 45, 80, 60];

  return (
    <section className="panel activity-panel">
      <div className="panel-heading">
        <div>
          <h2>Security activity</h2>
          <p>Incident activity overview</p>
        </div>
        <span className="panel-period">Last 12 periods</span>
      </div>

      <div className="activity-chart">
        {bars.map((height, index) => (
          <div className="activity-bar-wrapper" key={index}>
            <div
              className="activity-bar"
              style={{ height: `${height}%` }}
            />
          </div>
        ))}
      </div>

      <div className="chart-labels">
        <span>Start</span>
        <span>Activity</span>
        <span>Latest</span>
      </div>
    </section>
  );
}

// ============================================
// SEVERITY PANEL
// ============================================

function SeverityPanel({ incidents }) {
  const counts = {
    CRITICAL: 0,
    HIGH: 0,
    MEDIUM: 0,
    LOW: 0,
  };

  incidents.forEach((incident) => {
    const severity = String(incident.severity || "").toUpperCase();

    if (counts[severity] !== undefined) {
      counts[severity] += 1;
    }
  });

  const total = incidents.length || 1;

  return (
    <section className="panel severity-panel">
      <div className="panel-heading">
        <div>
          <h2>Incident severity</h2>
          <p>Distribution by severity</p>
        </div>
      </div>

      <div className="severity-list">
        {Object.entries(counts).map(([severity, count]) => (
          <div className="severity-item" key={severity}>
            <div className="severity-item-top">
              <span className={`severity-badge ${severity.toLowerCase()}`}>
                {severity}
              </span>
              <strong>{count}</strong>
            </div>

            <div className="severity-progress">
              <div
                className={`severity-progress-fill ${severity.toLowerCase()}`}
                style={{ width: `${(count / total) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

// ============================================
// MAIN APP
// ============================================

function App() {
  // ------------------------------------------
  // AUTHENTICATION
  // ------------------------------------------

  const [isAuthenticated, setIsAuthenticated] = useState(
    () => Boolean(getAuthToken())
  );

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem("soc_user")) || null;
    } catch {
      return null;
    }
  });

  // ------------------------------------------
  // DASHBOARD STATE
  // ------------------------------------------

  const [activePage, setActivePage] = useState("Overview");

  const [incidents, setIncidents] = useState([]);
  const [incidentsLoading, setIncidentsLoading] = useState(true);
  const [incidentsError, setIncidentsError] = useState("");

  const [backendStatus, setBackendStatus] = useState("Checking");

  const [query, setQuery] = useState("");
  const [severityFilter, setSeverityFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [assignedAnalystFilter, setAssignedAnalystFilter] = useState("ALL");
  const [sortOrder, setSortOrder] = useState("OLDEST");

  const [sidebarOpen, setSidebarOpen] = useState(false);

  // ------------------------------------------
  // CREATE INCIDENT STATE
  // ------------------------------------------

  const [showCreateIncident, setShowCreateIncident] = useState(false);

  const [newIncident, setNewIncident] = useState({
    title: "",
    sourceIp: "",
    severity: "MEDIUM",
    description: "",
  });

  const [creatingIncident, setCreatingIncident] = useState(false);
  const [createIncidentError, setCreateIncidentError] = useState("");
  const [createIncidentSuccess, setCreateIncidentSuccess] = useState("");

  // ------------------------------------------
  // INCIDENT DETAILS STATE
  // ------------------------------------------

  const [selectedIncident, setSelectedIncident] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");

  // ------------------------------------------
  // INCIDENT ACTIVITY TIMELINE STATE
  // ------------------------------------------

  const [incidentActivities, setIncidentActivities] = useState([]);
  const [activitiesLoading, setActivitiesLoading] = useState(false);
  const [activitiesError, setActivitiesError] = useState("");

  // ------------------------------------------
  // AI RESPONSE RECOMMENDATIONS STATE
  // ------------------------------------------

  const [recommendations, setRecommendations] = useState(null);
  const [recommendationsLoading, setRecommendationsLoading] = useState(false);
  const [recommendationsError, setRecommendationsError] = useState("");

  // ------------------------------------------
  // THREAT INTELLIGENCE STATE
  // ------------------------------------------

  const [threatIntelligence, setThreatIntelligence] = useState(null);
  const [threatIntelLoading, setThreatIntelLoading] = useState(false);
  const [threatIntelError, setThreatIntelError] = useState("");

  // ------------------------------------------
  // INVESTIGATION NOTES STATE
  // ------------------------------------------

  const [investigationNotes, setInvestigationNotes] = useState("");
  const [savingNotes, setSavingNotes] = useState(false);
  const [notesMessage, setNotesMessage] = useState("");

  // ------------------------------------------
  // ANALYST ASSIGNMENT STATE
  // ------------------------------------------

  const [analysts, setAnalysts] = useState([]);
  const [selectedAnalystId, setSelectedAnalystId] = useState("");
  const [loadingAnalysts, setLoadingAnalysts] = useState(false);
  const [assigningAnalyst, setAssigningAnalyst] = useState(false);
  const [assignmentMessage, setAssignmentMessage] = useState("");

  // ------------------------------------------
  // RESPONSE ACTION TRACKING STATE
  // ------------------------------------------

  const [responseActions, setResponseActions] = useState([]);
  const [responseActionsLoading, setResponseActionsLoading] = useState(false);
  const [responseActionError, setResponseActionError] = useState("");
  const [responseActionMessage, setResponseActionMessage] = useState("");
  const [responseActionTitle, setResponseActionTitle] = useState("");
  const [responseActionDescription, setResponseActionDescription] = useState("");

  const [creatingResponseAction, setCreatingResponseAction] = useState(false);
  const [processingResponseAction, setProcessingResponseAction] = useState(null);

  const [reviewNotes, setReviewNotes] = useState({});
  const [executionNotes, setExecutionNotes] = useState({});
  const [playbookLoading, setPlaybookLoading] = useState(false);
  const [playbookMessage, setPlaybookMessage] = useState("");
  const [playbookError, setPlaybookError] = useState("");

  const isAdmin =
    String(currentUser?.role || "").toUpperCase() === "ADMIN";



  // ==========================================
  // CHECK BACKEND HEALTH
  // ==========================================

  useEffect(() => {
    if (!isAuthenticated) return;

    let isMounted = true;

    const checkHealth = async () => {
      try {
        await checkBackendHealth();

        if (isMounted) {
          setBackendStatus("Online");
        }
      } catch (error) {
        console.error("Backend health check failed:", error);

        if (isMounted) {
          setBackendStatus("Offline");
        }
      }
    };

    checkHealth();

    return () => {
      isMounted = false;
    };
  }, [isAuthenticated]);

  useEffect(() => {
    if (selectedIncident?.id) {
      loadResponseActions(selectedIncident.id);
    } else {
      setResponseActions([]);
    }
  }, [selectedIncident?.id]);

  // ==========================================
  // LOAD INCIDENT ACTIVITY TIMELINE
  // ==========================================

  useEffect(() => {
    if (!selectedIncident?.id) {
      setIncidentActivities([]);
      setActivitiesError("");
      setActivitiesLoading(false);
      return;
    }

    let isMounted = true;

    const loadActivities = async () => {
      try {
        setActivitiesLoading(true);
        setActivitiesError("");

        const data = await getIncidentActivities(selectedIncident.id);

        if (isMounted) {
          setIncidentActivities(
            Array.isArray(data) ? data : []
          );
        }
      } catch (error) {
        console.error("Failed to load incident activities:", error);

        if (isMounted) {
          setActivitiesError(
            error.message || "Unable to load incident activity history."
          );
          setIncidentActivities([]);
        }
      } finally {
        if (isMounted) {
          setActivitiesLoading(false);
        }
      }
    };

    loadActivities();

    return () => {
      isMounted = false;
    };
  }, [selectedIncident?.id]);

  // ==========================================
  // FETCH INCIDENTS
  // ==========================================

  useEffect(() => {
    if (!isAuthenticated) return;

    let isMounted = true;

    const loadIncidents = async () => {
      try {
        setIncidentsLoading(true);
        setIncidentsError("");

        const data = await getIncidents();

        if (isMounted) {
          setIncidents(Array.isArray(data) ? data : []);
        }
      } catch (error) {
        console.error("Failed to fetch incidents:", error);

        if (isMounted) {
          setIncidentsError(
            error.message || "Unable to load incidents."
          );
        }
      } finally {
        if (isMounted) {
          setIncidentsLoading(false);
        }
      }
    };

    loadIncidents();

    return () => {
      isMounted = false;
    };
  }, [isAuthenticated]);

  // ============================================
  // LOAD ANALYST DIRECTORY FOR ADMIN
  // ============================================

  useEffect(() => {
    if (!isAuthenticated || !isAdmin) return;

    const loadAnalysts = async () => {
      try {
        setLoadingAnalysts(true);

        const data = await getAnalysts();

        setAnalysts(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Failed to load analysts:", error);
      } finally {
        setLoadingAnalysts(false);
      }
    };

    loadAnalysts();
  }, [isAuthenticated, isAdmin]);

  // ==========================================
  // AUTHENTICATION SUCCESS
  // ==========================================

  const handleAuthSuccess = (user) => {
    setIsAuthenticated(true);

    if (user && user.email && user.role) {
      const userData = {
        username: user.username,
        email: user.email,
        role: user.role,
      };

      sessionStorage.setItem(
        "soc_user",
        JSON.stringify(userData)
      );

      setCurrentUser(userData);
    } else {
      setCurrentUser(null);
      console.error("User information missing:", user);
    }
  };

  // ==========================================
  // LOGOUT
  // ==========================================

  const handleLogout = async () => {
    try {
      await logoutUser();
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      setIsAuthenticated(false);
      setCurrentUser(null);
      setIncidents([]);
      setSelectedIncident(null);
      setActivePage("Overview");
      sessionStorage.removeItem("soc_user");
    }
  };

  // ==========================================
  // UPDATE INCIDENT STATUS
  // ==========================================

  const handleStatusChange = async (id, newStatus) => {
    try {
      console.log("Requested update:", { id, newStatus });

      await updateIncidentStatus(id, newStatus);

      const updatedIncidents = await getIncidents();

      setIncidents(updatedIncidents);

      if (selectedIncident?.id === id) {
        const updatedSelected = await getIncidentById(id);
        setSelectedIncident(updatedSelected);
      }

      console.log("Incident status updated successfully:", {
        id,
        newStatus,
      });
    } catch (error) {
      console.error("Status update failed:", error);

      alert(error.message || "Unable to update incident status.");
    }
  };



  // ==========================================
  // OPEN INCIDENT DETAILS
  // ==========================================

  const handleOpenIncident = async (id) => {
    setActivePage("Incident details");
    setDetailsLoading(true);
    setRecommendations(null);
    setRecommendationsLoading(true);
    setRecommendationsError("");
    setThreatIntelligence(null);
    setThreatIntelError("");
    setThreatIntelLoading(false);
    setDetailsError("");
    setNotesMessage("");
    setAssignmentMessage("");
    setSelectedIncident(null);
    setInvestigationNotes("");
    setSelectedAnalystId("");
    setAnalysts([]);

    try {
      const incident = await getIncidentById(id);

      setSelectedIncident(incident);
      try {
        const recommendationData = await getIncidentRecommendations(id);
        setRecommendations(recommendationData);
      } catch (error) {
        console.error("Failed to load AI recommendations:", error);
        setRecommendationsError(
          error.message || "Unable to load AI recommendations."
        );
      } finally {
        setRecommendationsLoading(false);
      }
      setInvestigationNotes(incident.investigationNotes || "");

      if (isAdmin) {
        setLoadingAnalysts(true);

        try {
          const analystData = await getAnalysts();

          setAnalysts(
            Array.isArray(analystData) ? analystData : []
          );
        } catch (error) {
          console.error("Failed to load analysts:", error);

          setAssignmentMessage(
            error.message || "Unable to load analyst directory."
          );
        } finally {
          setLoadingAnalysts(false);
        }
      }
    } catch (error) {
      console.error("Failed to load incident details:", error);

      setDetailsError(
        error.message || "Unable to load incident details."
      );
    } finally {
      setDetailsLoading(false);
    }
  };



  // ==========================================
  // THREAT INTELLIGENCE LOOKUP
  // ==========================================

  const handleThreatIntelligenceLookup = async () => {
    if (!selectedIncident) return;

    try {
      setThreatIntelLoading(true);
      setThreatIntelError("");
      setThreatIntelligence(null);

      const result = await lookupThreatIntelligence(selectedIncident.id);

      setThreatIntelligence(result);
    } catch (error) {
      console.error("Threat intelligence lookup failed:", error);

      setThreatIntelError(
        error.message || "Unable to perform threat intelligence lookup."
      );
    } finally {
      setThreatIntelLoading(false);
    }
  };

  // ==========================================
  // RESPONSE ACTION TRACKING
  // ==========================================

  const loadResponseActions = async (incidentId) => {
    if (!incidentId) return;

    try {
      setResponseActionsLoading(true);
      setResponseActionError("");

      const data = await getResponseActions(incidentId);

      setResponseActions(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to load response actions:", error);
      setResponseActionError(
        error.message || "Unable to load response actions."
      );
    } finally {
      setResponseActionsLoading(false);
    }
  };

  const refreshResponseActions = async () => {
    if (!selectedIncident) return;

    await loadResponseActions(selectedIncident.id);
  };

  const handleCreateResponseAction = async (actionTitle, description) => {
    if (!selectedIncident || !actionTitle.trim()) {
      setResponseActionError("Please enter an action title.");
      return;
    }

    try {
      setCreatingResponseAction(true);
      setResponseActionError("");
      setResponseActionMessage("");

      await createResponseAction(
        selectedIncident.id,
        actionTitle.trim(),
        description.trim()
      );

      await refreshResponseActions();

      setResponseActionMessage(
        "Response action created successfully."
      );
    } catch (error) {
      console.error("Response action creation failed:", error);
      setResponseActionError(
        error.message || "Unable to create response action."
      );
    } finally {
      setCreatingResponseAction(false);
    }
  };

  const handleReviewResponseAction = async (actionId, decision) => {
    if (!isAdmin) return;

    try {
      setProcessingResponseAction(actionId);
      setResponseActionError("");
      setResponseActionMessage("");

      const notes = reviewNotes[actionId] || "";

      if (decision === "approve") {
        await approveResponseAction(actionId, notes);
      } else if (decision === "reject") {
        await rejectResponseAction(actionId, notes);
      } else {
        return;
      }

      await refreshResponseActions();

      setResponseActionMessage(
        decision === "approve"
          ? "Response action approved successfully."
          : "Response action rejected successfully."
      );
    } catch (error) {
      console.error("Response action review failed:", error);
      setResponseActionError(
        error.message || "Unable to review response action."
      );
    } finally {
      setProcessingResponseAction(null);
    }
  };

  const handleStartResponseAction = async (actionId) => {
    try {
      setProcessingResponseAction(actionId);
      setResponseActionError("");
      setResponseActionMessage("");

      await startResponseAction(actionId);
      await refreshResponseActions();

      setResponseActionMessage(
        "Response action started successfully."
      );
    } catch (error) {
      console.error("Failed to start response action:", error);
      setResponseActionError(
        error.message || "Unable to start response action."
      );
    } finally {
      setProcessingResponseAction(null);
    }
  };

  const handleFinishResponseAction = async (actionId, result) => {
    try {
      setProcessingResponseAction(actionId);
      setResponseActionError("");
      setResponseActionMessage("");

      const notes = executionNotes[actionId] || "";

      if (result === "complete") {
        await completeResponseAction(actionId, notes);
      } else if (result === "fail") {
        await failResponseAction(actionId, notes);
      } else {
        return;
      }

      await refreshResponseActions();

      setResponseActionMessage(
        result === "complete"
          ? "Response action completed successfully."
          : "Response action marked as failed."
      );
    } catch (error) {
      console.error("Response action update failed:", error);
      setResponseActionError(
        error.message || "Unable to update response action."
      );
    } finally {
      setProcessingResponseAction(null);
    }
  };

  // ==========================================
  // RESPONSE PLAYBOOK GENERATION
  // ==========================================

  const handleGeneratePlaybook = async () => {
    if (!selectedIncident) return;

    try {
      setPlaybookLoading(true);
      setPlaybookError("");
      setPlaybookMessage("");

      const generatedActions = await generateIncidentPlaybook(
        selectedIncident.id
      );

      await refreshResponseActions();

      setPlaybookMessage(
        `${generatedActions.length} playbook actions are ready. Existing actions were reused where available.`
      );

    } catch (error) {
      console.error("Playbook generation failed:", error);

      setPlaybookError(
        error.message || "Unable to generate response playbook."
      );

    } finally {
      setPlaybookLoading(false);
    }
  };

  // ==========================================
  // SAVE INVESTIGATION NOTES
  // ==========================================

  const handleSaveNotes = async () => {
    if (!selectedIncident) return;

    try {
      setSavingNotes(true);
      setNotesMessage("");

      const updatedIncident = await updateInvestigationNotes(
        selectedIncident.id,
        investigationNotes
      );

      setSelectedIncident(updatedIncident);

      setInvestigationNotes(
        updatedIncident.investigationNotes || ""
      );

      setNotesMessage("Investigation notes saved successfully.");
    } catch (error) {
      console.error("Failed to save investigation notes:", error);

      setNotesMessage(
        error.message || "Unable to save investigation notes."
      );
    } finally {
      setSavingNotes(false);
    }
  };



  // ==========================================
  // ASSIGN ANALYST
  // ==========================================


  // ==========================================
  // ASSIGN ANALYST
  // ==========================================

  const handleAssignAnalyst = async () => {
    if (!selectedIncident || !selectedAnalystId || !isAdmin) {
      return;
    }

    try {
      setAssigningAnalyst(true);
      setAssignmentMessage("");

      await assignAnalyst(
        selectedIncident.id,
        Number(selectedAnalystId)
      );

      const updatedIncident = await getIncidentById(
        selectedIncident.id
      );

      setSelectedIncident(updatedIncident);

      // Refresh dashboard incidents and analyst workload.
      const updatedIncidents = await getIncidents();
      setIncidents(updatedIncidents);

      setAssignmentMessage(
        "Analyst assigned successfully."
      );

      setSelectedAnalystId("");

    } catch (error) {
      console.error("Analyst assignment failed:", error);

      setAssignmentMessage(
        error.message || "Unable to assign analyst."
      );

    } finally {
      setAssigningAnalyst(false);
    }
  };


  // ==========================================
  // CREATE INCIDENT
  // ==========================================

  const handleCreateIncident = async (event) => {
    event.preventDefault();

    try {
      setCreatingIncident(true);
      setCreateIncidentError("");
      setCreateIncidentSuccess("");

      await createIncident(newIncident);

      const updatedIncidents = await getIncidents();

      setIncidents(updatedIncidents);

      setNewIncident({
        title: "",
        sourceIp: "",
        severity: "MEDIUM",
        description: "",
      });

      setShowCreateIncident(false);

      setCreateIncidentSuccess(
        "Incident created successfully."
      );
    } catch (error) {
      console.error("Incident creation failed:", error);

      setCreateIncidentError(
        error.message || "Unable to create incident."
      );
    } finally {
      setCreatingIncident(false);
    }
  };

  // ==========================================
  // FILTER AND SORT INCIDENTS
  // ==========================================

  const filteredIncidents = useMemo(() => {
    return [...incidents]
      .filter((incident) => {
        const searchText = query.toLowerCase();

        // Search by title, source IP, or incident ID
        const matchesSearch =
          String(incident.title || "")
            .toLowerCase()
            .includes(searchText) ||
          String(incident.source || incident.sourceIp || "")
            .toLowerCase()
            .includes(searchText) ||
          String(incident.id || "").includes(searchText);

        // Severity filter
        const matchesSeverity =
          severityFilter === "ALL" ||
          String(incident.severity || "").toUpperCase() ===
          severityFilter;

        // Status filter
        const matchesStatus =
          statusFilter === "ALL" ||
          String(incident.status || "").toUpperCase() ===
          statusFilter;

        // ADMIN-only analyst filter
        const matchesAnalyst =
          !isAdmin ||
          assignedAnalystFilter === "ALL" ||
          String(incident.assignedAnalyst?.username || "") ===
          assignedAnalystFilter;

        return (
          matchesSearch &&
          matchesSeverity &&
          matchesStatus &&
          matchesAnalyst
        );
      })
      .sort((a, b) => {
        return sortOrder === "NEWEST"
          ? Number(b.id) - Number(a.id)
          : Number(a.id) - Number(b.id);
      });
  },
    [
      incidents,
      query,
      severityFilter,
      statusFilter,
      assignedAnalystFilter,
      sortOrder,
      isAdmin,
    ]);

  // ============================================
  // INCIDENT ANALYTICS
  // ============================================



  const severityStats = useMemo(() => {
    const countBySeverity = (severity) =>
      incidents.filter(
        (incident) =>
          String(incident.severity || "")
            .trim()
            .toUpperCase() === severity
      ).length;

    return {
      CRITICAL: countBySeverity("CRITICAL"),
      HIGH: countBySeverity("HIGH"),
      MEDIUM: countBySeverity("MEDIUM"),
      LOW: countBySeverity("LOW"),
    };
  }, [incidents]);



  const statusStats = useMemo(() => {
    return {
      OPEN: incidents.filter(
        (incident) => incident.status === "OPEN"
      ).length,

      INVESTIGATING: incidents.filter(
        (incident) => incident.status === "INVESTIGATING"
      ).length,

      RESOLVED: incidents.filter(
        (incident) => incident.status === "RESOLVED"
      ).length,
    };
  }, [incidents]);


  // ============================================
  // ANALYST WORKLOAD
  // ============================================

  const analystWorkload = useMemo(() => {
    return analysts.map((analyst) => {
      const assignedCount = incidents.filter(
        (incident) =>
          incident.assignedAnalyst?.id === analyst.id
      ).length;

      return {
        id: analyst.id,
        username: analyst.username,
        assignedCount,
      };
    });
  }, [analysts, incidents]);

  // ============================================
  // INCIDENT TRENDS (LAST 7 DAYS)
  // ============================================

  const incidentTrends = useMemo(() => {
    const today = new Date();
    const lastSevenDays = [];

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);

      const dayStart = new Date(date);
      dayStart.setHours(0, 0, 0, 0);

      const dayEnd = new Date(date);
      dayEnd.setHours(23, 59, 59, 999);

      const count = incidents.filter((incident) => {
        if (!incident.createdAt) return false;

        const createdAt = new Date(incident.createdAt);

        return createdAt >= dayStart && createdAt <= dayEnd;
      }).length;

      lastSevenDays.push({
        date: date.toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
        }),
        count,
      });
    }

    return lastSevenDays;
  }, [incidents]);

  // ==========================================
  // DASHBOARD COUNTS
  // ==========================================

  const totalIncidents = incidents.length;

  const openIncidents = incidents.filter(
    (incident) =>
      String(incident.status).toUpperCase() === "OPEN"
  ).length;

  const criticalIncidents = incidents.filter(
    (incident) =>
      String(incident.severity).toUpperCase() === "CRITICAL"
  ).length;

  const resolvedIncidents = incidents.filter(
    (incident) =>
      String(incident.status).toUpperCase() === "RESOLVED"
  ).length;

  // ==========================================
  // PASSWORD RESET ROUTE
  // ==========================================

  if (window.location.pathname === "/reset-password") {
    return <ResetPassword />;
  }

  // ==========================================
  // AUTHENTICATION SCREEN
  // ==========================================

  if (!isAuthenticated) {
    return <Auth onAuthSuccess={handleAuthSuccess} />;
  }

  // ==========================================
  // MAIN UI
  // ==========================================

  return (
    <div className="soc-app">

      {/* SIDEBAR */}

      <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>

        <div className="sidebar-brand">
          <div className="brand-icon">
            <Icon name="shield" size={23} />
          </div>

          <div>
            <h2>Sentinel SOC</h2>
            <span>SECURITY OPERATIONS</span>
          </div>
        </div>

        <div className="sidebar-section-label">
          WORKSPACE
        </div>

        <nav className="sidebar-nav">
          {navigation.map((item) => (
            <button
              key={item.name}
              className={`nav-item ${activePage === item.name ? "active" : ""
                }`}
              onClick={() => {
                setActivePage(item.name);
                setSidebarOpen(false);
              }}
            >
              <Icon name={item.icon} size={18} />
              <span>{item.name}</span>

              {item.name === "Incidents" && (
                <span className="nav-count">
                  {totalIncidents}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-status">
            <span className="live-dot" />
            <span>Monitoring active</span>
          </div>

          <div className="sidebar-user">
            <div className="user-avatar">
              {(currentUser?.name || currentUser?.email || "U")
                .charAt(0)
                .toUpperCase()}
            </div>

            <div className="user-info">
              <strong>
                {currentUser?.name || "SOC User"}
              </strong>
              <span>
                {currentUser?.role || "Authenticated user"}
              </span>
            </div>

            <button
              className="logout-button"
              onClick={handleLogout}
              title="Logout"
              aria-label="Logout"
            >
              <Icon name="logout" size={17} />
            </button>
          </div>
        </div>
      </aside>

      {sidebarOpen && (
        <div
          className="sidebar-backdrop"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* MAIN AREA */}

      <main className="main-area">

        {/* TOPBAR */}

        <header className="topbar">

          <button
            className="mobile-menu-button"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            ☰
          </button>

          <div className="topbar-breadcrumb">
            Security Operations Center
            <span>/</span>
            {activePage}
          </div>

          <div className="topbar-actions">

            <div className="backend-indicator">
              <span
                className={`backend-dot ${backendStatus === "Online"
                  ? "online"
                  : backendStatus === "Offline"
                    ? "offline"
                    : ""
                  }`}
              />
              Backend {backendStatus}
            </div>

            <button
              className="notification-button"
              aria-label="Notifications"
              title="Notifications"
            >
              <Icon name="bell" size={19} />
            </button>

            <div className="topbar-profile">
              <div className="user-avatar">
                {(currentUser?.name || currentUser?.email || "U")
                  .charAt(0)
                  .toUpperCase()}
              </div>
            </div>

          </div>
        </header>

        {/* PAGE CONTENT */}

        <div className="page-content">

          {/* ================================= */}
          {/* INCIDENT DETAILS PAGE */}
          {/* ================================= */}

          {activePage === "Incident details" ? (

            <div className="incident-details-page">

              <div className="page-heading">
                <div>
                  <div className="eyebrow">
                    SECURITY OPERATIONS CENTER
                    <span className="live-dot" />
                    INCIDENT INVESTIGATION
                  </div>

                  <h1>Incident details</h1>

                  <p>
                    Review incident information and record
                    investigation findings.
                  </p>
                </div>

                <div className="heading-actions">
                  <button
                    className="secondary-button"
                    onClick={() => setActivePage("Overview")}
                  >
                    <Icon name="back" size={16} />
                    Back to dashboard
                  </button>
                </div>
              </div>

              {detailsLoading && (
                <section className="panel">
                  <p>Loading incident details...</p>
                </section>
              )}

              {detailsError && (
                <section className="panel">
                  <p className="form-error">{detailsError}</p>

                  <button
                    className="secondary-button"
                    onClick={() => setActivePage("Overview")}
                  >
                    Back to dashboard
                  </button>
                </section>
              )}

              {selectedIncident && !detailsLoading && (
                <>
                  <section className="panel incident-details-panel">

                    <div className="panel-heading">
                      <div>
                        <h2>
                          {selectedIncident.title}
                        </h2>

                        <p>
                          Incident ID: #{selectedIncident.id}
                        </p>
                      </div>

                      <span
                        className={`severity-badge ${String(selectedIncident.severity || "")
                          .toLowerCase()
                          }`}
                      >
                        {selectedIncident.severity}
                      </span>
                    </div>

                    <div className="incident-details-grid">

                      <div className="detail-item">
                        <span>Incident ID</span>
                        <strong>
                          #{selectedIncident.id}
                        </strong>
                      </div>

                      <div className="detail-item">
                        <span>Source IP Address</span>
                        <strong>
                          {selectedIncident.sourceIp || "—"}
                        </strong>
                      </div>

                      <div className="detail-item">
                        <span>Severity</span>
                        <strong>
                          {selectedIncident.severity || "—"}
                        </strong>
                      </div>

                      <div className="detail-item">
                        <span>Current Status</span>

                        <select
                          value={selectedIncident.status || "OPEN"}
                          onChange={async (event) => {
                            const newStatus = event.target.value;

                            await handleStatusChange(
                              selectedIncident.id,
                              newStatus
                            );

                            setSelectedIncident((previous) => ({
                              ...previous,
                              status: newStatus,
                            }));
                          }}
                        >
                          <option value="OPEN">OPEN</option>
                          <option value="INVESTIGATING">
                            INVESTIGATING
                          </option>
                          <option value="RESOLVED">RESOLVED</option>
                        </select>
                      </div>

                      <div className="detail-item">
                        <span>Created At</span>
                        <strong>
                          {selectedIncident.createdAt
                            ? new Date(
                              selectedIncident.createdAt
                            ).toLocaleString()
                            : "Not available"}
                        </strong>
                      </div>

                    </div>

                    <div className="incident-description">
                      <h3>Incident description</h3>

                      <p>
                        {selectedIncident.description ||
                          "No description provided."}
                      </p>
                    </div>


                  </section>

                  {/* INCIDENT ACTIVITY TIMELINE */}

                  <section className="panel incident-activity-panel">
                    <div className="panel-heading">
                      <div>
                        <h2>Incident Activity Timeline</h2>
                        <p>Track actions and changes recorded during this investigation.</p>
                      </div>
                    </div>

                    {activitiesLoading && (
                      <p className="activity-message">Loading activity history...</p>
                    )}

                    {activitiesError && (
                      <p className="error-message">{activitiesError}</p>
                    )}

                    {!activitiesLoading &&
                      !activitiesError &&
                      incidentActivities.length === 0 && (
                        <p className="activity-message">
                          No activity has been recorded for this incident yet.
                        </p>
                      )}

                    {!activitiesLoading && incidentActivities.length > 0 && (
                      <div className="activity-timeline">
                        {incidentActivities.map((activity) => (
                          <div className="activity-timeline-item" key={activity.id}>
                            <div className="activity-timeline-marker"></div>

                            <div className="activity-timeline-content">
                              <div className="activity-timeline-header">
                                <strong>
                                  {String(activity.action || "ACTIVITY")
                                    .replaceAll("_", " ")}
                                </strong>

                                <span>
                                  {activity.createdAt
                                    ? new Date(activity.createdAt).toLocaleString()
                                    : "Date unavailable"}
                                </span>
                              </div>

                              <p>
                                {activity.details || "No additional details provided."}
                              </p>

                              <div className="activity-performed-by">
                                Performed by:{" "}
                                <strong>{activity.username || "Unknown user"}</strong>
                                {activity.email && ` (${activity.email})`}
                              </div>

                              {(activity.previousValue || activity.newValue) && (
                                <div className="activity-change-details">
                                  {activity.previousValue && (
                                    <span>
                                      Previous: {activity.previousValue}
                                    </span>
                                  )}

                                  {activity.newValue && (
                                    <span>
                                      New: {activity.newValue}
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>

                  {/* AI RESPONSE RECOMMENDATIONS */}

                  <section className="panel recommendations-panel">

                    <div className="panel-heading">
                      <div>
                        <h2>AI Response Recommendations</h2>
                        <p>
                          AI-generated investigation guidance for this incident.
                        </p>
                      </div>

                      <span className="severity-badge medium">
                        AI ASSISTED
                      </span>
                    </div>

                    {recommendationsLoading && (
                      <p>Loading AI recommendations...</p>
                    )}

                    {recommendationsError && (
                      <p className="form-error">
                        {recommendationsError}
                      </p>
                    )}

                    {!recommendationsLoading &&
                      !recommendationsError &&
                      recommendations && (
                        <>
                          <div className="incident-details-grid">

                            <div className="detail-item">
                              <span>AI Category</span>
                              <strong>
                                {recommendations.category || "OTHER"}
                              </strong>
                            </div>

                            <div className="detail-item">
                              <span>Model Confidence</span>
                              <strong>
                                {Number.isFinite(
                                  Number(recommendations.aiConfidence)
                                )
                                  ? `${Number(
                                    recommendations.aiConfidence
                                  ).toFixed(2)}%`
                                  : "Not available"}
                              </strong>
                            </div>

                            <div className="detail-item">
                              <span>Severity</span>
                              <strong>
                                {recommendations.severity || "—"}
                              </strong>
                            </div>

                          </div>

                          <div className="incident-description">
                            <h3>AI Analysis Summary</h3>
                            <p>{recommendations.summary}</p>
                          </div>

                          <div className="incident-description">
                            <h3>Recommended Investigation Actions</h3>

                            {Array.isArray(
                              recommendations.recommendedActions
                            ) &&
                              recommendations.recommendedActions.length > 0 ? (
                              <ol>
                                {recommendations.recommendedActions.map(
                                  (action, index) => (
                                    <li key={index}>{action}</li>
                                  )
                                )}
                              </ol>
                            ) : (
                              <p>No recommendations available.</p>
                            )}
                          </div>

                          <div className="incident-description">
                            <h3>Response Approval</h3>

                            <p>
                              {recommendations.humanApprovalRequired
                                ? "Human analyst approval is required before executing response actions."
                                : "No human approval requirement was specified."}
                            </p>

                            <p>
                              {recommendations.safetyNote}
                            </p>
                          </div>
                        </>
                      )}

                  </section>

                  {/* THREAT INTELLIGENCE */}

                  <section className="panel threat-intelligence-panel">
                    <div className="panel-heading">
                      <div>
                        <h2>Threat Intelligence Lookup</h2>
                        <p>
                          Check the incident source IP against the Feodo Tracker threat feed.
                        </p>
                      </div>
                      <span className="severity-badge medium">THREAT FEED</span>
                    </div>

                    <div className="incident-details-grid">
                      <div className="detail-item">
                        <span>Source IP</span>
                        <strong>{selectedIncident.sourceIp || "—"}</strong>
                      </div>

                      <div className="detail-item">
                        <span>Lookup source</span>
                        <strong>Feodo Tracker</strong>
                      </div>
                    </div>

                    <button
                      className="primary-button"
                      onClick={handleThreatIntelligenceLookup}
                      disabled={threatIntelLoading}
                    >
                      {threatIntelLoading
                        ? "Checking threat feed..."
                        : "Run threat intelligence lookup"}
                    </button>

                    {threatIntelError && (
                      <p className="form-error">{threatIntelError}</p>
                    )}

                    {threatIntelligence && (
                      <>
                        <div className="incident-details-grid">
                          <div className="detail-item">
                            <span>Lookup status</span>
                            <strong>{threatIntelligence.lookupStatus || "—"}</strong>
                          </div>

                          <div className="detail-item">
                            <span>Feed status</span>
                            <strong>{threatIntelligence.feedStatus || "—"}</strong>
                          </div>

                          <div className="detail-item">
                            <span>Country</span>
                            <strong>{threatIntelligence.country || "—"}</strong>
                          </div>

                          <div className="detail-item">
                            <span>Network / ASN</span>
                            <strong>{threatIntelligence.asName || "—"}</strong>
                          </div>

                          <div className="detail-item">
                            <span>Malware</span>
                            <strong>{threatIntelligence.malware || "—"}</strong>
                          </div>

                          <div className="detail-item">
                            <span>First seen</span>
                            <strong>{threatIntelligence.firstSeen || "—"}</strong>
                          </div>

                          <div className="detail-item">
                            <span>Last online</span>
                            <strong>{threatIntelligence.lastOnline || "—"}</strong>
                          </div>

                          <div className="detail-item">
                            <span>Checked at</span>
                            <strong>
                              {threatIntelligence.checkedAt
                                ? new Date(threatIntelligence.checkedAt).toLocaleString()
                                : "—"}
                            </strong>
                          </div>
                        </div>

                        <div className="incident-description">
                          <h3>Lookup details</h3>
                          <p>
                            {threatIntelligence.details || "No additional details."}
                          </p>
                        </div>

                        <p className="form-hint">
                          NOT_FOUND means this IP was not present in the checked feed.
                          It does not prove that the IP is safe. Historical feed status
                          does not establish current malicious activity.
                        </p>
                      </>
                    )}
                  </section>

                  {/* RESPONSE ACTION TRACKING */}

                  <section className="panel response-actions-panel">
                    <div className="panel-header">
                      <div>
                        <h2>Response Action Tracking</h2>
                        <p>
                          Create, review and track incident response actions.
                        </p>
                      </div>
                    </div>

                    {/* AUTOMATED RESPONSE PLAYBOOK */}

                    <div className="playbook-generator">
                      <div>
                        <h3>Automated Response Playbook</h3>
                        <p>
                          Generate investigation actions based on incident severity.
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={handleGeneratePlaybook}
                        disabled={playbookLoading}
                      >
                        {playbookLoading
                          ? "Generating Playbook..."
                          : "Generate Response Playbook"}
                      </button>

                      {playbookMessage && (
                        <div className="success-message">
                          {playbookMessage}
                        </div>
                      )}

                      {playbookError && (
                        <div className="error-message">
                          {playbookError}
                        </div>
                      )}
                    </div>

                    {responseActionError && (
                      <div className="error-message">
                        {responseActionError}
                      </div>
                    )}

                    {responseActionMessage && (
                      <div className="success-message">
                        {responseActionMessage}
                      </div>
                    )}

                    <div className="response-action-create-form">
                      <h3>Create Response Action</h3>

                      <input
                        type="text"
                        placeholder="Enter action title"
                        value={responseActionTitle}
                        onChange={(event) =>
                          setResponseActionTitle(event.target.value)
                        }
                        maxLength={200}
                      />

                      <textarea
                        placeholder="Describe the proposed response action..."
                        value={responseActionDescription}
                        onChange={(event) =>
                          setResponseActionDescription(event.target.value)
                        }
                        rows={3}
                        maxLength={2000}
                      />

                      <button
                        type="button"
                        onClick={() =>
                          handleCreateResponseAction(
                            responseActionTitle,
                            responseActionDescription
                          )
                        }
                        disabled={
                          creatingResponseAction ||
                          !responseActionTitle.trim()
                        }
                      >
                        {creatingResponseAction
                          ? "Creating..."
                          : "Create Response Action"}
                      </button>
                    </div>

                    <div className="response-actions-list">
                      <h3>Response Action History</h3>

                      {responseActionsLoading && (
                        <p>Loading response actions...</p>
                      )}

                      {!responseActionsLoading &&
                        responseActions.length === 0 && (
                          <p>
                            No response actions have been created for this
                            incident yet.
                          </p>
                        )}

                      {responseActions.map((action) => (
                        <div
                          className="response-action-card"
                          key={action.id}
                        >
                          <div className="response-action-card-header">
                            <h4>{action.actionTitle}</h4>
                            <span
                              className={`response-action-status ${(
                                action.status || ""
                              ).toLowerCase()}`}
                            >
                              {action.status}
                            </span>
                          </div>

                          <p>{action.description || "No description provided."}</p>


                          <div className="response-action-metadata">
                            <span>
                              Created by:{" "}
                              {action.createdBy?.username || "Unknown"}
                            </span>

                            <span>
                              Created:{" "}
                              {action.createdAt
                                ? new Date(action.createdAt).toLocaleString()
                                : "Unavailable"}
                            </span>

                            <span>
                              Approved / Reviewed by:{" "}
                              {action.reviewedBy?.username || "Not reviewed"}
                            </span>

                            <span>
                              Started by:{" "}
                              {action.startedBy?.username || "Not started"}
                            </span>

                            <span>
                              Started at:{" "}
                              {action.startedAt
                                ? new Date(action.startedAt).toLocaleString()
                                : "Unavailable"}
                            </span>

                            <span>
                              Completed / Failed by:{" "}
                              {action.completedBy?.username || "Not completed"}
                            </span>

                            <span>
                              Completed at:{" "}
                              {action.completedAt
                                ? new Date(action.completedAt).toLocaleString()
                                : "Unavailable"}
                            </span>
                          </div>


                          {action.reviewNotes && (
                            <p>
                              <strong>Review notes:</strong>{" "}
                              {action.reviewNotes}
                            </p>
                          )}

                          {action.executionNotes && (
                            <p>
                              <strong>Execution notes:</strong>{" "}
                              {action.executionNotes}
                            </p>
                          )}

                          {isAdmin &&
                            action.status === "PENDING_APPROVAL" && (
                              <div className="response-action-controls">
                                <textarea
                                  placeholder="Enter review notes (optional)"
                                  value={reviewNotes[action.id] || ""}
                                  onChange={(event) =>
                                    setReviewNotes((previous) => ({
                                      ...previous,
                                      [action.id]: event.target.value,
                                    }))
                                  }
                                  rows={2}
                                />

                                <button
                                  type="button"
                                  onClick={() =>
                                    handleReviewResponseAction(
                                      action.id,
                                      "approve"
                                    )
                                  }
                                  disabled={
                                    processingResponseAction === action.id
                                  }
                                >
                                  Approve
                                </button>

                                <button
                                  type="button"
                                  onClick={() =>
                                    handleReviewResponseAction(
                                      action.id,
                                      "reject"
                                    )
                                  }
                                  disabled={
                                    processingResponseAction === action.id
                                  }
                                >
                                  Reject
                                </button>
                              </div>
                            )}

                          {action.status === "APPROVED" && (
                            <div className="response-action-controls">
                              <button
                                type="button"
                                onClick={() =>
                                  handleStartResponseAction(action.id)
                                }
                                disabled={
                                  processingResponseAction === action.id
                                }
                              >
                                Start Action
                              </button>
                            </div>
                          )}

                          {action.status === "IN_PROGRESS" && (
                            <div className="response-action-controls">
                              <textarea
                                placeholder="Enter execution notes..."
                                value={executionNotes[action.id] || ""}
                                onChange={(event) =>
                                  setExecutionNotes((previous) => ({
                                    ...previous,
                                    [action.id]: event.target.value,
                                  }))
                                }
                                rows={3}
                              />

                              <button
                                type="button"
                                onClick={() =>
                                  handleFinishResponseAction(
                                    action.id,
                                    "complete"
                                  )
                                }
                                disabled={
                                  processingResponseAction === action.id
                                }
                              >
                                Mark Completed
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  handleFinishResponseAction(
                                    action.id,
                                    "fail"
                                  )
                                }
                                disabled={
                                  processingResponseAction === action.id
                                }
                              >
                                Mark Failed
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </section>


                  {/* ADMIN-ONLY ANALYST ASSIGNMENT */}

                  {isAdmin && (
                    <section className="panel analyst-assignment-panel">

                      <div className="panel-heading">
                        <div>
                          <h2>Analyst Assignment</h2>
                          <p>
                            Assign this incident to an available SOC analyst.
                          </p>
                        </div>
                      </div>

                      <div className="incident-details-grid">

                        <div className="detail-item">
                          <span>Currently assigned analyst</span>
                          <strong>
                            {selectedIncident.assignedAnalyst?.username ||
                              "Not assigned"}
                          </strong>
                        </div>

                        <div className="detail-item">
                          <span>Analyst email</span>
                          <strong>
                            {selectedIncident.assignedAnalyst?.email || "—"}
                          </strong>
                        </div>

                      </div>

                      <div className="form-field">
                        <label htmlFor="analystAssignment">
                          Select analyst
                        </label>

                        <select
                          id="analystAssignment"
                          value={selectedAnalystId}
                          onChange={(event) => {
                            setSelectedAnalystId(event.target.value);
                            setAssignmentMessage("");
                          }}
                          disabled={loadingAnalysts || assigningAnalyst}
                        >
                          <option value="">
                            Select an analyst
                          </option>

                          {analysts.map((analyst) => (
                            <option
                              key={analyst.id}
                              value={analyst.id}
                            >
                              {analyst.username} ({analyst.email})
                            </option>
                          ))}
                        </select>
                      </div>

                      <button
                        className="primary-button"
                        onClick={handleAssignAnalyst}
                        disabled={
                          !selectedAnalystId ||
                          loadingAnalysts ||
                          assigningAnalyst
                        }
                      >
                        {loadingAnalysts
                          ? "Loading analysts..."
                          : assigningAnalyst
                            ? "Assigning..."
                            : "Assign analyst"}
                      </button>

                      {assignmentMessage && (
                        <p
                          className={
                            assignmentMessage.includes("successfully")
                              ? "form-success"
                              : "form-error"
                          }
                        >
                          {assignmentMessage}
                        </p>
                      )}

                      {analysts.length === 0 && !loadingAnalysts && (
                        <p className="form-hint">
                          No analysts are currently available.
                        </p>
                      )}

                    </section>
                  )}


                  {/* INVESTIGATION NOTES */}

                  <section className="panel investigation-panel">

                    <div className="panel-heading">
                      <div>
                        <h2>Investigation notes</h2>
                        <p>
                          Document your investigation findings
                          and analyst observations.
                        </p>
                      </div>
                    </div>

                    <div className="form-field">
                      <label htmlFor="investigationNotes">
                        Analyst investigation notes
                      </label>

                      <textarea
                        id="investigationNotes"
                        className="investigation-textarea"
                        rows="7"
                        maxLength={5000}
                        placeholder="Enter investigation findings, suspicious activity, analysis, and recommended actions..."
                        value={investigationNotes}
                        onChange={(event) => {
                          setInvestigationNotes(event.target.value);
                          setNotesMessage("");
                        }}
                      />
                    </div>

                    <div className="investigation-footer">

                      <span>
                        {investigationNotes.length}/5000 characters
                      </span>

                      <button
                        className="primary-button"
                        onClick={handleSaveNotes}
                        disabled={savingNotes}
                      >
                        {savingNotes
                          ? "Saving..."
                          : "Save investigation notes"}
                      </button>

                    </div>

                    {notesMessage && (
                      <p
                        className={
                          notesMessage.includes("successfully")
                            ? "form-success"
                            : "form-error"
                        }
                      >
                        {notesMessage}
                      </p>
                    )}

                  </section>
                </>
              )}

            </div>

          ) : (

            /* ================================= */
            /* DASHBOARD PAGE */
            /* ================================= */

            <>

              {/* PAGE HEADING */}

              <section className="page-heading">

                <div>
                  <div className="eyebrow">
                    SECURITY OPERATIONS CENTER
                    <span className="live-dot" />
                    LIVE MONITORING
                  </div>

                  <h1>
                    {activePage === "Overview"
                      ? "Security overview"
                      : activePage}
                  </h1>

                  <p>
                    Monitor your security posture, investigate
                    threats, and respond to incidents.
                  </p>
                </div>

                <div className="heading-actions">

                  <div className="last-updated">
                    <Icon name="clock" size={15} />
                    Updated just now
                  </div>

                  <button
                    className="primary-button"
                    onClick={() => {
                      setShowCreateIncident(true);
                      setCreateIncidentError("");
                      setCreateIncidentSuccess("");
                    }}
                  >
                    <Icon name="plus" size={16} />
                    Create incident
                  </button>

                  <button
                    className="primary-button"
                    onClick={() => setActivePage("Incidents")}
                  >
                    View incidents
                    <Icon name="arrow" size={15} />
                  </button>

                </div>

              </section>

              {/* CREATE INCIDENT FORM */}

              {showCreateIncident && (
                <section className="panel create-incident-panel">

                  <div className="panel-heading">
                    <div>
                      <h2>Create new incident</h2>
                      <p>
                        Register a security incident in the SOC
                        platform.
                      </p>
                    </div>

                    <button
                      className="more-button"
                      type="button"
                      onClick={() => setShowCreateIncident(false)}
                    >
                      ✕
                    </button>
                  </div>

                  <form
                    onSubmit={handleCreateIncident}
                    className="incident-form"
                  >

                    <div className="form-field">
                      <label>Incident title</label>

                      <input
                        type="text"
                        placeholder="Example: Suspicious login activity"
                        value={newIncident.title}
                        onChange={(event) =>
                          setNewIncident({
                            ...newIncident,
                            title: event.target.value,
                          })
                        }
                        required
                      />
                    </div>

                    <div className="form-field">
                      <label>Source IP address</label>

                      <input
                        type="text"
                        placeholder="Example: 192.168.1.150"
                        value={newIncident.sourceIp}
                        onChange={(event) =>
                          setNewIncident({
                            ...newIncident,
                            sourceIp: event.target.value,
                          })
                        }
                        required
                      />
                    </div>

                    <div className="form-field">
                      <label>Severity</label>

                      <select
                        value={newIncident.severity}
                        onChange={(event) =>
                          setNewIncident({
                            ...newIncident,
                            severity: event.target.value,
                          })
                        }
                      >
                        <option value="LOW">Low</option>
                        <option value="MEDIUM">Medium</option>
                        <option value="HIGH">High</option>
                        <option value="CRITICAL">Critical</option>
                      </select>
                    </div>

                    <div className="form-field form-field-full">
                      <label>Description</label>

                      <textarea
                        placeholder="Describe the suspicious activity..."
                        value={newIncident.description}
                        onChange={(event) =>
                          setNewIncident({
                            ...newIncident,
                            description: event.target.value,
                          })
                        }
                        rows="4"
                      />
                    </div>

                    {createIncidentError && (
                      <p className="form-error">
                        {createIncidentError}
                      </p>
                    )}

                    <div className="form-actions">

                      <button
                        type="button"
                        className="secondary-button"
                        onClick={() => setShowCreateIncident(false)}
                      >
                        Cancel
                      </button>

                      <button
                        type="submit"
                        className="primary-button"
                        disabled={creatingIncident}
                      >
                        {creatingIncident
                          ? "Creating..."
                          : "Create incident"}
                      </button>

                    </div>

                  </form>
                </section>
              )}

              {/* CREATE SUCCESS MESSAGE */}

              {createIncidentSuccess && (
                <div className="form-success">
                  {createIncidentSuccess}
                </div>
              )}

              {/* KPI CARDS */}

              <section className="metrics-grid">

                <MetricCard
                  title="Total incidents"
                  value={totalIncidents}
                  change="All recorded incidents"
                  description="Total"
                  icon="alert"
                  color="blue"
                />

                <MetricCard
                  title="Open incidents"
                  value={openIncidents}
                  change="Awaiting investigation"
                  description="Open"
                  icon="clock"
                  color="orange"
                />

                <MetricCard
                  title="Critical incidents"
                  value={criticalIncidents}
                  change="Highest severity"
                  description="Critical"
                  icon="shield"
                  color="red"
                />

                <MetricCard
                  title="Resolved incidents"
                  value={resolvedIncidents}
                  change="Successfully resolved"
                  description="Resolved"
                  icon="chart"
                  color="green"
                />

              </section>

              {/* ANALYTICS */}


              {/* INCIDENT STATISTICS & ANALYTICS */}

              <section className="soc-analytics">

                {/* SEVERITY DISTRIBUTION */}

                <section className="panel">
                  <div className="panel-heading">
                    <div>
                      <h2>Incidents by severity</h2>
                      <p>Security incident distribution</p>
                    </div>
                  </div>

                  {Object.entries(severityStats).map(([severity, count]) => (
                    <div className="stat-row" key={severity}>
                      <div className="stat-row-heading">
                        <span>{severity}</span>
                        <strong>{count}</strong>
                      </div>

                      <div className="stat-track">
                        <div
                          className={`stat-fill ${severity.toLowerCase()}`}
                          style={{
                            width: `${totalIncidents ? (count / totalIncidents) * 100 : 0}%`
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </section>

                {/* STATUS DISTRIBUTION */}

                <section className="panel">
                  <div className="panel-heading">
                    <div>
                      <h2>Incidents by status</h2>
                      <p>Current incident workflow</p>
                    </div>
                  </div>

                  {Object.entries(statusStats).map(([status, count]) => (
                    <div className="stat-row" key={status}>
                      <div className="stat-row-heading">
                        <span>{status}</span>
                        <strong>{count}</strong>
                      </div>

                      <div className="stat-track">
                        <div
                          className={`stat-fill ${status.toLowerCase()}`}
                          style={{
                            width: `${totalIncidents ? (count / totalIncidents) * 100 : 0}%`
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </section>

                {/* ANALYST WORKLOAD */}

                {isAdmin && (
                  <section className="panel">
                    <div className="panel-heading">
                      <div>
                        <h2>Analyst workload</h2>
                        <p>Assigned incidents per analyst</p>
                      </div>
                    </div>

                    {analystWorkload.length === 0 ? (
                      <p>No analysts available.</p>
                    ) : (
                      analystWorkload.map((analyst) => (
                        <div className="workload-row" key={analyst.id}>
                          <div>
                            <strong>{analyst.username}</strong>
                            <span>Assigned incidents</span>
                          </div>

                          <strong className="workload-count">
                            {analyst.assignedCount}
                          </strong>
                        </div>
                      ))
                    )}
                  </section>
                )}

                {/* INCIDENT TRENDS */}

                <section className="panel">
                  <div className="panel-heading">
                    <div>
                      <h2>Incident trends</h2>
                      <p>Incidents created over the last 7 days</p>
                    </div>
                  </div>

                  <div className="trend-list">
                    {incidentTrends.map((day, index) => (
                      <div className="trend-row" key={index}>
                        <span>{day.date}</span>

                        <div className="trend-track">
                          <div
                            className="trend-fill"
                            style={{
                              width: `${Math.max(
                                ...incidentTrends.map((item) => item.count),
                                1
                              )
                                ? (day.count /
                                  Math.max(
                                    ...incidentTrends.map((item) => item.count),
                                    1
                                  )) * 100
                                : 0
                                }%`
                            }}
                          />
                        </div>

                        <strong>{day.count}</strong>
                      </div>
                    ))}
                  </div>
                </section>

              </section>

              {/* EXISTING ANALYTICS */}

              <section className="analytics-grid">
                <ActivityChart />
                <SeverityPanel incidents={incidents} />
              </section>


              {/* BOTTOM GRID */}

              <section className="bottom-grid">

                {/* RECENT INCIDENTS */}

                <section className="panel incidents-panel">

                  <div className="panel-heading">
                    <div>
                      <h2>Recent incidents</h2>
                      <p>
                        Monitor and manage security incidents.
                      </p>
                    </div>

                    <button
                      className="text-button"
                      onClick={() => setActivePage("Incidents")}
                    >
                      View all
                      <Icon name="arrow" size={14} />
                    </button>
                  </div>

                  {/* TABLE TOOLBAR */}

                  <div className="table-toolbar">

                    <div className="search-box">
                      <Icon name="search" size={16} />

                      <input
                        type="text"
                        placeholder="Search incidents..."
                        value={query}
                        onChange={(event) =>
                          setQuery(event.target.value)
                        }
                      />
                    </div>

                    <select
                      className="severity-filter"
                      value={severityFilter}
                      onChange={(event) =>
                        setSeverityFilter(event.target.value)
                      }
                    >
                      <option value="ALL">All severity</option>
                      <option value="CRITICAL">Critical</option>
                      <option value="HIGH">High</option>
                      <option value="MEDIUM">Medium</option>
                      <option value="LOW">Low</option>
                    </select>

                    {/* STATUS FILTER */}

                    <select
                      className="severity-filter"
                      value={statusFilter}
                      onChange={(event) => setStatusFilter(event.target.value)}
                    >
                      <option value="ALL">All status</option>
                      <option value="OPEN">Open</option>
                      <option value="INVESTIGATING">Investigating</option>
                      <option value="RESOLVED">Resolved</option>
                    </select>

                    {/* ADMIN-ONLY ANALYST FILTER */}

                    {isAdmin && (
                      <select
                        className="severity-filter"
                        value={assignedAnalystFilter}
                        onChange={(event) =>
                          setAssignedAnalystFilter(event.target.value)
                        }
                      >
                        <option value="ALL">All analysts</option>

                        {analysts.map((analyst) => (
                          <option
                            key={analyst.id}
                            value={analyst.username}
                          >
                            {analyst.username}
                          </option>
                        ))}
                      </select>
                    )}

                    {/* SORT ORDER */}

                    <select
                      className="severity-filter"
                      value={sortOrder}
                      onChange={(event) => setSortOrder(event.target.value)}
                    >
                      <option value="OLDEST">Oldest first</option>
                      <option value="NEWEST">Newest first</option>
                    </select>

                  </div>

                  {/* INCIDENT TABLE */}

                  <div className="table-wrapper">

                    <table className="incidents-table">

                      <thead>
                        <tr>
                          <th>Incident</th>
                          <th>Source IP</th>
                          <th>Severity</th>
                          <th>Status</th>
                          <th>Time</th>
                          <th>Action</th>
                        </tr>
                      </thead>

                      <tbody>

                        {incidentsLoading ? (
                          <tr>
                            <td colSpan="6">
                              Loading incidents...
                            </td>
                          </tr>
                        ) : incidentsError ? (
                          <tr>
                            <td colSpan="6" className="form-error">
                              {incidentsError}
                            </td>
                          </tr>
                        ) : filteredIncidents.length === 0 ? (
                          <tr>
                            <td colSpan="6">
                              No incidents found.
                            </td>
                          </tr>
                        ) : (
                          filteredIncidents.map((incident) => (

                            <tr key={incident.id}>

                              <td>
                                <div className="incident-name">
                                  <strong>
                                    {incident.title}
                                  </strong>
                                  <span>
                                    INC-{incident.id}
                                  </span>
                                </div>
                              </td>

                              <td>
                                {incident.source ||
                                  incident.sourceIp ||
                                  "—"}
                              </td>

                              <td>
                                <span
                                  className={`severity-badge ${String(incident.severity || "")
                                    .toLowerCase()
                                    }`}
                                >
                                  {incident.severity}
                                </span>
                              </td>

                              <td>
                                <select
                                  className={`status-select ${String(incident.status || "")
                                    .toLowerCase()
                                    }`}
                                  value={incident.status || "OPEN"}
                                  onChange={(event) =>
                                    handleStatusChange(
                                      incident.id,
                                      event.target.value
                                    )
                                  }
                                >
                                  <option value="OPEN">OPEN</option>
                                  <option value="INVESTIGATING">
                                    INVESTIGATING
                                  </option>
                                  <option value="RESOLVED">
                                    RESOLVED
                                  </option>
                                </select>
                              </td>

                              <td>
                                {incident.time || "—"}
                              </td>

                              <td>
                                <button
                                  className="row-action"
                                  aria-label={`Open incident ${incident.id}`}
                                  onClick={() =>
                                    handleOpenIncident(incident.id)
                                  }
                                >
                                  ↗
                                </button>
                              </td>

                            </tr>

                          ))
                        )}

                      </tbody>

                    </table>

                  </div>

                </section>

                {/* SYSTEM HEALTH */}

                <section className="panel system-health-panel">

                  <div className="panel-heading">
                    <div>
                      <h2>System health</h2>
                      <p>Platform component status</p>
                    </div>
                  </div>

                  <div className="health-list">

                    <div className="health-item">
                      <div>
                        <strong>Backend API</strong>
                        <span>Spring Boot service</span>
                      </div>

                      <span
                        className={`health-status ${backendStatus === "Online"
                          ? "healthy"
                          : backendStatus === "Offline"
                            ? "unhealthy"
                            : ""
                          }`}
                      >
                        {backendStatus}
                      </span>
                    </div>

                    <div className="health-item">
                      <div>
                        <strong>Database</strong>
                        <span>PostgreSQL</span>
                      </div>

                      <span className="health-status healthy">
                        Connected
                      </span>
                    </div>

                    <div className="health-item">
                      <div>
                        <strong>SIEM engine</strong>
                        <span>Security monitoring</span>
                      </div>

                      <span className="health-status">
                        Demo
                      </span>
                    </div>

                    <div className="health-item">
                      <div>
                        <strong>Threat detection</strong>
                        <span>Detection module</span>
                      </div>

                      <span className="health-status">
                        Demo
                      </span>
                    </div>

                    <div className="health-item">
                      <div>
                        <strong>Automation engine</strong>
                        <span>Incident response</span>
                      </div>

                      <span className="health-status">
                        Pending
                      </span>
                    </div>

                  </div>

                </section>

              </section>

              {/* FOOTER */}

              <footer className="page-footer">

                <span>
                  © 2026 Sentinel SOC. All rights reserved.
                </span>

                <span>
                  <i className="footer-live-dot" />
                  All systems operational
                  <span className="footer-divider">·</span>
                  Demo data
                </span>

              </footer>

            </>

          )}

        </div>
      </main>
    </div>
  );
}

export default App;
