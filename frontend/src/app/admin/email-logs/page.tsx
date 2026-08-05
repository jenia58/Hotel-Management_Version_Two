"use client";

import { fetchBrowserApi } from "@/lib/api/api-browser";
import { PaginatedApiSuccess } from "@/types/api";
import { AdminEmailLogItem } from "@/types/notification";
import { useEffect, useState } from "react";

export default function AdminEmailLogsPage() {
  const [logs, setLogs] = useState<AdminEmailLogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [retryLoading, setRetryLoading] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const loadLogs = () => {
    fetchBrowserApi<PaginatedApiSuccess<AdminEmailLogItem>>("/admin/email-logs?limit=50")
      .then((res) => setLogs(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadLogs();
  }, []);

  const handleRetry = async (id: string) => {
    setRetryLoading(id);
    setMessage(null);
    try {
      await fetchBrowserApi(`/admin/email-logs/${id}/retry`, { method: "POST" });
      setMessage({ type: "success", text: `Scheduled immediate retry for email log #${id}` });
      loadLogs();
    } catch (err: unknown) {
      setMessage({ type: "error", text: (err as Error).message || "Failed to retry email delivery." });
    } finally {
      setRetryLoading(null);
    }
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-base-300 pb-4">
        <h1 className="font-display text-3xl font-bold">Email Outbox Logs</h1>
        <p className="text-sm text-base-content/70">Transactional email notification delivery monitoring and manual retry management</p>
      </div>

      {message && (
        <div className={`alert ${message.type === "success" ? "alert-success" : "alert-error"} text-xs`}>
          <span>{message.text}</span>
        </div>
      )}

      {loading ? (
        <div className="py-16 text-center">
          <span className="loading loading-spinner loading-lg text-primary"></span>
        </div>
      ) : (
        <div className="overflow-x-auto bg-base-100 rounded-2xl shadow-md border border-base-300">
          <table className="table w-full text-xs">
            <thead>
              <tr className="bg-base-200">
                <th>Log ID</th>
                <th>Template</th>
                <th>Recipient</th>
                <th>Subject</th>
                <th>Attempts</th>
                <th>Status</th>
                <th>Failure Reason</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id}>
                  <td className="font-mono text-xs">{log.id.slice(0, 8)}...</td>
                  <td><span className="badge badge-ghost text-[10px]">{log.template}</span></td>
                  <td>{log.recipient}</td>
                  <td className="max-w-xs truncate">{log.subject}</td>
                  <td>{log.attemptCount} / 3</td>
                  <td>
                    <span className={`badge badge-sm ${log.status === "SENT" ? "badge-success" : log.status === "PENDING" ? "badge-warning" : "badge-error"}`}>
                      {log.status}
                    </span>
                  </td>
                  <td className="font-mono text-[10px] text-error">{log.failureReason || "—"}</td>
                  <td>
                    {log.status === "FAILED" || log.status === "PENDING" ? (
                      <button
                        onClick={() => handleRetry(log.id)}
                        disabled={retryLoading === log.id}
                        className="btn btn-outline btn-xs btn-primary"
                      >
                        Retry Now
                      </button>
                    ) : (
                      <span className="text-base-content/40 text-[10px]">Delivered</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
