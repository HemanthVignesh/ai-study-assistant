import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

interface Subject {
  name: string;
  progress: number;
  icon: string;
  color: string;
}

interface DashboardStats {
  subjects: Subject[];
}

export function SubjectProgress() {
  const { data: stats, isLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/dashboard/stats"],
  });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Subject Progress</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i}>
                <div className="flex justify-between items-center mb-2">
                  <div className="flex items-center space-x-3">
                    <Skeleton className="w-8 h-8 rounded-lg" />
                    <Skeleton className="h-4 w-20" />
                  </div>
                  <Skeleton className="h-4 w-12" />
                </div>
                <Skeleton className="h-2 w-full rounded-full" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const subjects = stats?.subjects || [];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Subject Progress</CardTitle>
      </CardHeader>
      <CardContent>
        {subjects.length === 0 ? (
          <div className="text-center text-gray-500 dark:text-gray-400 py-8">
            <i className="fas fa-graduation-cap text-3xl mb-4 opacity-50"></i>
            <p>No subjects added yet</p>
            <p className="text-sm">Add subjects to track your progress</p>
          </div>
        ) : (
          <div className="space-y-4">
            {subjects.map((subject, index) => (
              <div key={index}>
                <div className="flex justify-between items-center mb-2">
                  <div className="flex items-center space-x-3">
                    <div className={`w-8 h-8 bg-${subject.color}-100 dark:bg-${subject.color}-900/20 rounded-lg flex items-center justify-center`}>
                      <i className={`${subject.icon} text-${subject.color}-600 dark:text-${subject.color}-400 text-sm`}></i>
                    </div>
                    <span className="font-medium text-gray-900 dark:text-white">{subject.name}</span>
                  </div>
                  <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                    {subject.progress}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div 
                    className={`bg-gradient-to-r from-${subject.color}-400 to-${subject.color}-600 h-2 rounded-full transition-all duration-300`}
                    style={{ width: `${subject.progress}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        )}
        
        <Button 
          variant="secondary" 
          className="w-full mt-4 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
          data-testid="button-add-subject"
        >
          <i className="fas fa-plus mr-2"></i>
          Add Subject
        </Button>
      </CardContent>
    </Card>
  );
}
