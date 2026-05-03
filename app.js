const BASE_URL = "https://api.freeapi.app/api/v1/users";

// ─── Token storage ────────────────────────────────────────────────────────────

function saveToken(token) {
  localStorage.setItem("accessToken", token);
}

function getToken() {
  return localStorage.getItem("accessToken");
}

function clearToken() {
  localStorage.removeItem("accessToken");
}

function authHeaders() {
  const token = getToken();
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

// ─── Tab switching ────────────────────────────────────────────────────────────

function switchTab(tab) {
  const isLogin = tab === "login";
  document.getElementById("login-form").classList.toggle("hidden", !isLogin);
  document.getElementById("register-form").classList.toggle("hidden", isLogin);

  const active = "bg-indigo-600 text-white";
  const inactive = "text-gray-400 hover:text-white";

  document.getElementById("tab-login").className = `flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${isLogin ? active : inactive}`;
  document.getElementById("tab-register").className = `flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${isLogin ? inactive : active}`;

  clearMessage("login-message");
  clearMessage("register-message");
}

// ─── UI helpers ───────────────────────────────────────────────────────────────

function showMessage(id, text, isError) {
  const el = document.getElementById(id);
  el.textContent = text;
  el.className = `text-sm rounded-lg px-4 py-2.5 ${
    isError ? "bg-red-900/50 text-red-300" : "bg-green-900/50 text-green-300"
  }`;
  el.classList.remove("hidden");
}

function clearMessage(id) {
  const el = document.getElementById(id);
  el.classList.add("hidden");
  el.textContent = "";
}

function setLoading(btnId, spinnerId, textId, loading) {
  document.getElementById(btnId).disabled = loading;
  document.getElementById(spinnerId).classList.toggle("hidden", !loading);
  if (textId) {
    document.getElementById(textId).textContent = loading
      ? "Please wait…"
      : document.getElementById(textId).dataset.default;
  }
}

function initBtnText(textId, defaultText) {
  document.getElementById(textId).dataset.default = defaultText;
}

// ─── Auth state ───────────────────────────────────────────────────────────────

function showProfile(user) {
  document.getElementById("auth-section").classList.add("hidden");
  document.getElementById("profile-section").classList.remove("hidden");

  const initials = ((user.fullName || user.username || "?")[0]).toUpperCase();
  document.getElementById("profile-avatar").textContent = initials;
  document.getElementById("profile-name").textContent = user.fullName || "—";
  document.getElementById("profile-username").textContent = `@${user.username}`;
  document.getElementById("profile-email").textContent = user.email;

  const roleEl = document.getElementById("profile-role");
  roleEl.textContent = user.role;
  roleEl.className = `text-sm font-medium px-2.5 py-0.5 rounded-full ${
    user.role === "ADMIN" ? "bg-purple-900/60 text-purple-300" : "bg-blue-900/60 text-blue-300"
  }`;

  const verified = user.isEmailVerified;
  const verEl = document.getElementById("profile-verified");
  verEl.textContent = verified ? "Yes" : "No";
  verEl.className = `text-sm font-medium ${verified ? "text-green-400" : "text-yellow-400"}`;

  document.getElementById("profile-created").textContent = new Date(user.createdAt).toLocaleDateString("en-IN", {
    year: "numeric", month: "long", day: "numeric",
  });
}

function showAuth() {
  document.getElementById("profile-section").classList.add("hidden");
  document.getElementById("auth-section").classList.remove("hidden");
  switchTab("login");
}

// ─── API calls ────────────────────────────────────────────────────────────────

async function handleLogin(e) {
  e.preventDefault();
  clearMessage("login-message");

  const username = document.getElementById("login-username").value.trim();
  const password = document.getElementById("login-password").value;

  setLoading("login-btn", "login-spinner", "login-btn-text", true);

  try {
    const res = await fetch(`${BASE_URL}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    const data = await res.json();

    if (!res.ok) throw new Error(data.message || "Login failed");

    saveToken(data.data.accessToken);
    showProfile(data.data.user);
    e.target.reset();
  } catch (err) {
    showMessage("login-message", err.message, true);
  } finally {
    setLoading("login-btn", "login-spinner", "login-btn-text", false);
  }
}

async function handleRegister(e) {
  e.preventDefault();
  clearMessage("register-message");

  const username = document.getElementById("reg-username").value.trim();
  const email = document.getElementById("reg-email").value.trim();
  const password = document.getElementById("reg-password").value;
  const role = document.getElementById("reg-role").value;

  setLoading("register-btn", "register-spinner", "register-btn-text", true);

  try {
    const res = await fetch(`${BASE_URL}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, email, password, role }),
    });
    const data = await res.json();

    if (!res.ok) throw new Error(data.message || "Registration failed");

    showMessage("register-message", "Account created! You can now log in.", false);
    e.target.reset();
    setTimeout(() => switchTab("login"), 1500);
  } catch (err) {
    showMessage("register-message", err.message, true);
  } finally {
    setLoading("register-btn", "register-spinner", "register-btn-text", false);
  }
}

async function handleLogout() {
  clearMessage("profile-message");
  document.getElementById("logout-btn").disabled = true;
  document.getElementById("logout-spinner").classList.remove("hidden");
  document.getElementById("logout-btn-text").textContent = "Logging out…";

  try {
    const res = await fetch(`${BASE_URL}/logout`, {
      method: "POST",
      headers: authHeaders(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Logout failed");
    clearToken();
    showAuth();
  } catch (err) {
    showMessage("profile-message", err.message, true);
    document.getElementById("logout-btn").disabled = false;
    document.getElementById("logout-spinner").classList.add("hidden");
    document.getElementById("logout-btn-text").textContent = "Logout";
  }
}

async function checkSession() {
  const token = getToken();
  if (!token) return;

  try {
    const res = await fetch(`${BASE_URL}/current-user`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      clearToken();
      return;
    }
    const data = await res.json();
    showProfile(data.data);
  } catch {
    clearToken();
  }
}

// ─── Init ─────────────────────────────────────────────────────────────────────

initBtnText("login-btn-text", "Sign In");
initBtnText("register-btn-text", "Create Account");
checkSession();
