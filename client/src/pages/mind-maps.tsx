import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";

interface MindMap {
  id: string;
  title: string;
  subject: string;
  data: {
    central: string;
    branches: Array<{
      title: string;
      subtopics: string[];
      connections: string[];
    }>;
  };
  createdAt: string;
  updatedAt: string;
}

export default function MindMaps() {
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [selectedMap, setSelectedMap] = useState<MindMap | null>(null);
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [topic, setTopic] = useState('');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: mindMaps, isLoading } = useQuery<MindMap[]>({
    queryKey: ["/api/mind-maps"],
  });

  const activeMindMaps = mindMaps?.filter(m => m.data && m.data.central) || [];

  const createMapMutation = useMutation({
    mutationFn: async (mapData: { title: string; subject: string; topic: string }) => {
      const response = await fetch('/api/mind-maps', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(mapData),
      });
      if (!response.ok) throw new Error('Failed to create mind map');
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Mind map created!",
        description: "Your AI-generated mind map is ready.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/mind-maps"] });
      setShowCreateDialog(false);
      setTitle('');
      setSubject('');
      setTopic('');
    },
    onError: (error) => {
      toast({
        title: "Failed to create mind map",
        description: (error as Error).message,
        variant: "destructive",
      });
    },
  });

  const handleCreateMap = () => {
    if (!title.trim() || !subject.trim() || !topic.trim()) {
      toast({
        title: "Missing information",
        description: "Please fill in all fields.",
        variant: "destructive",
      });
      return;
    }

    createMapMutation.mutate({ title, subject, topic });
  };

  const getSubjectColor = (subject: string) => {
    const colors = {
      'Physics': 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300',
      'Mathematics': 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300',
      'Biology': 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/20 dark:text-emerald-300',
      'Chemistry': 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-300',
      'History': 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-300',
    };
    return colors[subject as keyof typeof colors] || 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-300';
  };

  const MindMapViewer = ({ mindMap }: { mindMap: MindMap }) => (
    <div className="space-y-6">
      <div className="text-center">
        <div className="w-32 h-32 bg-gradient-to-br from-primary-400 to-secondary-500 rounded-full flex items-center justify-center mx-auto mb-4 text-white font-bold text-lg shadow-lg">
          {mindMap.data.central}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {mindMap.data.branches?.map((branch, index) => (
          <Card key={index} className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">{branch.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {branch.subtopics.map((subtopic, subIndex) => (
                  <div 
                    key={subIndex}
                    className="bg-gray-100 dark:bg-gray-800 rounded-lg p-2 text-sm"
                  >
                    {subtopic}
                  </div>
                ))}
              </div>
              {branch.connections && branch.connections.length > 0 && (
                <div className="mt-4 pt-3 border-t border-gray-200 dark:border-gray-700">
                  <div className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-2">
                    Connected to:
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {branch.connections.map((connection, connIndex) => (
                      <Badge key={connIndex} variant="outline" className="text-xs">
                        {connection}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <Skeleton className="h-8 w-48 mb-2" />
          <Skeleton className="h-4 w-96" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <Skeleton className="h-6 w-48 mb-4" />
                <Skeleton className="h-4 w-32 mb-4" />
                <Skeleton className="h-20 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (selectedMap) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">{selectedMap.title}</h1>
            <div className="flex items-center space-x-2">
              <Badge className={getSubjectColor(selectedMap.subject)}>
                {selectedMap.subject}
              </Badge>
              <span className="text-gray-500 dark:text-gray-400 text-sm">
                Last updated: {new Date(selectedMap.updatedAt).toLocaleDateString()}
              </span>
            </div>
          </div>
          <Button 
            variant="outline" 
            onClick={() => setSelectedMap(null)}
            data-testid="button-back-to-maps"
          >
            <i className="fas fa-arrow-left mr-2"></i>
            Back to Maps
          </Button>
        </div>

        <Card>
          <CardContent className="p-6">
            <MindMapViewer mindMap={selectedMap} />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Mind Maps</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Visualize concepts and connections with AI-generated mind maps.
          </p>
        </div>
        
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <Button className="bg-primary-500 hover:bg-primary-600" data-testid="button-create-mind-map">
              <i className="fas fa-plus mr-2"></i>
              Create Mind Map
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Create Mind Map</DialogTitle>
            </DialogHeader>
            
            <div className="space-y-4">
              <div>
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter mind map title"
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="subject">Subject</Label>
                <Input
                  id="subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g., Biology, Physics"
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="topic">Central Topic</Label>
                <Input
                  id="topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g., Photosynthesis, Gravity"
                  className="mt-1"
                />
              </div>

              <Button 
                onClick={handleCreateMap}
                disabled={createMapMutation.isPending}
                className="w-full bg-primary-500 hover:bg-primary-600"
                data-testid="button-generate-mind-map"
              >
                {createMapMutation.isPending ? (
                  <>
                    <i className="fas fa-spinner fa-spin mr-2"></i>
                    Generating...
                  </>
                ) : (
                  <>
                    <i className="fas fa-magic mr-2"></i>
                    Generate Mind Map
                  </>
                )}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {!activeMindMaps || activeMindMaps.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <i className="fas fa-project-diagram text-4xl text-gray-400 mb-4"></i>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">No Mind Maps Yet</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Create your first AI-generated mind map to visualize concepts and connections.
            </p>
            <Button 
              onClick={() => setShowCreateDialog(true)}
              className="bg-primary-500 hover:bg-primary-600"
            >
              <i className="fas fa-plus mr-2"></i>
              Create Your First Mind Map
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {activeMindMaps.map((mindMap) => (
            <Card key={mindMap.id} className="hover:shadow-md transition-shadow cursor-pointer group">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <CardTitle className="text-lg group-hover:text-primary-600 transition-colors">
                    {mindMap.title}
                  </CardTitle>
                  <Badge className={getSubjectColor(mindMap.subject)}>
                    {mindMap.subject}
                  </Badge>
                </div>
              </CardHeader>
              
              <CardContent>
                <div className="mb-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-purple-400 to-indigo-500 rounded-full flex items-center justify-center mx-auto text-white font-bold text-sm">
                    {mindMap.data.central}
                  </div>
                </div>

                <div className="text-center mb-4">
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {mindMap.data.branches?.length || 0} main branches
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Created: {new Date(mindMap.createdAt).toLocaleDateString()}
                  </p>
                </div>

                {/* Mini preview of branches */}
                <div className="flex items-center justify-center space-x-2 mb-4 overflow-hidden">
                  {mindMap.data.branches?.slice(0, 3).map((branch, index) => (
                    <div key={index} className="flex items-center">
                      <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
                      {index < 2 && <div className="w-4 h-px bg-purple-300"></div>}
                    </div>
                  ))}
                </div>

                <Button 
                  className="w-full bg-purple-500 hover:bg-purple-600"
                  onClick={() => setSelectedMap(mindMap)}
                  data-testid={`button-view-mind-map-${mindMap.id}`}
                >
                  <i className="fas fa-eye mr-2"></i>
                  View Mind Map
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
