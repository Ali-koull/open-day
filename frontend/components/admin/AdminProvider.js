"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { sessionRequest, loginRequest, logoutRequest } from "@/lib/api";
import {
  changeAdminPassword,
  deleteAdminRecord,
  fetchAdminSnapshot,
  mappedSessionUser,
  resetAdminUserPassword,
  saveAdminFaculty,
  saveAdminMessage,
  saveAdminRecord,
  saveAdminStatus,
  setAdminUserStatus,
  updateAdminProfile,
} from "@/lib/admin-api";

const AdminContext = createContext(null);

export function AdminProvider({ children }) {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState(null);
  const [data, setData] = useState(null);

  const loadData = useCallback(async (currentUser) => {
    const snapshot = await fetchAdminSnapshot(currentUser);
    const mappedUser = mappedSessionUser(currentUser, snapshot.departments);
    setUser(mappedUser);
    setData(snapshot);
    return snapshot;
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const session = await sessionRequest();
        if (!active) return;
        await loadData(session.user);
      } catch {
        if (!active) return;
        setUser(null);
        setData(null);
      } finally {
        if (active) setReady(true);
      }
    })();
    return () => {
      active = false;
    };
  }, [loadData]);

  const login = useCallback(
    async (email, password) => {
      try {
        const session = await loginRequest(email, password);
        await loadData(session.user);
        return { ok: true };
      } catch (error) {
        return { ok: false, error: error?.code || "loginError" };
      }
    },
    [loadData],
  );

  const logout = useCallback(async () => {
    try {
      await logoutRequest();
    } catch {
      // The local session is cleared even if the API is unreachable.
    }
    setUser(null);
    setData(null);
  }, []);

  const refresh = useCallback(async () => {
    if (!user) return null;
    return loadData(user);
  }, [loadData, user]);

  const updateFaculty = useCallback(
    async (record) => {
      await saveAdminFaculty(record);
      await loadData(user);
    },
    [loadData, user],
  );

  const saveRecord = useCallback(
    async (collection, record) => {
      if (!data || !user) throw new Error("Session unavailable.");
      const saved = await saveAdminRecord(collection, record, data, user);
      await loadData(user);
      return saved;
    },
    [data, loadData, user],
  );

  const setStatus = useCallback(
    async (collection, id, status) => {
      await saveAdminStatus(collection, id, status);
      await loadData(user);
    },
    [loadData, user],
  );

  const deleteRecord = useCallback(
    async (collection, id) => {
      await deleteAdminRecord(collection, id);
      await loadData(user);
    },
    [loadData, user],
  );

  const updateMessage = useCallback(
    async (id, status) => {
      await saveAdminMessage(id, status);
      await loadData(user);
    },
    [loadData, user],
  );

  const setUserActive = useCallback(
    async (id, active) => {
      await setAdminUserStatus(id, active);
      await loadData(user);
    },
    [loadData, user],
  );

  const resetUserPassword = useCallback(async (id) => {
    return resetAdminUserPassword(id);
  }, []);

  const updateProfile = useCallback(
    async (patch) => {
      const result = await updateAdminProfile(patch);
      const nextUser = result?.user || { ...user, ...patch };
      await loadData(nextUser);
    },
    [loadData, user],
  );

  const changePassword = useCallback(async (currentPassword, newPassword) => {
    try {
      await changeAdminPassword(currentPassword, newPassword);
      setUser(null);
      setData(null);
      return true;
    } catch {
      return false;
    }
  }, []);

  const value = useMemo(
    () => ({
      ready,
      user,
      data,
      isAdmin: user?.role === "admin",
      login,
      logout,
      refresh,
      updateFaculty,
      saveRecord,
      setStatus,
      deleteRecord,
      updateMessage,
      setUserActive,
      resetUserPassword,
      updateProfile,
      changePassword,
    }),
    [
      ready,
      user,
      data,
      login,
      logout,
      refresh,
      updateFaculty,
      saveRecord,
      setStatus,
      deleteRecord,
      updateMessage,
      setUserActive,
      resetUserPassword,
      updateProfile,
      changePassword,
    ],
  );

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}

export function useAdmin() {
  const context = useContext(AdminContext);
  if (!context) throw new Error("useAdmin must be used inside AdminProvider");
  return context;
}
