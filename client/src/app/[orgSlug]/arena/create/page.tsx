"use client";

import { redirect, useParams } from "next/navigation";
import QuizBuilder from "@/components/create/QuizBuilder";
import OrgWorkspaceGuard from "@/components/org/OrgWorkspaceGuard";

export default function CreateOrgArenaPage() {
  const { orgSlug } = useParams<{ orgSlug: string }>();
  return <OrgWorkspaceGuard orgSlug={orgSlug}>
    {({ organization, isOrgAdmin, userRole }) => {
      if (!isOrgAdmin && userRole !== "ORG_PARTNER" && userRole !== "SUPER_ADMIN") {
        redirect(`/${encodeURIComponent(orgSlug)}/arena`);
      }
      return <QuizBuilder liveArena organization={organization} />;
    }}
  </OrgWorkspaceGuard>;
}
