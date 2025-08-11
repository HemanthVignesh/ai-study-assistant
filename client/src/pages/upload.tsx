import { useState, useRef } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface Document {
  id: string;
  originalName: string;
  fileType: string;
  fileSize: number;
  summary?: string;
  uploadedAt: string;
}

export default function Upload() {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: documents, isLoading } = useQuery<Document[]>({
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
    },
    onError: (error) => {
      toast({
        title: "Upload failed",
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

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (fileType: string) => {
    if (fileType.includes('pdf')) return 'fas fa-file-pdf text-red-500';
    if (fileType.includes('image')) return 'fas fa-image text-blue-500';
    if (fileType.includes('word') || fileType.includes('document')) return 'fas fa-file-word text-blue-600';
    if (fileType.includes('presentation')) return 'fas fa-file-powerpoint text-orange-500';
    return 'fas fa-file text-gray-500';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Upload Documents</h1>
        <p className="text-gray-600 dark:text-gray-400">
          Upload your study materials and let AI extract key information and generate flashcards.
        </p>
      </div>

      {/* Upload Area */}
      <Card>
        <CardHeader>
          <CardTitle>Upload Files</CardTitle>
        </CardHeader>
        <CardContent>
          <div
            className={cn(
              "border-2 border-dashed rounded-lg p-12 text-center transition-all duration-300 cursor-pointer",
              isDragging 
                ? "border-primary-400 bg-primary-50 dark:bg-primary-900/20 scale-105" 
                : "border-gray-300 dark:border-gray-600 hover:border-primary-400 dark:hover:border-primary-400"
            )}
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
            onDragEnter={() => setIsDragging(true)}
            onDragLeave={() => setIsDragging(false)}
            onClick={() => fileInputRef.current?.click()}
            data-testid="upload-dropzone"
          >
            <div className="mb-6">
              <i className={cn(
                "text-6xl transition-all duration-300",
                isDragging ? "fas fa-cloud-download text-primary-500" : "fas fa-cloud-upload-alt text-gray-400"
              )}></i>
            </div>
            
            <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-3">
              {isDragging ? "Drop your files here" : "Drag and drop files here"}
            </h3>
            
            <p className="text-gray-500 dark:text-gray-400 mb-6">
              or click to browse your computer
            </p>
            
            <div className="flex justify-center space-x-4 mb-6">
              <Button 
                size="lg"
                className="bg-primary-500 hover:bg-primary-600"
                disabled={uploadMutation.isPending}
                data-testid="button-upload"
              >
                <i className="fas fa-upload mr-2"></i>
                {uploadMutation.isPending ? "Uploading..." : "Choose Files"}
              </Button>
            </div>
            
            <p className="text-sm text-gray-400">
              Supported formats: PDF, DOCX, PPTX, TXT, JPG, PNG (Max 10MB)
            </p>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            accept=".pdf,.docx,.pptx,.txt,.jpg,.jpeg,.png,.bmp,.tiff,.webp"
            onChange={handleFileSelect}
          />
        </CardContent>
      </Card>

      {/* Uploaded Documents */}
      <Card>
        <CardHeader>
          <CardTitle>Your Documents</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8">
              <i className="fas fa-spinner fa-spin text-2xl text-gray-400 mb-4"></i>
              <p className="text-gray-500 dark:text-gray-400">Loading documents...</p>
            </div>
          ) : !documents || documents.length === 0 ? (
            <div className="text-center py-8">
              <i className="fas fa-folder-open text-4xl text-gray-400 mb-4"></i>
              <h3 className="font-medium text-gray-700 dark:text-gray-300 mb-2">No documents uploaded yet</h3>
              <p className="text-gray-500 dark:text-gray-400">Upload your first document to get started with AI-powered studying.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {documents.map((doc) => (
                <div key={doc.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-start space-x-3">
                    <i className={getFileIcon(doc.fileType)}></i>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-gray-900 dark:text-white truncate">
                        {doc.originalName}
                      </h4>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {formatFileSize(doc.fileSize)}
                      </p>
                      <p className="text-xs text-gray-400 dark:text-gray-500">
                        {new Date(doc.uploadedAt).toLocaleDateString()}
                      </p>
                      {doc.summary && (
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-2 line-clamp-2">
                          {doc.summary}
                        </p>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex space-x-2 mt-3">
                    <Button size="sm" variant="outline" className="flex-1">
                      <i className="fas fa-eye mr-1"></i>
                      View
                    </Button>
                    <Button size="sm" variant="outline" className="flex-1">
                      <i className="fas fa-layer-group mr-1"></i>
                      Flashcards
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
