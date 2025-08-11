import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

interface Activity {
  id: string;
  type: string;
  description: string;
  createdAt: string;
}

const activityIcons: Record<string, string> = {
  upload: "fas fa-file-upload",
  flashcard: "fas fa-layer-group", 
  chat: "fas fa-comments",
  "mind-map": "fas fa-project-diagram",
  "study-plan": "fas fa-calendar-alt",
};

const activityColors: Record<string, string> = {
  upload: "primary",
  flashcard: "orange",
  chat: "emerald", 
  "mind-map": "purple",
  "study-plan": "blue",
};

export function RecentActivity() {
  const { data: activities, isLoading } = useQuery<Activity[]>({
    queryKey: ["/api/activities"],
  });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex items-center space-x-4">
                <Skeleton className="w-10 h-10 rounded-full" />
                <div className="flex-1">
                  <Skeleton className="h-4 w-48 mb-1" />
                  <Skeleton className="h-3 w-24" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
      </CardHeader>
      <CardContent>
        {!activities || activities.length === 0 ? (
          <div className="text-center text-gray-500 dark:text-gray-400 py-8">
            <i className="fas fa-history text-3xl mb-4 opacity-50"></i>
            <p>No recent activity</p>
            <p className="text-sm">Start studying to see your activity here</p>
          </div>
        ) : (
          <div className="space-y-4">
            {activities.map((activity) => {
              const icon = activityIcons[activity.type] || "fas fa-circle";
              const color = activityColors[activity.type] || "gray";
              
              return (
                <div key={activity.id} className="flex items-center space-x-4">
                  <div className={`w-10 h-10 bg-${color}-100 dark:bg-${color}-900/20 rounded-full flex items-center justify-center`}>
                    <i className={`${icon} text-${color}-600 dark:text-${color}-400`}></i>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {activity.description}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {new Date(activity.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <Button variant="ghost" size="sm">
                    <i className="fas fa-chevron-right text-gray-400"></i>
                  </Button>
                </div>
              );
            })}
          </div>
        )}
        
        <Button variant="ghost" className="w-full mt-4 text-primary-600 hover:text-primary-700 font-medium text-sm">
          View All Activity
        </Button>
      </CardContent>
    </Card>
  );
}
