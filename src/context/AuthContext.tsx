/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from "react";
import { User, UserProfile } from "../types";

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  token: string | null;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (data: any) => Promise<boolean>;
  logout: () => void;
  updateProfile: (profileData: UserProfile) => Promise<boolean>;
  updateProfilePhoto: (base64Photo: string) => Promise<boolean>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem("edu_token"));
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Clear errors helper
  const clearError = () => setError(null);

  useEffect(() => {
    const fetchCurrentUser = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await fetch("/api/auth/me", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const data = await res.json();
        if (res.ok && data.user) {
          setUser({
            id: data.user.id,
            fullName: data.user.fullName,
            email: data.user.email,
            mobileNumber: data.user.mobileNumber,
            profilePhoto: data.user.profilePhoto,
            hasCompletedProfile: data.user.hasCompletedProfile,
          });
          if (data.user.profile) {
            setProfile(data.user.profile);
          }
        } else {
          // Token is dirty or dead
          localStorage.removeItem("edu_token");
          setToken(null);
        }
      } catch (err) {
        console.error("Auth hydration error", err);
      } finally {
        setLoading(false);
      }
    };

    fetchCurrentUser();
  }, [token]);

  const login = async (email: string, password: string): Promise<boolean> => {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Login failed. Please check credentials.");
        setLoading(false);
        return false;
      }
      localStorage.setItem("edu_token", data.token);
      setToken(data.token);
      setUser({
        id: data.user.id,
        fullName: data.user.fullName,
        email: data.user.email,
        mobileNumber: data.user.mobileNumber,
        profilePhoto: data.user.profilePhoto,
        hasCompletedProfile: data.user.hasCompletedProfile,
      });
      if (data.user.profile) {
        setProfile(data.user.profile);
      }
      setLoading(false);
      return true;
    } catch (err) {
      setError("Network error. Unable to contact authentication services.");
      setLoading(false);
      return false;
    }
  };

  const register = async (signUpData: any): Promise<boolean> => {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(signUpData),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Registration failed. Try a different email.");
        setLoading(false);
        return false;
      }
      localStorage.setItem("edu_token", data.token);
      setToken(data.token);
      setUser(data.user);
      setProfile(null);
      setLoading(false);
      return true;
    } catch (err) {
      setError("Network connection failed during registration process.");
      setLoading(false);
      return false;
    }
  };

  const logout = () => {
    localStorage.removeItem("edu_token");
    setToken(null);
    setUser(null);
    setProfile(null);
    setError(null);
  };

  const updateProfile = async (profileData: UserProfile): Promise<boolean> => {
    setError(null);
    if (!token) return false;
    try {
      const res = await fetch("/api/profile", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(profileData),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to update profile details.");
        return false;
      }
      setUser(data.user);
      setProfile(data.user.profile);
      return true;
    } catch (err) {
      setError("Failed to sync profile wizard over connection.");
      return false;
    }
  };

  const updateProfilePhoto = async (base64Photo: string): Promise<boolean> => {
    setError(null);
    if (!token) return false;
    try {
      const res = await fetch("/api/profile/photo", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ imageBase64: base64Photo }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to upload photo.");
        return false;
      }
      if (user) {
        setUser({ ...user, profilePhoto: base64Photo });
      }
      return true;
    } catch (err) {
      setError("Connection failure during image upload.");
      return false;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        token,
        loading,
        error,
        login,
        register,
        logout,
        updateProfile,
        updateProfilePhoto,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be called inside an AuthProvider");
  }
  return context;
};
