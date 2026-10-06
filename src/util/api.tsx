import { useAuth } from "../auth";

const API_URL = "http://localhost:8080";

export function useApi() {
  const { getValidAccessToken, logout } = useAuth();

  const apiFetch = async (path, options = {}) => {
    const accessToken = await getValidAccessToken();

    const res = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        ...options.headers,
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    });

    if (res.status === 401) {
      // token was rejected even after refresh attempt — force logout
      logout();
      throw new Error("Session expired, please log in again");
    }

    return res;
  };

  return { apiFetch };
}
