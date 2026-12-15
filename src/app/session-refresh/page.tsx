"use client";

import { useEffect, useState } from "react";

function safeDestination(value: string | null): string {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/session-refresh")) return "/analyze";
  return value;
}

export default function SessionRefreshPage() {
  const [message, setMessage] = useState("Refreshing your session…");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const next = safeDestination(params.get("next"));
    async function refresh() {
      try {
        let response = await fetch("/api/auth/refresh", { method: "POST" });
        if (response.status === 401) {
          // A concurrent request may have rotated the token moments ago.
          await new Promise((resolve) => window.setTimeout(resolve, 200));
          response = await fetch("/api/auth/refresh", { method: "POST" });
        }
        if (response.ok) window.location.replace(next);
        else window.location.replace(`/login?next=${encodeURIComponent(next)}`);
      } catch {
        setMessage("Could not refresh your session. Please sign in again.");
        window.location.replace(`/login?next=${encodeURIComponent(next)}`);
      }
    }
    void refresh();
  }, []);

  return <main className="auth-page"><p role="status">{message}</p></main>;
}
