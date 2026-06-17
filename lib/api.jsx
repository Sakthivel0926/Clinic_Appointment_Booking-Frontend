const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "";

const ACCESS_TOKEN = "access_token";
const REFRESH_TOKEN = "refresh_token";

function getCookie(name) {
  if (typeof document === "undefined") return null;

  const cookie = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));

  return cookie ? decodeURIComponent(cookie[1]) : null;
}

function setCookie(name, value, options = {}) {
  if (typeof document === "undefined") return;

  const cookieParts = [`${name}=${encodeURIComponent(value)}`];

  if (options.maxAge) cookieParts.push(`Max-Age=${options.maxAge}`);
  if (options.path) cookieParts.push(`Path=${options.path}`);
  if (options.sameSite) cookieParts.push(`SameSite=${options.sameSite}`);
  if (options.secure) cookieParts.push("Secure");
  if (options.domain) cookieParts.push(`Domain=${options.domain}`);
  if (options.expires)
    cookieParts.push(`Expires=${options.expires.toUTCString()}`);

  document.cookie = cookieParts.join("; ");
}

function removeCookie(name) {
  if (typeof document === "undefined") return;
  document.cookie = `${name}=; Max-Age=0; Path=/; SameSite=Lax`;
}

export function getTokens() {
  return {
    access: getCookie(ACCESS_TOKEN),
    refresh: getCookie(REFRESH_TOKEN),
  };
}

export function saveTokens(access, refresh) {
  const isSecure =
    typeof window !== "undefined" && window.location.protocol === "https:";

  setCookie(ACCESS_TOKEN, access, {
    path: "/",
    sameSite: "Lax",
    secure: isSecure,
    maxAge: 60 * 5,
  });

  setCookie(REFRESH_TOKEN, refresh, {
    path: "/",
    sameSite: "Lax",
    secure: isSecure,
    maxAge: 60 * 60 * 24 * 7,
  });
}

export function clearTokens() {
  removeCookie(ACCESS_TOKEN);
  removeCookie(REFRESH_TOKEN);

  localStorage.removeItem("user_role");
  localStorage.removeItem("user_id");
  localStorage.removeItem("profile_id");
}

export function setTokens(access, refresh) {
  return saveTokens(access, refresh);
}

let onUnauthorized = null;

export function setUnauthorizedHandler(callback) {
  onUnauthorized = callback;
}

export function registerUnauthorizedCallback(callback) {
  setUnauthorizedHandler(callback);
}

export function decodeToken(token) {
  if (!token || typeof token !== "string") return null;

  const parts = token.split(".");
  if (parts.length !== 3) return null;

  try {
    const payload = parts[1].replace(/-/g, "+").replace(/_/g, "/");

    const padded = payload.padEnd(
      payload.length + ((4 - (payload.length % 4)) % 4),
      "=",
    );

    const decoded =
      typeof atob === "function"
        ? atob(padded)
        : Buffer.from(padded, "base64").toString("utf-8");

    return JSON.parse(decoded);
  } catch {
    return null;
  }
}

export async function apiRequest(url, options = {}) {
  const { access } = getTokens();

  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (access) {
    headers.Authorization = `Bearer ${access}`;
  }

  let response = await fetch(`${API_BASE_URL}${url}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    const newAccess = await refreshToken();

    if (newAccess) {
      headers.Authorization = `Bearer ${newAccess}`;

      response = await fetch(`${API_BASE_URL}${url}`, {
        ...options,
        headers,
      });
    } else {
      clearTokens();
      onUnauthorized?.();
    }
  }

  return response;
}

export async function apiJson(url, options = {}) {
  const response = await apiRequest(url, options);

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const errorMessage =
      data.error ||
      data.detail ||
      Object.values(data).flat().join(", ") ||
      response.statusText;

    throw new Error(errorMessage);
  }

  return data;
}

async function refreshToken() {
  const { refresh } = getTokens();
  if (!refresh) return null;

  const response = await fetch(`${API_BASE_URL}/api/token/refresh/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh }),
  });

  if (!response.ok) {
    clearTokens();
    return null;
  }

  const data = await response.json();

  saveTokens(data.access);

  return data.access;
}

