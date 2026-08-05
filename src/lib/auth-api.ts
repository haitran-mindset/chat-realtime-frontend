const BACKEND_URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:3001";

export async function loginApi(email: string, password: string) {
  const res = await fetch(`${BACKEND_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Login failed");
  return data;
}

export async function signUpApi(email: string, password: string) {
  const res = await fetch(`${BACKEND_URL}/api/auth/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Registration failed");
  return data;
}

export async function logoutApi() {
  const res = await fetch(`${BACKEND_URL}/api/auth/logout`, {
    method: "POST",
    credentials: "include",
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Logout failed");
  return data;
}

let mePromise: Promise<any> | null = null;

export async function getMeApi() {
  if (mePromise) return mePromise;
  mePromise = (async () => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/auth/me`, {
        method: "GET",
        credentials: "include",
      });
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    } finally {
      mePromise = null;
    }
  })();
  return mePromise;
}

export async function updateProfileApi(username: string, avatar: string, bio?: string) {
  const res = await fetch(`${BACKEND_URL}/api/auth/profile`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ username, avatar, bio }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Failed to update profile");
  return data;
}
