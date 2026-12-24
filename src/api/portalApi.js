const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
const TOKEN_KEY = "sbp_token";

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

function saveToken(token) {
  try {
    localStorage.setItem(TOKEN_KEY, token);
  } catch {
    return;
  }
}

export function clearToken() {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {
    return;
  }
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = {};
  if (!(options.body instanceof FormData)) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(API_URL + path, { ...options, headers });
  } catch {
    throw new Error(`Cannot reach the server at ${API_URL}. Is the backend running?`);
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const message = data && data.message ? data.message : `Request failed with status ${response.status}`;
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  return data;
}

export async function loginUser(email, password) {
  const data = await request("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  saveToken(data.token);
  return data.user;
}

export async function fetchCurrentUser() {
  const data = await request("/api/auth/me");
  return data.user;
}

export function logoutUser() {
  clearToken();
}

export function fetchUsers() {
  return request("/api/admin/users");
}

export async function createUserAsAdmin({ name, email, password, role }) {
  const data = await request("/api/admin/users", {
    method: "POST",
    body: JSON.stringify({ name, email, password, role }),
  });
  return data.user;
}

export function fetchListings() {
  return request("/api/listings");
}

export function createListing(listing) {
  return request("/api/listings", {
    method: "POST",
    body: JSON.stringify(listing),
  });
}

export function updateListingStatus(listingCode, status) {
  return request(`/api/listings/${encodeURIComponent(listingCode)}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

export function fetchBids() {
  return request("/api/bids");
}

export function createBid(bid) {
  return request("/api/bids", {
    method: "POST",
    body: JSON.stringify(bid),
  });
}

export function updateBidByRef(bidRef, changes) {
  return request(`/api/bids/${encodeURIComponent(bidRef)}`, {
    method: "PATCH",
    body: JSON.stringify(changes),
  });
}

export function fetchResults() {
  return request("/api/results");
}

export function createResult(result) {
  return request("/api/results", {
    method: "POST",
    body: JSON.stringify(result),
  });
}

export function deleteResult(id) {
  return request(`/api/results/${encodeURIComponent(id)}`, { method: "DELETE" });
}

export function uploadResultsFile(file) {
  const formData = new FormData();
  formData.append("file", file);
  return request("/api/results/upload", { method: "POST", body: formData });
}

export async function downloadResultTemplate() {
  let response;
  try {
    response = await fetch(API_URL + "/api/results/template", {
      headers: { Authorization: `Bearer ${getToken()}` },
    });
  } catch {
    throw new Error(`Cannot reach the server at ${API_URL}. Is the backend running?`);
  }

  if (!response.ok) {
    let message = `Download failed with status ${response.status}`;
    try {
      message = (await response.json()).message || message;
    } catch {
      message = `Download failed with status ${response.status}`;
    }
    throw new Error(message);
  }

  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "results-template.xlsx";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