export const authApi = {
  login(username, password) {
    return apiJson("/api/token/", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    });
  },

  registerPatient(data) {
    return apiJson("/api/accounts/register/patient/", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  registerDoctor(data) {
    return apiJson("/api/accounts/register/doctor/", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  googleAuth(idToken, action, role = null) {
    return apiJson("/api/accounts/auth/google/", {
      method: "POST",
      body: JSON.stringify({
        id_token: idToken,
        action,
        ...(role && { role }),
      }),
    });
  },
};

export const meApi = {
  get() {
    return apiJson("/api/accounts/me/");
  },

  update(data) {
    return apiJson("/api/accounts/me/", {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  },
};

export const patientsApi = {
  list() {
    return apiJson("/api/patients/");
  },

  get(id) {
    return apiJson(`/api/patients/${id}/`);
  },

  create(data) {
    return apiJson("/api/patients/", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  update(id, data) {
    return apiJson(`/api/patients/${id}/`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },
};

export const doctorsApi = {
  list() {
    return apiJson("/api/doctors/");
  },

  get(id) {
    return apiJson(`/api/doctors/${id}/`);
  },

  create(data) {
    return apiJson("/api/doctors/", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  update(id, data) {
    return apiJson(`/api/doctors/${id}/`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },
};

export const appointmentsApi = {
  list() {
    return apiJson("/api/appointments/");
  },

  create(data) {
    return apiJson("/api/appointments/", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  update(id, data) {
    return apiJson(`/api/appointments/${id}/`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  delete(id) {
    return apiJson(`/api/appointments/${id}/`, {
      method: "DELETE",
    });
  },
};

export const availabilityApi = {
  list() {
    return apiJson("/api/doctors/availability/");
  },

  create(data) {
    return apiJson("/api/doctors/availability/", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  update(id, data) {
    return apiJson(`/api/doctors/availability/${id}/`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  delete(id) {
    return apiJson(`/api/doctors/availability/${id}/`, {
      method: "DELETE",
    });
  },
};

export const notificationsApi = {
  list() {
    return apiJson("/api/notifications/");
  },

  markAllRead() {
    return apiJson("/api/notifications/mark-all-read/", {
      method: "POST",
    });
  },

  delete(id) {
    return apiJson(`/api/notifications/${id}/`, {
      method: "DELETE",
    });
  },
};

export const reviewsApi = {
  list() {
    return apiJson("/api/reviews/");
  },

  create(data) {
    return apiJson("/api/reviews/", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  update(id, data) {
    return apiJson(`/api/reviews/${id}/`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  delete(id) {
    return apiJson(`/api/reviews/${id}/`, {
      method: "DELETE",
    });
  },
};

export async function getUserProfile(userId) {
  const user = await meApi.get();
  const resolvedUserId = Number(userId);

  let profile = null;

  if (user.role === "PATIENT") {
    const patients = await patientsApi.list();
    profile = patients.find((p) => Number(p.user) === resolvedUserId) || null;
  }

  if (user.role === "DOCTOR") {
    const doctors = await doctorsApi.list();
    profile = doctors.find((d) => Number(d.user) === resolvedUserId) || null;
  }

  return { role: user.role, profile };
}

export const resolveUserProfile = getUserProfile;

export function formatDate(date) {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-US", {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatTime(time) {
  if (!time) return "—";

  const [h, m] = time.split(":");
  const date = new Date();
  date.setHours(Number(h), Number(m));

  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

export const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export const DAYS_OF_WEEK = DAYS;

export const APPOINTMENT_STATUS = [
  "PENDING",
  "CONFIRMED",
  "CANCELLED",
  "COMPLETED",
];

export const APPOINTMENT_STATUSES = APPOINTMENT_STATUS;
