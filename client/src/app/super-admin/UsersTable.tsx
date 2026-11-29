"use client";

import { Fragment, useEffect, useState } from "react";
import { orgService } from "@/lib/api/org-service";
import { formatApiError } from "@/lib/api/client";
import type { AdminUserActivity } from "@/lib/api/types";

function recentActivity(user: AdminUserActivity) {
  return [
    ...user.recentQuizzes.map(event => ({ ...event, action: "Created quiz" })),
    ...user.recentAttempts.map(event => ({ ...event, action: "Attempted quiz" })),
  ].sort((a, b) => (Date.parse(b.date || "") || 0) - (Date.parse(a.date || "") || 0)).slice(0, 5);
}

export default function UsersTable({ search }: { search: string }) {
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<{ users: AdminUserActivity[]; total: number; pageSize: number } | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let active = true;
    setResult(null);
    setError("");
    setExpanded(null);
    const timer = setTimeout(async () => {
      try {
        const response = await orgService.getSuperAdminUsers(search, page);
        if (active) setResult(response.data);
      } catch (err) {
        if (active) setError(formatApiError(err));
      }
    }, search ? 200 : 0);
    return () => { active = false; clearTimeout(timer); };
  }, [page, search, retry]);

  if (error) return <div role="alert" className="p-4 text-red-200">{error} <button className="underline" onClick={() => setRetry(retry + 1)}>Retry</button></div>;
  if (!result) return <p role="status" className="p-8 text-center text-sm">Loading users...</p>;
  const pages = Math.max(1, Math.ceil(result.total / result.pageSize));

  return (
    <div className="rounded-2xl bg-[#0b0e1b]/80 border border-white/10 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-white/[0.03] text-on-surface-variant border-b border-white/10 uppercase">
            <tr>{["User", "Role", "Organization", "Groups", "Quizzes created", "Attempts", "Last quiz activity"].map(label =>
              <th key={label} scope="col" className="px-4 py-3">{label}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {result.users.map(user => {
              const events = recentActivity(user);
              const open = expanded === user.userId;
              return (
                <Fragment key={user.userId}>
                  <tr className="hover:bg-white/[0.02]">
                    <td className="px-4 py-3">
                      <button aria-expanded={open} onClick={() => setExpanded(open ? null : user.userId)}
                        className="font-semibold text-primary hover:underline">
                        {user.fullName || user.username} <span aria-hidden="true">{open ? "\u25b4" : "\u25be"}</span>
                      </button>
                      <div className="mt-1 text-on-surface-variant">{user.email}</div>
                    </td>
                    <td className="px-4 py-3">{(user.role || "PUBLIC_USER").replaceAll("_", " ").toLowerCase()}</td>
                    <td className="px-4 py-3">{user.organization || "None"}</td>
                    <td className="px-4 py-3">{user.groupCount}</td>
                    <td className="px-4 py-3">{user.quizCount}</td>
                    <td className="px-4 py-3">{user.attemptCount}</td>
                    <td className="px-4 py-3">{events[0]?.date ? new Date(events[0].date).toLocaleString() : "None recorded"}</td>
                  </tr>
                  {open && <tr><td colSpan={7} className="px-6 py-4 bg-white/[0.025]">
                    <strong>Recent quiz activity</strong>
                    {events.length ? <ul className="mt-2 space-y-2">{events.map((event, index) =>
                      <li key={index}>{event.action} &middot; {event.title}
                        {event.date && <time dateTime={event.date} className="ml-3 text-on-surface-variant">{new Date(event.date).toLocaleString()}</time>}
                      </li>)}</ul> : <p className="mt-2 text-on-surface-variant">No recorded quiz activity.</p>}
                  </td></tr>}
                </Fragment>
              );
            })}
            {!result.users.length && <tr><td colSpan={7} className="p-8 text-center">No users found.</td></tr>}
          </tbody>
        </table>
      </div>
      {pages > 1 && <nav aria-label="User pages" className="flex justify-end items-center gap-4 px-4 py-3 text-xs border-t border-white/10">
        <button disabled={page <= 1} className="disabled:opacity-40" onClick={() => setPage(page - 1)}>Previous</button>
        <span>Page {page} of {pages}</span>
        <button disabled={page >= pages} className="disabled:opacity-40" onClick={() => setPage(page + 1)}>Next</button>
      </nav>}
    </div>
  );
}
