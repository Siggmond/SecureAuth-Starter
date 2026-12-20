"use client";

import Link from "next/link";
import { ArrowLeft, RefreshCw, Shield } from "lucide-react";
import { useEffect, useState } from "react";
import { apiFetch, type User } from "../lib/api";

type AuditLog = {
  id: string;
  action: string;
  success: boolean;
  createdAt: string;
};

export function AdminUsersView() {
  const [users, setUsers] = useState<User[]>([]);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [saving, setSaving] = useState("");
  const [message, setMessage] = useState("");

  async function load() {
    setIsRefreshing(true);
    try {
      const [usersResponse, logsResponse] = await Promise.all([
        apiFetch<{ users: User[] }>("/api/admin/users"),
        apiFetch<{ logs: AuditLog[] }>("/api/admin/audit-logs")
      ]);
      setUsers(usersResponse.users);
      setLogs(logsResponse.logs);
      setError(null);
    } catch {
      setUsers([]);
      setLogs([]);
      setError("Could not load users. Check your connection and administrator access.");
    } finally {
      setIsRefreshing(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function updateRole(userId: string, role: User["role"]) {
    if (saving || !window.confirm("Change this account to " + role.toLowerCase() + "?")) return;
    setSaving(userId);
    setMessage("");
    try {
      await apiFetch("/api/admin/users/" + userId + "/role", {
        method: "PATCH",
        body: JSON.stringify({ role })
      });
      setMessage("Role updated.");
      await load();
    } catch {
      setError("Could not confirm this role change. Refresh the user list before trying again.");
    } finally {
      setSaving("");
    }
  }

  return (
    <main className="app-shell">
      <nav className="topbar">
        <Link href="/dashboard" className="icon-link">
          <ArrowLeft aria-hidden="true" size={18} />
          Dashboard
        </Link>
        <button
          className="icon-button"
          type="button"
          onClick={load}
          aria-label="Refresh"
          disabled={isRefreshing || !!saving}
        >
          <RefreshCw aria-hidden="true" size={18} />
        </button>
      </nav>

      <section className="section-heading">
        <Shield aria-hidden="true" size={26} />
        <div>
          <h1>User management</h1>
          <p>Role changes are recorded in the audit log.</p>
        </div>
      </section>

      {error ? <p className="notice error">{error}</p> : null}

      {message && !error && (
        <p role="status" className="notice success">
          {message}
        </p>
      )}
      <div className="table-shell">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Status</th>
              <th>Role</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td data-label="Name">{user.name}</td>
                <td data-label="Email">{user.email}</td>
                <td data-label="Status">{user.emailVerifiedAt ? "Verified" : "Pending"}</td>
                <td data-label="Role">
                  <select
                    aria-label={"Role for " + user.name}
                    disabled={!!saving || isRefreshing}
                    value={user.role}
                    onChange={(event) => void updateRole(user.id, event.target.value as User["role"])}
                  >
                    <option value="USER">User</option>
                    <option value="ADMIN">Admin</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <section className="audit-list" aria-label="Recent audit events">
        <h2>Recent audit events</h2>
        {logs.slice(0, 8).map((log) => (
          <article key={log.id} className="audit-item">
            <span>{log.action.replaceAll("_", " ")}</span>
            <strong>{log.success ? "success" : "failed"}</strong>
            <time>{new Date(log.createdAt).toLocaleString()}</time>
          </article>
        ))}
      </section>
    </main>
  );
}
