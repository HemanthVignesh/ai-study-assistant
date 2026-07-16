import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface Subject {
  name: string;
  progress: number;
  icon: string;
  color: string;
}

interface DashboardStats {
  subjects: Subject[];
}

const colorOptions = [
  { name: "Blue", value: "primary", bg: "bg-primary-500" },
  { name: "Purple", value: "purple", bg: "bg-purple-500" },
  { name: "Orange", value: "orange", bg: "bg-orange-500" },
  { name: "Green", value: "emerald", bg: "bg-emerald-500" },
  { name: "Pink", value: "pink", bg: "bg-pink-500" },
  { name: "Red", value: "red", bg: "bg-red-500" },
];

const iconOptions = [
  { name: "Book", value: "fas fa-book" },
  { name: "Math", value: "fas fa-calculator" },
  { name: "Science", value: "fas fa-flask" },
  { name: "CS", value: "fas fa-laptop" },
  { name: "Music", value: "fas fa-music" },
  { name: "Language", value: "fas fa-globe" },
];

const getColorClasses = (color: string) => {
  switch (color) {
    case 'primary':
      return { bg: 'bg-primary-100 dark:bg-primary-900/20', text: 'text-primary-600 dark:text-primary-400' };
    case 'purple':
      return { bg: 'bg-purple-100 dark:bg-purple-900/20', text: 'text-purple-600 dark:text-purple-400' };
    case 'orange':
      return { bg: 'bg-orange-100 dark:bg-orange-900/20', text: 'text-orange-600 dark:text-orange-400' };
    case 'emerald':
      return { bg: 'bg-emerald-100 dark:bg-emerald-900/20', text: 'text-emerald-600 dark:text-emerald-400' };
    case 'pink':
      return { bg: 'bg-pink-100 dark:bg-pink-900/20', text: 'text-pink-600 dark:text-pink-400' };
    case 'blue':
      return { bg: 'bg-blue-100 dark:bg-blue-900/20', text: 'text-blue-600 dark:text-blue-400' };
    case 'red':
      return { bg: 'bg-red-100 dark:bg-red-900/20', text: 'text-red-600 dark:text-red-400' };
    default:
      return { bg: 'bg-gray-100 dark:bg-gray-900/20', text: 'text-gray-600 dark:text-gray-400' };
  }
};

const getGradientClasses = (color: string) => {
  switch (color) {
    case 'primary':
      return 'from-primary-400 to-primary-600';
    case 'purple':
      return 'from-purple-400 to-purple-600';
    case 'orange':
      return 'from-orange-400 to-orange-600';
    case 'emerald':
      return 'from-emerald-400 to-emerald-600';
    case 'pink':
      return 'from-pink-400 to-pink-600';
    case 'blue':
      return 'from-blue-400 to-blue-600';
    case 'red':
      return 'from-red-400 to-red-600';
    default:
      return 'from-gray-400 to-gray-600';
  }
};

export function SubjectProgress() {
  const { data: stats, isLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/dashboard/stats"],
  });

  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState("");
  const [color, setColor] = useState("primary");
  const [icon, setIcon] = useState("fas fa-book");

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const createSubjectMutation = useMutation({
    mutationFn: async (data: { name: string; color: string; icon: string }) => {
      const response = await fetch('/api/subjects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to create subject');
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Subject added",
        description: "Your new subject has been successfully added.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      setIsOpen(false);
      setName("");
      setColor("primary");
      setIcon("fas fa-book");
    },
    onError: (error) => {
      toast({
        title: "Failed to add subject",
        description: (error as Error).message,
        variant: "destructive",
      });
    },
  });

  const handleAddSubjectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    createSubjectMutation.mutate({ name, color, icon });
  };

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
            {subjects.map((subject, index) => {
              const colorClasses = getColorClasses(subject.color);
              const gradientClasses = getGradientClasses(subject.color);
              return (
                <div key={index}>
                  <div className="flex justify-between items-center mb-2">
                    <div className="flex items-center space-x-3">
                      <div className={`w-8 h-8 ${colorClasses.bg} rounded-lg flex items-center justify-center`}>
                        <i className={`${subject.icon} ${colorClasses.text} text-sm`}></i>
                      </div>
                      <span className="font-medium text-gray-900 dark:text-white">{subject.name}</span>
                    </div>
                    <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                      {subject.progress}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div 
                      className={cn("bg-gradient-to-r h-2 rounded-full transition-all duration-300", gradientClasses)}
                      style={{ width: `${subject.progress}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button 
              variant="secondary" 
              className="w-full mt-4 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
              data-testid="button-add-subject"
            >
              <i className="fas fa-plus mr-2"></i>
              Add Subject
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md bg-white dark:bg-gray-900">
            <DialogHeader>
              <DialogTitle className="text-gray-900 dark:text-white">Add Subject</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAddSubjectSubmit} className="space-y-4 pt-2">
              <div>
                <Label htmlFor="subjectName" className="text-gray-700 dark:text-gray-300">Subject Name</Label>
                <Input 
                  id="subjectName" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  placeholder="e.g. Mathematics, History, Physics"
                  className="mt-1 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                  required
                />
              </div>

              {/* Color Select */}
              <div>
                <Label className="text-gray-700 dark:text-gray-300">Theme Color</Label>
                <div className="grid grid-cols-6 gap-2 mt-2">
                  {colorOptions.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setColor(opt.value)}
                      className={cn(
                        "w-8 h-8 rounded-full border-2 transition-all flex items-center justify-center",
                        opt.bg,
                        color === opt.value 
                          ? "border-black dark:border-white scale-110" 
                          : "border-transparent opacity-75 hover:opacity-100"
                      )}
                      title={opt.name}
                    >
                      {color === opt.value && (
                        <i className="fas fa-check text-white text-xs"></i>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Icon Select */}
              <div>
                <Label className="text-gray-700 dark:text-gray-300">Icon</Label>
                <div className="grid grid-cols-6 gap-2 mt-2">
                  {iconOptions.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setIcon(opt.value)}
                      className={cn(
                        "p-2 rounded-lg border transition-all text-gray-700 dark:text-gray-300 flex items-center justify-center",
                        icon === opt.value 
                          ? "border-primary-500 bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400" 
                          : "border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800"
                      )}
                      title={opt.name}
                    >
                      <i className={cn(opt.value, "text-lg")}></i>
                    </button>
                  ))}
                </div>
              </div>

              <Button 
                type="submit" 
                disabled={createSubjectMutation.isPending || !name.trim()}
                className="w-full bg-primary-500 hover:bg-primary-600 mt-2 text-white"
              >
                {createSubjectMutation.isPending ? (
                  <>
                    <i className="fas fa-spinner fa-spin mr-2"></i>
                    Adding...
                  </>
                ) : (
                  <>
                    <i className="fas fa-plus mr-2"></i>
                    Add Subject
                  </>
                )}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}
