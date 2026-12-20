export class ApiError extends Error {
  constructor(
    message,
    { status = 500, code = "unknown_error", details = null } = {},
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";

  // In the browser, call the API through our own domain (Vercel rewrite)
// so that HttpOnly cookies are first-party.
function fetchBase() {
  return typeof window !== "undefined"
    ? `${window.location.origin}/api/v1`
    : API_URL;
}

function isConfigured() {
  return Boolean(process.env.NEXT_PUBLIC_API_URL);
}

async function parseEnvelope(response) {
  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok || payload?.success === false) {
    const error = payload?.error || {};
    throw new ApiError(error.message || "Request failed", {
      status: response.status,
      code: error.code || `http_${response.status}`,
      details: error.details || null,
    });
  }

  return payload?.data ?? payload;
}

export async function apiFetch(path, options = {}) {
  const {
    method = "GET",
    body,
    headers,
    auth = false,
    retry = true,
    lang,
  } = options;

  const url = new URL(
    path.startsWith("http")
      ? path
      : `${fetchBase()}${path.startsWith("/") ? path : `/${path}`}`,
  );
  if (lang) url.searchParams.set("lang", lang);

  const init = {
    method,
    headers: {
      Accept: "application/json",
      "X-Requested-With": "portal",
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...headers,
    },
    credentials: auth ? "include" : "same-origin",
    ...(body ? { body: JSON.stringify(body) } : {}),
  };

  let response;
  try {
    response = await fetch(url.toString(), init);
  } catch (cause) {
    throw new ApiError("Network unavailable", {
      status: 0,
      code: "network_error",
      details: cause?.message,
    });
  }

  if (response.status === 401 && auth && retry) {
    try {
      const refreshed = await fetch(`${fetchBase()}/auth/refresh`, {
        method: "POST",
        credentials: "include",
        headers: { "X-Requested-With": "portal" },
      });
      if (!refreshed.ok) throw new Error("Refresh rejected");
      return apiFetch(path, { ...options, retry: false });
    } catch {
      throw new ApiError("Session expired", {
        status: 401,
        code: "session_expired",
      });
    }
  }

  return parseEnvelope(response);
}

export async function publicFetch(path, { tags = [], revalidate = 300 } = {}) {
  if (!isConfigured()) return null;
  try {
    const url = `${API_URL}${path}`;
    const response = await fetch(url, {
      next: { revalidate, tags },
      headers: { Accept: "application/json" },
    });
    if (!response.ok) return null;
    const payload = await response.json();
    return payload?.data ?? payload;
  } catch {
    return null;
  }
}

export async function loginRequest(email, password) {
  return apiFetch("/auth/login", {
    method: "POST",
    auth: true,
    retry: false,
    body: { email, password },
  });
}

export async function logoutRequest() {
  return apiFetch("/auth/logout", { method: "POST", auth: true, retry: false });
}

export async function sessionRequest() {
  return apiFetch("/auth/me", { auth: true, retry: true });
}

export async function postContact(payload) {
  if (!isConfigured()) {
    await new Promise((resolve) => setTimeout(resolve, 700));
    return { received: true };
  }
  return apiFetch("/contact", { method: "POST", body: payload });
}

export async function postOrientation(answers, lang) {
  if (!isConfigured()) {
    await new Promise((resolve) => setTimeout(resolve, 500));
    return { answers };
  }
  return apiFetch("/orientation/submit", {
    method: "POST",
    body: { answers },
    lang,
  });
}

export async function recordPageView({ path, locale, device }) {
  if (!isConfigured()) return;
  try {
    await fetch(`${fetchBase()}/stats/pageview`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Requested-With": "portal",
      },
      body: JSON.stringify({ path, locale, device }),
      keepalive: true,
    });
  } catch {
    // Analytics must never interrupt navigation.
  }
}

export async function recordQrScan() {
  if (!isConfigured()) return;
  try {
    await fetch(`${fetchBase()}/qr?src=qr&format=png&size=64`, { keepalive: true });
  } catch {
    // Ignore counter failures.
  }
}
