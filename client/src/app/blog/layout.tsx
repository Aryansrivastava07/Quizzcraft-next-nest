import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
export default function BlogLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <a
        href="#blog-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-0 focus:z-[60] bg-surface text-primary"
      >
        Skip to blog content
      </a>
      <Navbar prefetch={false} />
      <main
        id="blog-content"
        className="min-h-screen bg-[radial-gradient(ellipse_at_top_left,rgba(139,92,246,.09),transparent_48rem)] px-4 sm:px-8 pt-24 sm:pt-28 pb-20 break-words"
      >
        {children}
      </main>
      <Footer prefetch={false} />
    </>
  );
}
