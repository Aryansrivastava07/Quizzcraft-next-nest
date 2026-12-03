import ProtectedRoute from "@/components/auth/ProtectedRoute";
import QuizBuilder from "@/components/create/QuizBuilder";

export default function CreateArenaPage() {
  return <ProtectedRoute><QuizBuilder liveArena /></ProtectedRoute>;
}
