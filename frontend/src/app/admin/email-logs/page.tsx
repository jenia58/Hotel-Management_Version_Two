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
    <div className="space-y-8 max-w-6xl">
      <div className="border-b border-white/10 pb-6">
        <span className="text-primary font-semibold text-xs tracking-widest uppercase">System Outbox</span>
        <h1 className="font-serif text-3xl font-bold text-white">Email Outbox Logs</h1>
        <p className="text-xs text-warm-gray mt-1">Transactional email notification delivery monitoring and manual retry management.</p>
      </div>

      {message && (
        <div
          className={`p-3.5 rounded-lg text-xs font-medium border ${
            message.type === "success"
              ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/30"
              : "bg-red-500/20 text-red-300 border-red-500/30"
          }`}
        >
          {message.text}
        </div>
      )}

      {loading ? (
        <div className="py-20 text-center">
          <span className="loading loading-spinner loading-lg text-primary"></span>
        </div>
      ) : (
        <div className="glass-panel rounded-xl overflow-hidden border border-white/10 shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-white/5 border-b border-white/10 uppercase tracking-wider text-warm-gray font-semibold">
                <tr>
                  <th className="px-6 py-4">Log ID</th>
                  <th className="px-6 py-4">Template</th>
                  <th className="px-6 py-4">Recipient</th>
                  <th className="px-6 py-4">Subject</th>
                  <th className="px-6 py-4">Attempts</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Failure Reason</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-white/90">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4 font-mono text-[11px] text-primary">{log.id.slice(0, 8)}...</td>
                    <td className="px-6 py-4">
                      <span className="bg-white/10 text-white/80 px-2 py-0.5 rounded text-[10px] uppercase font-mono">
                        {log.template}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-medium">{log.recipient}</td>
                    <td className="px-6 py-4 max-w-xs truncate text-warm-gray">{log.subject}</td>
                    <td className="px-6 py-4 text-warm-gray">{log.attemptCount} / 3</td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-semibold tracking-wider uppercase ${
                          log.status === "SENT"
                            ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                            : log.status === "PENDING"
                            ? "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                            : "bg-red-500/20 text-red-400 border border-red-500/30"
                        }`}
                      >
                        {log.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-mono text-[10px] text-red-400 max-w-xs truncate">
                      {log.failureReason || "—"}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {log.status === "FAILED" || log.status === "PENDING" ? (
                        <button
                          onClick={() => handleRetry(log.id)}
                          disabled={retryLoading === log.id}
                          className="bg-primary/20 hover:bg-primary text-primary hover:text-neutral border border-primary/30 px-3 py-1 rounded text-[11px] font-semibold uppercase tracking-wider transition-colors"
                        >
                          Retry Now
                        </button>
                      ) : (
                        <span className="text-white/40 text-[10px] italic">Delivered</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
