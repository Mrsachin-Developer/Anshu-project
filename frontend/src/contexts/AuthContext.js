import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { signInWithPopup, signOut } from "firebase/auth";
import { auth, googleProvider } from "../services/firebase";
import { authAPI } from "../services/api";
import toast from "react-hot-toast";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = useCallback(async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const res = await authAPI.getMe();
      
      // The backend returns { success: true, message: 'Success', data: user }
      // After axios interceptor, we get the same structure
      const userData = res.data || res;
      
      if (userData) {
        setUser(userData);
      } else {
        localStorage.removeItem("token");
        setUser(null);
      }
    } catch (err) {
      localStorage.removeItem("token");
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const login = async (email, password) => {
    const res = await authAPI.login({ email, password });

    localStorage.setItem("token", res.data.token);
    setUser(res.data.user);
    toast.success("Welcome back " + (res.data.user.name || "User"));

    return res.data.user;
  };

  const register = async (data) => {
    const res = await authAPI.register(data);

    localStorage.setItem("token", res.data.token);
    setUser(res.data.user);
    toast.success("Account created successfully");

    return res.data.user;
  };

  const loginWithGoogle = async (role = "student") => {
    try {
      // Clear any existing popup operations
      await signOut(auth).catch(() => {});
      
      const result = await signInWithPopup(auth, googleProvider);

      if (!result || !result.user) {
        throw new Error("No user data received from Google");
      }

      const firebaseToken = await result.user.getIdToken();

      const res = await authAPI.firebaseAuth({
        firebaseToken: firebaseToken,
        role: role
      });

      if (!res || !res.data || !res.data.token || !res.data.user) {
        throw new Error("Invalid response from server");
      }

      localStorage.setItem("token", res.data.token);
      setUser(res.data.user);
      toast.success("Welcome " + (res.data.user.name || "User"));

      return res.data.user;

    } catch (err) {
      console.error("Google login error:", err);
      console.error("Error details:", JSON.stringify(err, null, 2));
      
      // More detailed error messages
      if (err.code === 'auth/popup-closed-by-user') {
        toast.error("Sign-in popup was closed");
      } else if (err.code === 'auth/popup-blocked') {
        toast.error("Popup was blocked. Please allow popups for this site");
      } else if (err.code === 'auth/unauthorized-domain') {
        toast.error("Domain not authorized. Add localhost to Firebase authorized domains");
      } else if (err.code === 'auth/cancelled-popup-request') {
        // Silent - user cancelled
        return;
      } else if (err.message) {
        toast.error(err.message);
      } else {
        toast.error("Google login failed");
      }

      throw err;
    }
  };

  const logout = async () => {
    await signOut(auth).catch(() => {});
    localStorage.removeItem("token");
    setUser(null);
    toast.success("Logged out successfully");
  };

  const value = {
    user,
    loading,
    login,
    register,
    loginWithGoogle,
    logout,
    fetchProfile
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);