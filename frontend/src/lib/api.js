const API_URL = (import.meta.env.VITE_API_URL || "/api").replace(/\/$/, "");

export class ApiError extends Error {
  constructor(message, status = 0, fields = {}) {
    super(message);
    this.status = status;
    this.fields = fields; // { field_name: "message" } for validation errors
  }
}

function toError(status, detail) {
  if (typeof detail === "string") return new ApiError(detail, status);

  // FastAPI validation errors: [{ loc: ["body", "email"], msg: "..." }]
  if (Array.isArray(detail)) {
    const fields = Object.fromEntries(detail.map((d) => [d.loc?.at(-1), d.msg]));
    return new ApiError("Check the highlighted fields and try again.", status, fields);
  }

  if (status >= 502 && status <= 504) {
    return new ApiError("Can't reach the server. Check that the API is running, then try again.", status);
  }
  return new ApiError("Something went wrong on the server. Try again in a moment.", status);
}

export async function request(path, { method = "GET", body, token } = {}) {
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers: {
        ...(body && { "Content-Type": "application/json" }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new ApiError("Can't reach the server. Check your connection, then try again.");
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) throw toError(response.status, data?.detail);
  if (data === null) throw new ApiError("The server sent an unexpected response.", response.status);
  return data;
}
