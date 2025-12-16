import { createContext, useContext, useState, useEffect } from "react";
import type {  ReactNode } from "react";

interface AuthContextType {
  isAuthorized: boolean;
  login: () => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("admin_auth");
    if (saved === "true") setIsAuthorized(true);
  }, []);

  const login = () => {
    localStorage.setItem("admin_auth", "true");
    setIsAuthorized(true);
  };

  const logout = () => {
    localStorage.removeItem("admin_auth");
    setIsAuthorized(false);
  };

  return (
    <AuthContext.Provider value={{ isAuthorized, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
