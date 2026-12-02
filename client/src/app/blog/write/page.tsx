import ProtectedRoute from "@/components/auth/ProtectedRoute";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import PublishingDesk from "@/components/blog/PublishingDesk";
export const metadata = {
  title: "Write for us | Quizz Craft",
  robots: { index: false, follow: false },
};
export default async function Write() {
  const session = await cookies();
  if (!session.has("accessToken") && !session.has("refreshToken"))
    redirect("/auth?redirect=%2Fblog%2Fwrite");
  return (
    <ProtectedRoute>
      <PublishingDesk />
    </ProtectedRoute>
  );
}
