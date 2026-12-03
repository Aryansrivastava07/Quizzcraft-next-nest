import Image from "next/image";
import Link from "next/link";

export default function Footer({ prefetch }: { prefetch?: boolean } = {}) {
  const routes = [
    { label: "Blog", href: "/blog" },
    { label: "Create Quiz", href: "/create" },
    { label: "Review & Editor", href: "/editor" },
    { label: "Deploy Hub", href: "/deploy" },
    { label: "Live Arena (PIN)", href: "/join" },
    { label: "Explore Arenas", href: "/quizzes" },
    { label: "Pricing & Limits", href: "/pricing" },
    { label: "For Institutions", href: "/institutions" },
    { label: "Leaderboard", href: "/results" },
    { label: "Sign In", href: "/auth" },
  ];

  return (
    <footer className="w-full bg-surface-container-lowest/90 border-t border-outline-variant/30 relative z-10 backdrop-blur-md">
      <div className="max-w-max-width-canvas mx-auto px-gutter-desktop py-10 flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <Link prefetch={prefetch} href="/" className="flex items-center gap-2.5 group">
            <div className="w-7 h-7 rounded-lg overflow-hidden border border-white/15 flex items-center justify-center shadow-md shadow-primary-container/20 group-hover:scale-105 transition-transform bg-surface-container-high shrink-0">
              <Image width={28} height={28}
                src="/images/logo-icon.png"
                alt="QuizzCraft Logo"
                className="w-full h-full object-cover"
              />
            </div>
            <span className="font-headline-sm text-white font-bold">
              QuizzCraft<span className="text-tertiary">.app</span>
            </span>
          </Link>
          <span className="font-body-sm text-on-surface-variant text-xs text-center sm:text-left">
            &copy; 2026 QuizzCraft.app. Next-Gen Quiz Platform.
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-5 text-xs font-label-code text-on-surface-variant">
          {routes.map((item) => (
            <Link prefetch={prefetch}
              key={item.href}
              href={item.href}
              className="hover:text-primary transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </footer>
  );
}
