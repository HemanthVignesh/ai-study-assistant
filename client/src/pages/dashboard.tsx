import { StatsCards } from "@/components/dashboard/stats-cards";
import { UploadSection } from "@/components/dashboard/upload-section";
import { AiChatPanel } from "@/components/dashboard/ai-chat-panel";
import { StudyToolsGrid } from "@/components/dashboard/study-tools-grid";
import { RecentActivity } from "@/components/dashboard/recent-activity";
import { SubjectProgress } from "@/components/dashboard/subject-progress";

export default function Dashboard() {
  return (
    <div className="space-y-8 animate-fade-in">
      {/* Dashboard Overview */}
      <StatsCards />

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <UploadSection />
        </div>
        <AiChatPanel />
      </div>

      {/* Study Tools Grid */}
      <StudyToolsGrid />

      {/* Recent Activity and Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RecentActivity />
        <SubjectProgress />
      </div>
    </div>
  );
}
