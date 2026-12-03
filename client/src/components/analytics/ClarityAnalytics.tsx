"use client";

import { useEffect, useRef } from "react";
import Clarity from "@microsoft/clarity";
import { useAuth } from "@/lib/auth/auth-context";

let clarityInitialized = false;

export function trackClarityEvent(eventName: string, tags?: Record<string, string>) {
  if (typeof window === "undefined") return;
  if (!process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID) return;
  try {
    if (tags) {
      Object.entries(tags).forEach(([k, v]) => {
        Clarity.setTag(k, v);
      });
    }
    Clarity.event(eventName);
  } catch {
    // Ignore analytics errors so user flows never break
  }
}

export default function ClarityAnalytics() {
  const { user } = useAuth();
  const lastIdentifiedRef = useRef<string | null>(null);

  useEffect(() => {
    const projectId = process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID?.trim();
    if (!projectId) return;

    if (!clarityInitialized) {
      try {
        Clarity.init(projectId);
        clarityInitialized = true;
      } catch {
        return;
      }
    }
  }, []);

  useEffect(() => {
    const projectId = process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID?.trim();
    if (!projectId || !clarityInitialized || !user) return;

    const identifier = user.userId || user.email;
    if (!identifier || lastIdentifiedRef.current === identifier) return;

    try {
      Clarity.identify(identifier, undefined, undefined, user.username || user.fullName);
      if (user.role) Clarity.setTag("role", user.role);
      Clarity.setTag("workspace", user.orgSlug ? `org:${user.orgSlug}` : "public");
      lastIdentifiedRef.current = identifier;
    } catch {
      // Ignore analytics errors
    }
  }, [user]);

  return null;
}
