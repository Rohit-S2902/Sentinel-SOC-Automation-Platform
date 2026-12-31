
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api";

// ================================
// JWT TOKEN MANAGEMENT
// ================================

export function getAuthToken() {
  return sessionStorage.getItem("soc_token");
}

export function saveAuthToken(token) {
  sessionStorage.setItem("soc_token", token);
}

export function clearAuthToken() {
  sessionStorage.removeItem("soc_token");
}

// ================================
// CUSTOM API ERROR
// ================================

class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

// ================================
// COMMON API REQUEST
// ================================

async function apiRequest(endpoint, options = {}) {
  const token = getAuthToken();

  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (token && !endpoint.startsWith("/auth/")) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;

  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error(
      "Unable to connect to the server. Please check your connection."
    );
  }

  const responseText = await response.text();

  let responseData = {};

  try {
    responseData = responseText ? JSON.parse(responseText) : {};
  } catch {
    responseData = { message: responseText };
  }

  if (!response.ok) {
    if (response.status === 401 && !endpoint.startsWith("/auth/")) {
      clearAuthToken();
    }

    const message =
      responseData.message ||
      responseData.error ||
      "API request failed. Please try again.";

    throw new ApiError(message, response.status);
  }

  return responseData;
}

// ================================
// USER REGISTRATION
// ================================

export async function registerUser(username, email, password) {
  const data = await apiRequest("/auth/register", {
    method: "POST",
    body: JSON.stringify({ username, email, password }),
  });

  saveAuthToken(data.token);

  return data;
}

// ================================
// USER LOGIN
// ================================

export async function loginUser(email, password) {
  const data = await apiRequest("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });

  saveAuthToken(data.token);

  return data;
}

// ================================
// USER LOGOUT
// ================================

export function logoutUser() {
  clearAuthToken();
}

// ================================
// BACKEND HEALTH CHECK
// ================================

export async function checkBackendHealth() {
  const response = await fetch(`${API_BASE_URL}/health`);

  if (!response.ok) {
    throw new Error("Backend health check failed");
  }

  return response.json();
}

// ================================
// GET INCIDENTS
// ================================

export async function getIncidents() {
  const data = await apiRequest("/incidents");

  return data.map((incident) => ({
    ...incident,
    source: incident.sourceIp,
    severity:
      incident.severity.charAt(0).toUpperCase() +
      incident.severity.slice(1).toLowerCase(),
    time: "—",
  }));
}

// ================================
// CREATE INCIDENT
// ================================

export async function createIncident(incidentData) {
  const data = await apiRequest("/incidents", {
    method: "POST",
    body: JSON.stringify({
      title: incidentData.title,
      sourceIp: incidentData.sourceIp,
      severity: incidentData.severity.toUpperCase(),
      description: incidentData.description,
    }),
  });

  return {
    ...data,
    source: data.sourceIp,
    severity:
      data.severity.charAt(0).toUpperCase() +
      data.severity.slice(1).toLowerCase(),
    time: "—",
  };
}

// ================================
// UPDATE INCIDENT STATUS
// ================================

export async function updateIncidentStatus(id, status) {
  return apiRequest(`/incidents/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

// ================================
// GET INDIVIDUAL INCIDENT DETAILS
// ================================

export async function getIncidentById(id) {
  return apiRequest(`/incidents/${id}`);
}

// ================================
// SAVE INVESTIGATION NOTES
// ================================

export async function updateInvestigationNotes(id, investigationNotes) {
  return apiRequest(`/incidents/${id}/notes`, {
    method: "PATCH",
    body: JSON.stringify({ investigationNotes }),
  });
}

// ================================
// GET ANALYST DIRECTORY
// ADMIN ONLY
// ================================

export async function getAnalysts() {
  return apiRequest("/incidents/analysts");
}

// ================================
// ASSIGN ANALYST TO INCIDENT
// ADMIN ONLY
// ================================

export async function assignAnalyst(incidentId, analystId) {
  return apiRequest(`/incidents/${incidentId}/assign`, {
    method: "PATCH",
    body: JSON.stringify({ analystId: Number(analystId) }),
  });
  
}


// ================================
// GET INCIDENT ACTIVITY HISTORY
// ================================

export async function getIncidentActivities(incidentId) {
  return apiRequest(`/incidents/${incidentId}/activities`);
}



// ================================
// GET INCIDENT RESPONSE RECOMMENDATIONS
// ================================

export async function getIncidentRecommendations(incidentId) {
  return apiRequest(`/incidents/${incidentId}/recommendations`);
}


// ================================
// PERFORM THREAT INTELLIGENCE LOOKUP
// ================================

export async function lookupThreatIntelligence(incidentId) {
  return apiRequest(`/incidents/${incidentId}/threat-intelligence`, {
    method: "POST",
  });
}

// ================================
// GET THREAT INTELLIGENCE HISTORY
// ================================

export async function getThreatIntelligenceHistory(incidentId) {
  return apiRequest(`/incidents/${incidentId}/threat-intelligence`);
}


// ================================
// RESPONSE ACTION TRACKING
// ================================

// CREATE RESPONSE ACTION
export async function createResponseAction(
  incidentId,
  actionTitle,
  description
) {
  return apiRequest(`/response-actions/incident/${incidentId}`, {
    method: "POST",
    body: JSON.stringify({
      actionTitle,
      description,
    }),
  });
}

// GET RESPONSE ACTIONS FOR AN INCIDENT
export async function getResponseActions(incidentId) {
  return apiRequest(`/response-actions/incident/${incidentId}`);
}

// ADMIN: APPROVE RESPONSE ACTION
export async function approveResponseAction(actionId, reviewNotes) {
  return apiRequest(`/response-actions/${actionId}/approve`, {
    method: "PATCH",
    body: JSON.stringify({ reviewNotes }),
  });
}

// ADMIN: REJECT RESPONSE ACTION
export async function rejectResponseAction(actionId, reviewNotes) {
  return apiRequest(`/response-actions/${actionId}/reject`, {
    method: "PATCH",
    body: JSON.stringify({ reviewNotes }),
  });
}

// START APPROVED RESPONSE ACTION
export async function startResponseAction(actionId) {
  return apiRequest(`/response-actions/${actionId}/start`, {
    method: "PATCH",
  });
}

// COMPLETE RESPONSE ACTION
export async function completeResponseAction(actionId, executionNotes) {
  return apiRequest(`/response-actions/${actionId}/complete`, {
    method: "PATCH",
    body: JSON.stringify({ executionNotes }),
  });
}

// MARK RESPONSE ACTION AS FAILED
export async function failResponseAction(actionId, executionNotes) {
  return apiRequest(`/response-actions/${actionId}/fail`, {
    method: "PATCH",
    body: JSON.stringify({ executionNotes }),
  });
}

// ======================================
// RESPONSE PLAYBOOK API
// ======================================

export async function generateIncidentPlaybook(incidentId) {
  return apiRequest(
    `/playbooks/incident/${incidentId}/generate`,
    {
      method: "POST",
    }
  );
}

// ===================================
// FORGOT PASSWORD
// ===================================

export async function requestPasswordReset(email) {
    return apiRequest("/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email })
    });
}

// ===================================
// RESET PASSWORD
// ===================================

export async function resetPassword(token, newPassword) {
    return apiRequest("/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({ token, newPassword })
    });
}
