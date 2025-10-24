import React, { createContext, useContext, useState, useEffect } from "react";

type AuthContextType = {
  token: string | null;
  role: "student" | "faculty" | "admin" | null;
  setAuth: (token: string | null, role: AuthContextType["role"]) => void;
  clearAuth: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }: { children: React.ReactNode }) => {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem("token"));
  const [role, setRole] = useState<AuthContextType["role"]>(() => (localStorage.getItem("role") as any) || null);

  useEffect(() => {
    if (token) localStorage.setItem("token", token);
    else localStorage.removeItem("token");
  }, [token]);
  useEffect(() => {
    if (role) localStorage.setItem("role", role);
    else localStorage.removeItem("role");
  }, [role]);

  const setAuth = (t: string | null, r: AuthContextType["role"]) => {
    setToken(t);
    setRole(r);
  };
  const clearAuth = () => {
    setToken(null);
    setRole(null);
  };

  return <AuthContext.Provider value={{ token, role, setAuth, clearAuth }}>{children}</AuthContext.Provider>;
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
