import Link from "next/link";

export default function ArenaNavigation({ creating = false, organizationSlug }: {
  creating?: boolean;
  organizationSlug?: string;
}) {
  const base = organizationSlug ? `/${encodeURIComponent(organizationSlug)}/arena` : "/join";
  const active = "bg-primary-container text-white";
  const inactive = "text-on-surface-variant hover:bg-surface-container-high hover:text-white";
  return (
    <nav aria-label="Live arena" className="mx-auto mb-6 flex w-fit rounded-xl border border-outline-variant bg-surface-container-low p-1">
      <Link href={base} aria-current={!creating ? "page" : undefined} className={`rounded-lg px-4 py-2 text-sm font-semibold ${creating ? inactive : active}`}>Join arena</Link>
      <Link href={base + "/create"} aria-current={creating ? "page" : undefined} className={`rounded-lg px-4 py-2 text-sm font-semibold ${creating ? active : inactive}`}>Create live arena</Link>
    </nav>
  );
}
