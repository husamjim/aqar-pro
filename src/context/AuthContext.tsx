"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

export interface User {
  id: string;
  email: string;
  name: string;
  phone: string | null;
  role: "BUYER" | "OWNER" | "ADMIN" | "MAINTENANCE";
  isVerified: boolean;
  badgeType: "NONE" | "VERIFIED_OWNER" | "VERIFIED_BROKER" | "VERIFIED_OFFICE";
  rating: number;
  subscription: "FREE" | "PRO" | "OFFICE" | "ENTERPRISE";
}

interface AuthContextProps {
  user: User | null;
  loading: boolean;
  allMockUsers: User[];
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  switchUser: (userId: string) => void;
}

const AuthContext = createContext<AuthContextProps | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [allMockUsers, setAllMockUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch all mock users for the developer switcher bar
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await fetch("/api/auth/users");
        if (res.ok) {
          const data = await res.json();
          setAllMockUsers(data.users);
          
          // Verify with server cookie first
          const meRes = await fetch("/api/auth/me");
          if (meRes.ok) {
            const meData = await meRes.json();
            if (meData.user) {
              setUser(meData.user);
              localStorage.setItem("auth_user", JSON.stringify(meData.user));
              return;
            }
          }

          // Fallback to localStorage
          const savedUser = localStorage.getItem("auth_user");
          if (savedUser) {
            const parsed = JSON.parse(savedUser);
            setUser(parsed);
            // Sync with server cookie
            await fetch("/api/auth/switch", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ userId: parsed.id }),
            });
          } else {
            // Auto login as buyer by default for demo
            const buyerUser = data.users.find((u: any) => u.role === "BUYER");
            if (buyerUser) {
              setUser(buyerUser);
              localStorage.setItem("auth_user", JSON.stringify(buyerUser));
              // Sync with server cookie
              await fetch("/api/auth/switch", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ userId: buyerUser.id }),
              });
            }
          }
        }
      } catch (err) {
        console.error("Failed to load users for auth switcher", err);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        localStorage.setItem("auth_user", JSON.stringify(data.user));
        return true;
      }
      return false;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  const logout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch (err) {
      console.error("Logout API failed", err);
    }
    setUser(null);
    localStorage.removeItem("auth_user");
  };

  const switchUser = async (userId: string) => {
    try {
      const res = await fetch("/api/auth/switch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        if (data.user) {
          localStorage.setItem("auth_user", JSON.stringify(data.user));
        } else {
          localStorage.removeItem("auth_user");
        }
      }
    } catch (err) {
      console.error("Switch user API failed", err);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, allMockUsers, login, logout, switchUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
