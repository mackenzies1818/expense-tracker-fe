import {
  createContext,
  useContext,
  useState,
  useCallback,
  useRef,
} from "react";
//TODO: move to property file
const API_BASE = "http://localhost:8080/api/auth";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem("user");
    return stored ? JSON.parse(stored) : null;
  });
  const [accessToken, setAccessToken] = useState(() =>
    localStorage.getItem("accessToken"),
  );
  const [refreshToken, setRefreshToken] = useState(() =>
    localStorage.getItem("refreshToken"),
  );

  // Prevents multiple simultaneous refresh calls
  const refreshPromiseRef = useRef(null);

  const persist = (userData, newAccessToken, newRefreshToken) => {
    setUser(userData);
    setAccessToken(newAccessToken);
    setRefreshToken(newRefreshToken);
    localStorage.setItem("user", JSON.stringify(userData));
    localStorage.setItem("accessToken", newAccessToken);
    localStorage.setItem("refreshToken", newRefreshToken);
  };

  const clear = () => {
    setUser(null);
    setAccessToken(null);
    setRefreshToken(null);
    localStorage.removeItem("user");
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
  };

  const login = useCallback(async (email, password) => {
    const res = await fetch(`${API_BASE}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || "Login failed");
    }
    const data = await res.json(); // { accessToken, refreshToken, user }
    persist(data.user, data.accessToken, data.refreshToken);
    return data;
  }, []);

  const register = useCallback(async (email, password, name) => {
    const res = await fetch(`${API_BASE}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, name }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || "Registration failed");
    }
    const data = await res.json();
    persist(data.user, data.accessToken, data.refreshToken);
    return data;
  }, []);

  const logout = useCallback(() => {
    clear();
  }, []);

  // Refreshes the access token, deduping concurrent calls
  const refresh = useCallback(async () => {
    if (refreshPromiseRef.current) {
      return refreshPromiseRef.current; // already in flight — reuse it
    }

    const currentRefreshToken = localStorage.getItem("refreshToken");
    if (!currentRefreshToken) {
      clear();
      throw new Error("No refresh token available");
    }

    refreshPromiseRef.current = (async () => {
      try {
        const res = await fetch(`${API_BASE}/refresh`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refreshToken: currentRefreshToken }),
        });

        if (!res.ok) {
          clear();
          throw new Error("Session expired, please log in again");
        }

        const data = await res.json(); // { accessToken, refreshToken }
        setAccessToken(data.accessToken);
        setRefreshToken(data.refreshToken);
        localStorage.setItem("accessToken", data.accessToken);
        localStorage.setItem("refreshToken", data.refreshToken);

        return data.accessToken;
      } finally {
        refreshPromiseRef.current = null;
      }
    })();

    return refreshPromiseRef.current;
  }, []);

  // Returns a valid access token, refreshing first if the current one is expired
  const getValidAccessToken = useCallback(async () => {
    const current = localStorage.getItem("accessToken");
    if (current && !isTokenExpired(current)) {
      return current;
    }
    return refresh();
  }, [refresh]);

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken,
        isAuthenticated: !!accessToken,
        login,
        register,
        logout,
        getValidAccessToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

function isTokenExpired(token) {
  if (!token) return true;
  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    return Date.now() >= payload.exp * 1000;
  } catch {
    return true;
  }
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
