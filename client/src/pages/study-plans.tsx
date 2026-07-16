import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";

interface StudyPlan {
  id: string;
  title: string;
  subject: string;
  deadline: string;
  schedule: Array<{
    day: number;
    topics: string[];
    duration: number;
    activities: string[];
  }>;
  progress: number;
  isActive: boolean;
  createdAt: string;
}

export default function StudyPlans() {
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [subjects, setSubjects] = useState<string[]>(['']);
  const [deadline, setDeadline] = useState('');
  const [level, setLevel] = useState('intermediate');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: studyPlans, isLoading } = useQuery<StudyPlan[]>({
    queryKey: ["/api/study-plans"],
  });

  const activeStudyPlans = studyPlans?.filter(p => p.isActive) || [];

  const createPlanMutation = useMutation({
    mutationFn: async (planData: { subjects: string[]; deadline: string; level: string }) => {
      const response = await fetch('/api/study-plans', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(planData),
      });
      if (!response.ok) throw new Error('Failed to create study plan');
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Study plan created!",
        description: "Your AI-generated study plan is ready.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/study-plans"] });
      setShowCreateDialog(false);
      setSubjects(['']);
      setDeadline('');
      setLevel('intermediate');
    },
    onError: (error) => {
      toast({
        title: "Failed to create study plan",
        description: (error as Error).message,
        variant: "destructive",
      });
    },
  });

  const updateProgressMutation = useMutation({
    mutationFn: async ({ id, progress }: { id: string; progress: number }) => {
      const response = await fetch(`/api/study-plans/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ progress }),
      });
      if (!response.ok) throw new Error('Failed to update progress');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/study-plans"] });
    },
  });

  const handleCreatePlan = () => {
    const validSubjects = subjects.filter(s => s.trim());
    if (validSubjects.length === 0 || !deadline) {
      toast({
        title: "Missing information",
        description: "Please provide subjects and deadline.",
        variant: "destructive",
      });
      return;
    }

    createPlanMutation.mutate({
      subjects: validSubjects,
      deadline,
      level,
    });
  };

  const addSubjectField = () => {
    setSubjects([...subjects, '']);
  };

  const updateSubject = (index: number, value: string) => {
    const updated = [...subjects];
    updated[index] = value;
    setSubjects(updated);
  };

  const removeSubject = (index: number) => {
    if (subjects.length > 1) {
      setSubjects(subjects.filter((_, i) => i !== index));
    }
  };

  const getStatusColor = (progress: number, isActive: boolean) => {
    if (!isActive) return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-300';
    if (progress >= 90) return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300';
    if (progress >= 50) return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300';
    return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300';
  };

  const getStatusLabel = (progress: number, isActive: boolean) => {
    if (!isActive) return 'Completed';
    if (progress >= 90) return 'Almost Done';
    if (progress >= 50) return 'On Track';
    return 'Getting Started';
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <Skeleton className="h-8 w-48 mb-2" />
          <Skeleton className="h-4 w-96" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {Array.from({ length: 2 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <Skeleton className="h-6 w-48 mb-4" />
                <Skeleton className="h-4 w-32 mb-4" />
                <Skeleton className="h-2 w-full mb-4" />
                <Skeleton className="h-20 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Study Plans</h1>
          <p className="text-gray-600 dark:text-gray-400">
            AI-generated personalized study schedules to help you reach your goals.
          </p>
        </div>
        
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <Button className="bg-primary-500 hover:bg-primary-600" data-testid="button-create-study-plan">
              <i className="fas fa-plus mr-2"></i>
              Create Plan
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Create Study Plan</DialogTitle>
            </DialogHeader>
            
            <div className="space-y-4">
              <div>
                <Label>Subjects</Label>
                {subjects.map((subject, index) => (
                  <div key={index} className="flex space-x-2 mt-2">
                    <Input
                      value={subject}
                      onChange={(e) => updateSubject(index, e.target.value)}
                      placeholder="Enter subject"
                      className="flex-1"
                    />
                    {subjects.length > 1 && (
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => removeSubject(index)}
                      >
                        <i className="fas fa-times"></i>
                      </Button>
                    )}
                  </div>
                ))}
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={addSubjectField}
                  className="mt-2"
                >
                  <i className="fas fa-plus mr-2"></i>
                  Add Subject
                </Button>
              </div>

              <div>
                <Label htmlFor="deadline">Deadline</Label>
                <Input
                  id="deadline"
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="mt-1"
                />
              </div>

              <div>
                <Label>Current Level</Label>
                <Select value={level} onValueChange={setLevel}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="beginner">Beginner</SelectItem>
                    <SelectItem value="intermediate">Intermediate</SelectItem>
                    <SelectItem value="advanced">Advanced</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button 
                onClick={handleCreatePlan}
                disabled={createPlanMutation.isPending}
                className="w-full bg-primary-500 hover:bg-primary-600"
                data-testid="button-generate-plan"
              >
                {createPlanMutation.isPending ? (
                  <>
                    <i className="fas fa-spinner fa-spin mr-2"></i>
                    Generating...
                  </>
                ) : (
                  <>
                    <i className="fas fa-magic mr-2"></i>
                    Generate Plan
                  </>
                )}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {!activeStudyPlans || activeStudyPlans.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <i className="fas fa-calendar-alt text-4xl text-gray-400 mb-4"></i>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">No Study Plans Yet</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Create your first AI-powered study plan to organize your learning.
            </p>
            <Button 
              onClick={() => setShowCreateDialog(true)}
              className="bg-primary-500 hover:bg-primary-600"
            >
              <i className="fas fa-plus mr-2"></i>
              Create Your First Plan
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {activeStudyPlans.map((plan) => (
            <Card key={plan.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{plan.title}</CardTitle>
                  <Badge className={getStatusColor(plan.progress, plan.isActive)}>
                    {getStatusLabel(plan.progress, plan.isActive)}
                  </Badge>
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400">
                  Subject: {plan.subject}
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400">
                  Deadline: {new Date(plan.deadline).toLocaleDateString()}
                </div>
              </CardHeader>
              
              <CardContent>
                <div className="mb-4">
                  <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mb-2">
                    <span>Progress</span>
                    <span>{plan.progress}%</span>
                  </div>
                  <Progress value={plan.progress} className="h-2" />
                </div>

                {plan.schedule && plan.schedule.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="font-medium text-gray-900 dark:text-white">Upcoming Sessions</h4>
                    {plan.schedule.slice(0, 3).map((session, index) => (
                      <div key={index} className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
                        <div className="flex justify-between items-start mb-2">
                          <span className="font-medium text-sm">Day {session.day}</span>
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            {session.duration} min
                          </span>
                        </div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                          {session.topics.slice(0, 2).join(', ')}
                          {session.topics.length > 2 && ` +${session.topics.length - 2} more`}
                        </div>
                      </div>
                    ))}
                    
                    <div className="flex space-x-2 mt-4">
                      <Button size="sm" variant="outline" className="flex-1">
                        <i className="fas fa-eye mr-2"></i>
                        View Details
                      </Button>
                      <Button 
                        size="sm" 
                        className="flex-1 bg-primary-500 hover:bg-primary-600"
                        onClick={() => updateProgressMutation.mutate({ 
                          id: plan.id, 
                          progress: Math.min(100, plan.progress + 10) 
                        })}
                        data-testid={`button-update-progress-${plan.id}`}
                      >
                        <i className="fas fa-check mr-2"></i>
                        Mark Progress
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
