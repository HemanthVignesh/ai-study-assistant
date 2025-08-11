import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface DashboardStats {
  studyProgress: number;
  studyTimeToday: number;
  flashcardsDue: number;
  aiInteractions: number;
}

export function StatsCards() {
  const { data: stats, isLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/dashboard/stats"],
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <Skeleton className="h-12 w-12 rounded-lg mb-4" />
              <Skeleton className="h-4 w-24 mb-1" />
              <Skeleton className="h-8 w-16" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="text-center text-gray-500 dark:text-gray-400">
              No data available
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const cards = [
    {
      title: "Study Progress",
      value: `${stats.studyProgress}%`,
      icon: "fas fa-chart-line",
      color: "primary",
      change: "+12%",
    },
    {
      title: "Study Time Today",
      value: `${Math.floor(stats.studyTimeToday / 60)}h ${stats.studyTimeToday % 60}m`,
      icon: "fas fa-clock",
      color: "secondary",
      change: "Active",
    },
    {
      title: "Flashcards Due",
      value: stats.flashcardsDue.toString(),
      icon: "fas fa-layer-group",
      color: "orange",
      change: "Due",
    },
    {
      title: "AI Interactions",
      value: stats.aiInteractions.toString(),
      icon: "fas fa-robot",
      color: "emerald",
      change: "+5",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {cards.map((card, index) => (
        <Card key={index} className="hover:shadow-md transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className={`w-12 h-12 bg-${card.color}-100 dark:bg-${card.color}-900/20 rounded-lg flex items-center justify-center`}>
                <i className={`${card.icon} text-${card.color}-600 dark:text-${card.color}-400 text-xl`}></i>
              </div>
              <span className={`text-sm font-medium text-${card.color}-600 dark:text-${card.color}-400`}>
                {card.change}
              </span>
            </div>
            <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
              {card.title}
            </h3>
            <p className="text-2xl font-bold text-gray-900 dark:text-white" data-testid={`text-${card.title.toLowerCase().replace(' ', '-')}`}>
              {card.value}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
