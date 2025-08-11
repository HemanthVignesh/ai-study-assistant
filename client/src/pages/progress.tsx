import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress as ProgressBar } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

interface DashboardStats {
  studyProgress: number;
  studyTimeToday: number;
  flashcardsDue: number;
  aiInteractions: number;
  subjects: Array<{
    name: string;
    progress: number;
    icon: string;
    color: string;
  }>;
  recentActivities: Array<{
    id: string;
    type: string;
    description: string;
    createdAt: string;
  }>;
}

interface StudyPlan {
  id: string;
  title: string;
  subject: string;
  progress: number;
  isActive: boolean;
}

interface Flashcard {
  subject: string;
  reviewCount: number;
  correctCount: number;
}

export default function Progress() {
  const { data: stats, isLoading: statsLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/dashboard/stats"],
  });

  const { data: studyPlans, isLoading: plansLoading } = useQuery<StudyPlan[]>({
    queryKey: ["/api/study-plans"],
  });

  const { data: flashcards, isLoading: flashcardsLoading } = useQuery<Flashcard[]>({
    queryKey: ["/api/flashcards"],
  });

  const calculateMasteryBySubject = () => {
    if (!flashcards || flashcards.length === 0) return {};
    
    const subjectStats: Record<string, { total: number; correct: number; reviews: number }> = {};
    
    flashcards.forEach(card => {
      if (!subjectStats[card.subject]) {
        subjectStats[card.subject] = { total: 0, correct: 0, reviews: 0 };
      }
      subjectStats[card.subject].total += 1;
      subjectStats[card.subject].correct += card.correctCount;
      subjectStats[card.subject].reviews += card.reviewCount;
    });

    return Object.entries(subjectStats).reduce((acc, [subject, stats]) => {
      acc[subject] = stats.reviews > 0 ? Math.round((stats.correct / stats.reviews) * 100) : 0;
      return acc;
    }, {} as Record<string, number>);
  };

  const masteryBySubject = calculateMasteryBySubject();

  const getProgressColor = (progress: number) => {
    if (progress >= 80) return 'text-green-600 dark:text-green-400';
    if (progress >= 60) return 'text-blue-600 dark:text-blue-400';
    if (progress >= 40) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-red-600 dark:text-red-400';
  };

  const getProgressLevel = (progress: number) => {
    if (progress >= 80) return { label: 'Excellent', color: 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300' };
    if (progress >= 60) return { label: 'Good', color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300' };
    if (progress >= 40) return { label: 'Fair', color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300' };
    return { label: 'Needs Work', color: 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300' };
  };

  if (statsLoading || plansLoading || flashcardsLoading) {
    return (
      <div className="space-y-6">
        <div>
          <Skeleton className="h-8 w-48 mb-2" />
          <Skeleton className="h-4 w-96" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <Skeleton className="h-6 w-32 mb-4" />
                <Skeleton className="h-8 w-16" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const overallProgress = stats?.studyProgress || 0;
  const progressLevel = getProgressLevel(overallProgress);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Progress Tracking</h1>
        <p className="text-gray-600 dark:text-gray-400">
          Monitor your learning progress across all subjects and study activities.
        </p>
      </div>

      {/* Overall Progress */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Overall Progress</span>
            <Badge className={progressLevel.color}>
              {progressLevel.label}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-4">
            <div className="flex-1">
              <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mb-2">
                <span>Study Progress</span>
                <span className={getProgressColor(overallProgress)}>{overallProgress}%</span>
              </div>
              <ProgressBar value={overallProgress} className="h-3" />
            </div>
            <div className={`text-3xl font-bold ${getProgressColor(overallProgress)}`}>
              {overallProgress}%
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Study Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400">Study Time Today</h3>
              <i className="fas fa-clock text-blue-500"></i>
            </div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white" data-testid="text-study-time">
              {stats ? `${Math.floor(stats.studyTimeToday / 60)}h ${stats.studyTimeToday % 60}m` : '0h 0m'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400">Flashcards Due</h3>
              <i className="fas fa-layer-group text-orange-500"></i>
            </div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white" data-testid="text-flashcards-due">
              {stats?.flashcardsDue || 0}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400">AI Interactions</h3>
              <i className="fas fa-robot text-emerald-500"></i>
            </div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white" data-testid="text-ai-interactions">
              {stats?.aiInteractions || 0}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400">Active Study Plans</h3>
              <i className="fas fa-calendar-alt text-purple-500"></i>
            </div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white" data-testid="text-active-plans">
              {studyPlans?.filter(plan => plan.isActive).length || 0}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Subject Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Subject Progress</CardTitle>
          </CardHeader>
          <CardContent>
            {stats?.subjects && stats.subjects.length > 0 ? (
              <div className="space-y-4">
                {stats.subjects.map((subject, index) => (
                  <div key={index}>
                    <div className="flex justify-between items-center mb-2">
                      <div className="flex items-center space-x-3">
                        <div className={`w-8 h-8 bg-${subject.color}-100 dark:bg-${subject.color}-900/20 rounded-lg flex items-center justify-center`}>
                          <i className={`${subject.icon} text-${subject.color}-600 dark:text-${subject.color}-400 text-sm`}></i>
                        </div>
                        <span className="font-medium text-gray-900 dark:text-white">{subject.name}</span>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-medium text-gray-600 dark:text-gray-400">
                          {subject.progress}%
                        </div>
                        {masteryBySubject[subject.name] !== undefined && (
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            {masteryBySubject[subject.name]}% mastery
                          </div>
                        )}
                      </div>
                    </div>
                    <ProgressBar value={subject.progress} className="h-2" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center text-gray-500 dark:text-gray-400 py-8">
                <i className="fas fa-graduation-cap text-3xl mb-4 opacity-50"></i>
                <p>No subjects added yet</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Study Plan Progress */}
        <Card>
          <CardHeader>
            <CardTitle>Study Plan Progress</CardTitle>
          </CardHeader>
          <CardContent>
            {studyPlans && studyPlans.length > 0 ? (
              <div className="space-y-4">
                {studyPlans.filter(plan => plan.isActive).slice(0, 5).map((plan) => (
                  <div key={plan.id}>
                    <div className="flex justify-between items-center mb-2">
                      <div>
                        <div className="font-medium text-gray-900 dark:text-white text-sm">
                          {plan.title}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          {plan.subject}
                        </div>
                      </div>
                      <div className="text-sm font-medium text-gray-600 dark:text-gray-400">
                        {plan.progress}%
                      </div>
                    </div>
                    <ProgressBar value={plan.progress} className="h-2" />
                  </div>
                ))}
                {studyPlans.filter(plan => plan.isActive).length === 0 && (
                  <div className="text-center text-gray-500 dark:text-gray-400 py-4">
                    <p>No active study plans</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center text-gray-500 dark:text-gray-400 py-8">
                <i className="fas fa-calendar-alt text-3xl mb-4 opacity-50"></i>
                <p>No study plans created yet</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Learning Analytics */}
      <Card>
        <CardHeader>
          <CardTitle>Learning Analytics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600 dark:text-blue-400 mb-2">
                {flashcards?.length || 0}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Total Flashcards</div>
            </div>
            
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600 dark:text-green-400 mb-2">
                {flashcards ? Math.round(
                  flashcards.reduce((acc, card) => acc + (card.reviewCount > 0 ? (card.correctCount / card.reviewCount) * 100 : 0), 0) 
                  / Math.max(flashcards.length, 1)
                ) : 0}%
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Average Accuracy</div>
            </div>
            
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600 dark:text-purple-400 mb-2">
                {flashcards ? flashcards.reduce((acc, card) => acc + card.reviewCount, 0) : 0}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Total Reviews</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recent Activities */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Study Activities</CardTitle>
        </CardHeader>
        <CardContent>
          {stats?.recentActivities && stats.recentActivities.length > 0 ? (
            <div className="space-y-3">
              {stats.recentActivities.map((activity) => {
                const activityIcons: Record<string, string> = {
                  upload: "fas fa-file-upload text-primary-500",
                  flashcard: "fas fa-layer-group text-orange-500", 
                  chat: "fas fa-comments text-emerald-500",
                  "mind-map": "fas fa-project-diagram text-purple-500",
                  "study-plan": "fas fa-calendar-alt text-blue-500",
                };
                
                return (
                  <div key={activity.id} className="flex items-center space-x-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <i className={activityIcons[activity.type] || "fas fa-circle text-gray-500"}></i>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {activity.description}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {new Date(activity.createdAt).toLocaleString()}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center text-gray-500 dark:text-gray-400 py-8">
              <i className="fas fa-history text-3xl mb-4 opacity-50"></i>
              <p>No recent activities</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
