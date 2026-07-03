"use client";
import { useContext, createContext, useEffect, useState } from "react";
import { api } from "@/lib/api";

interface AuthContextType {
  token: string | null;
  username: string | null;
  isLoggedIn: boolean;
  isAuthLoading: boolean;
  login: (
    token: string,
    refreshToken: string,
    username: string,
  ) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [username, setUsername] = useState<string | null>(null);
  const [isAuthLoading, setAuthLoading] = useState(true);

  const clearAuth = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("refreshToken");
   
    setToken(null);
    setUsername(null);
  };

  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    const storedRefreshToken = localStorage.getItem("refreshToken");

    if (!storedToken) {
      setAuthLoading(false);
      return;
    }

    //validate the token
    api
      .get("/auth/me")
      .then((res) => {
        setToken(storedToken);
        setUsername(res.data.username);
      })
      .catch(async () => {
        //access token expired
        if (!storedRefreshToken) {
          clearAuth();
          return;
        }

        //get a new access token
        try {
          const res = await api.post("/auth/refresh", {
            refreshToken: storedRefreshToken,
          });

          const newToken = res.data.accessToken;
          const newRefreshToken = res.data.refreshToken;

          localStorage.setItem("token", newToken);
          localStorage.setItem("refreshToken", newRefreshToken);

          setToken(newToken);

          //validate the new access token and set values
         const me = await api.get("/auth/me");

          setUsername(me.data.username);
        } catch {
          clearAuth();
        }
      })
      .finally(() => {
        setAuthLoading(false);
      });
  }, []);

  const login = (
    token: string,
    refreshToken: string,
    username: string,
  ) => {
    localStorage.setItem("token", token);
    localStorage.setItem("refreshToken", refreshToken);
   
    setToken(token);
    setUsername(username);
  };

  const logout = async () => {
    const refreshToken = localStorage.getItem("refreshToken");
    try {
      if (refreshToken) {
        await api.post("/auth/logout", { refreshToken });
      }
    } catch {
      //ignore backend errors
    }

    clearAuth();
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        username,
        isLoggedIn: !!token,
        isAuthLoading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be inside the authProvider");
  }

  return context;
}
