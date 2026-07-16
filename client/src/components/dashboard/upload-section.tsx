import { useState, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { Loader2, Trash2 } from "lucide-react";

export function UploadSection() {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: documents, isLoading } = useQuery<any[]>({
    queryKey: ["/api/documents"],
  });

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await fetch('/api/documents/upload', {
        method: 'POST',
        body: formData,
      });
      
      if (!response.ok) {
        throw new Error('Upload failed');
      }
      
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Upload successful",
        description: "Your document has been uploaded and processed.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/documents"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
    },
    onError: (error) => {
      toast({
        title: "Upload failed", 
        description: (error as Error).message,
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/documents/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Delete failed');
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Document deleted",
        description: "Your document has been successfully removed.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/documents"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
    },
    onError: (error) => {
      toast({
        title: "Delete failed",
        description: (error as Error).message,
        variant: "destructive",
      });
    },
  });

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      uploadMutation.mutate(files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      uploadMutation.mutate(files[0]);
    }
  };

  const triggerFileSelect = (e: React.MouseEvent) => {
    e.stopPropagation();
    fileInputRef.current?.click();
  };

  const getFileIcon = (filename: string, fileType: string) => {
    const ext = filename.split('.').pop()?.toLowerCase();
    if (ext === 'pdf') return <i className="fas fa-file-pdf text-red-500 text-lg"></i>;
    if (ext === 'docx' || ext === 'doc') return <i className="fas fa-file-word text-blue-500 text-lg"></i>;
    if (['png', 'jpg', 'jpeg', 'webp', 'bmp'].includes(ext || '')) {
      return <i className="fas fa-file-image text-emerald-500 text-lg"></i>;
    }
    return <i className="fas fa-file-alt text-gray-500 text-lg"></i>;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const recentDocs = documents?.slice(0, 3) || [];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Quick Upload</CardTitle>
      </CardHeader>
      <CardContent>
        {/* Drag and Drop Area */}
        <div
          className={cn(
            "border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer relative",
            isDragging 
              ? "border-primary-400 bg-primary-50 dark:bg-primary-900/20" 
              : "border-gray-300 dark:border-gray-600 hover:border-primary-400 dark:hover:border-primary-400"
          )}
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          onDragEnter={() => setIsDragging(true)}
          onDragLeave={() => setIsDragging(false)}
          onClick={triggerFileSelect}
          data-testid="upload-dropzone"
        >
          {uploadMutation.isPending && (
            <div className="absolute inset-0 bg-white/60 dark:bg-gray-900/60 backdrop-blur-sm rounded-lg flex flex-col items-center justify-center z-10">
              <Loader2 className="w-8 h-8 animate-spin text-primary-500 mb-2" />
              <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">Uploading and analyzing document...</p>
            </div>
          )}

          <div className="mb-4">
            <i className="fas fa-cloud-upload-alt text-4xl text-gray-400"></i>
          </div>
          <h3 className="text-lg font-medium text-gray-700 dark:text-gray-300 mb-2">
            Drop files here or click to upload
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
            Support PDF, DOCX, PPT, Images (JPG, PNG)
          </p>
          
          <div className="flex justify-center space-x-4">
            <Button 
              className="bg-primary-500 hover:bg-primary-600"
              disabled={uploadMutation.isPending}
              data-testid="button-upload-pdf"
              onClick={triggerFileSelect}
            >
              <i className="fas fa-file-pdf mr-2"></i>
              Upload Document
            </Button>
            <Button 
              variant="secondary"
              className="bg-secondary-500 hover:bg-secondary-600 text-white"
              onClick={triggerFileSelect}
              data-testid="button-upload-ocr"
            >
              <i className="fas fa-camera mr-2"></i>
              OCR Scan
            </Button>
          </div>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept=".pdf,.docx,.pptx,.txt,.jpg,.jpeg,.png,.bmp,.tiff,.webp"
          onChange={handleFileSelect}
        />

        {/* Recent Uploads */}
        <div className="mt-6">
          <h3 className="font-medium text-gray-700 dark:text-gray-300 mb-3">Recent Uploads</h3>
          <div className="space-y-2">
            {isLoading ? (
              Array.from({ length: 2 }).map((_, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div className="flex items-center space-x-3 w-full">
                    <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
                    <div className="w-1/2">
                      <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-full mb-1"></div>
                      <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded w-1/3"></div>
                    </div>
                  </div>
                </div>
              ))
            ) : recentDocs.length === 0 ? (
              <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <div className="flex items-center space-x-3">
                  <i className="fas fa-file-alt text-gray-400"></i>
                  <div>
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      No recent uploads
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Upload your first document to get started
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              recentDocs.map((doc: any) => (
                <div key={doc.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg hover:shadow-sm transition-shadow">
                  <div className="flex items-center space-x-3 overflow-hidden">
                    {getFileIcon(doc.originalName, doc.fileType)}
                    <div className="overflow-hidden">
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300 truncate" title={doc.originalName}>
                        {doc.originalName}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {formatFileSize(doc.fileSize)} &bull; {new Date(doc.uploadedAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    className="text-gray-400 hover:text-red-500 transition-colors"
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteMutation.mutate(doc.id);
                    }}
                    disabled={deleteMutation.isPending}
                  >
                    {deleteMutation.isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Trash2 className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              ))
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
