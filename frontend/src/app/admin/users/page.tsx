"use client";

import { useEffect, useState, useCallback } from "react";
import { fetchBrowserApi } from "@/lib/api/api-browser";
import { MagnifyingGlassPlus, ShieldCheck, CheckCircle, XCircle } from "@phosphor-icons/react";

interface UserItem {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  image?: string;
  role: "ADMIN" | "USER";
  status: "ACTIVE" | "SUSPENDED" | "BANNED";
  phoneNumber?: string;
  phoneNumberVerified: boolean;
  identityConfigured: boolean;
  createdAt: string;
}

interface UsersApiResponse {
  success: true;
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  data: UserItem[];
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const loadUsers = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.append("search", search);
    if (roleFilter) params.append("role", roleFilter);
    if (statusFilter) params.append("status", statusFilter);

    fetchBrowserApi<UsersApiResponse>(`/admin/users?${params.toString()}`)
      .then((res) => {
        setUsers(res.data);
      })
      .catch((err: Error) => {
        setMessage({ type: "error", text: err.message || "Failed to load user directory." });
      })
      .finally(() => setLoading(false));
  }, [search, roleFilter, statusFilter]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleUpdateUser = async (userId: string, updates: { role?: "ADMIN" | "USER"; status?: "ACTIVE" | "SUSPENDED" | "BANNED" }) => {
    setUpdatingId(userId);
    setMessage(null);
    try {
      await fetchBrowserApi(`/admin/users/${userId}`, {
        method: "PATCH",
        body: JSON.stringify(updates),
      });
      setMessage({ type: "success", text: "User account updated successfully." });
      loadUsers();
    } catch (err: unknown) {
      setMessage({ type: "error", text: (err as Error).message || "Failed to update user." });
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-8 max-w-6xl">
      {/* Header */}
      <div className="border-b border-white/10 pb-6 flex flex-col md:flex-row justify-between md:items-end gap-4">
        <div>
          <span className="text-primary font-semibold text-xs tracking-widest uppercase">Administration</span>
          <h1 className="font-serif text-3xl font-bold text-white">User Directory & Status Management</h1>
          <p className="text-xs text-warm-gray mt-1">Manage guest accounts, role assignments, and verification status.</p>
        </div>
      </div>

      {message && (
        <div className={`p-4 rounded-lg text-xs font-medium border ${
          message.type === "success"
            ? "bg-green-500/10 border-green-500/20 text-green-300"
            : "bg-red-500/10 border-red-500/20 text-red-300"
        }`}>
          {message.text}
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="glass-panel p-6 rounded-2xl border border-white/10 grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
        <div className="relative">
          <input
            type="text"
            placeholder="Search by name, email, or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input w-full bg-neutral/95 text-white border border-white/20 focus:border-primary px-3.5 py-2 text-xs rounded-md shadow-inner"
          />
          <MagnifyingGlassPlus size={16} className="absolute right-3 top-3 text-white/50 pointer-events-none" />
        </div>

        <div>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="select w-full bg-neutral/95 text-white border border-white/20 focus:border-primary text-xs rounded-md shadow-inner"
          >
            <option value="">All Roles</option>
            <option value="USER">Customer (USER)</option>
            <option value="ADMIN">Administrator (ADMIN)</option>
          </select>
        </div>

        <div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="select w-full bg-neutral/95 text-white border border-white/20 focus:border-primary text-xs rounded-md shadow-inner"
          >
            <option value="">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="SUSPENDED">Suspended</option>
            <option value="BANNED">Banned</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="glass-panel rounded-2xl overflow-hidden border border-white/10 shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-white/10 bg-white/5 text-warm-gray uppercase tracking-widest text-[10px]">
                <th className="p-4 font-semibold">User Profile</th>
                <th className="p-4 font-semibold">Role</th>
                <th className="p-4 font-semibold">Status</th>
                <th className="p-4 font-semibold">Verifications</th>
                <th className="p-4 font-semibold">Joined Date</th>
                <th className="p-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-white/90">
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-warm-gray">
                    Loading user directory...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-warm-gray">
                    No users found matching query.
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr key={user.id} className="hover:bg-white/5 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-primary/20 text-primary border border-primary/30 flex items-center justify-center font-bold text-xs uppercase">
                          {user.name?.charAt(0) || "U"}
                        </div>
                        <div>
                          <p className="font-semibold text-white">{user.name}</p>
                          <p className="text-[11px] text-warm-gray">{user.email}</p>
                          {user.phoneNumber && (
                            <p className="text-[10px] text-white/50">{user.phoneNumber}</p>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="p-4">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] uppercase font-bold tracking-wider ${
                        user.role === "ADMIN"
                          ? "bg-primary/20 text-primary border border-primary/40"
                          : "bg-white/10 text-white/80"
                      }`}>
                        {user.role}
                      </span>
                    </td>

                    <td className="p-4">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] uppercase font-bold tracking-wider ${
                        user.status === "ACTIVE"
                          ? "bg-green-500/20 text-green-300"
                          : user.status === "SUSPENDED"
                          ? "bg-amber-500/20 text-amber-300"
                          : "bg-red-500/20 text-red-300"
                      }`}>
                        {user.status}
                      </span>
                    </td>

                    <td className="p-4 space-y-1">
                      <div className="flex items-center gap-1.5 text-[11px]">
                        {user.phoneNumberVerified ? (
                          <CheckCircle size={14} className="text-green-400 shrink-0" />
                        ) : (
                          <XCircle size={14} className="text-warm-gray shrink-0" />
                        )}
                        <span className={user.phoneNumberVerified ? "text-green-300" : "text-warm-gray"}>
                          Phone {user.phoneNumberVerified ? "Verified" : "Unverified"}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 text-[11px]">
                        {user.identityConfigured ? (
                          <ShieldCheck size={14} className="text-primary shrink-0" />
                        ) : (
                          <XCircle size={14} className="text-warm-gray shrink-0" />
                        )}
                        <span className={user.identityConfigured ? "text-primary font-medium" : "text-warm-gray"}>
                          NID {user.identityConfigured ? "Configured" : "Pending"}
                        </span>
                      </div>
                    </td>

                    <td className="p-4 text-warm-gray text-[11px]">
                      {new Date(user.createdAt).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </td>

                    <td className="p-4 text-right space-x-2">
                      <button
                        disabled={updatingId === user.id}
                        onClick={() =>
                          handleUpdateUser(user.id, {
                            role: user.role === "ADMIN" ? "USER" : "ADMIN",
                          })
                        }
                        className="px-3 py-1.5 rounded text-[10px] uppercase font-semibold border border-white/20 hover:border-primary hover:text-primary transition-colors disabled:opacity-50"
                      >
                        {user.role === "ADMIN" ? "Demote to User" : "Promote to Admin"}
                      </button>

                      <button
                        disabled={updatingId === user.id}
                        onClick={() =>
                          handleUpdateUser(user.id, {
                            status: user.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE",
                          })
                        }
                        className={`px-3 py-1.5 rounded text-[10px] uppercase font-semibold border transition-colors disabled:opacity-50 ${
                          user.status === "ACTIVE"
                            ? "border-red-500/40 text-red-300 hover:bg-red-500/10"
                            : "border-green-500/40 text-green-300 hover:bg-green-500/10"
                        }`}
                      >
                        {user.status === "ACTIVE" ? "Suspend" : "Activate"}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
