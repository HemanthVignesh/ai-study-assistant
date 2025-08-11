import { useState, useRef } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

export function UploadSection() {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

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

  return (
    <Card>
      <CardHeader>
        <CardTitle>Quick Upload</CardTitle>
      </CardHeader>
      <CardContent>
        {/* Drag and Drop Area */}
        <div
          className={cn(
            "border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer",
            isDragging 
              ? "border-primary-400 bg-primary-50 dark:bg-primary-900/20" 
              : "border-gray-300 dark:border-gray-600 hover:border-primary-400 dark:hover:border-primary-400"
          )}
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          onDragEnter={() => setIsDragging(true)}
          onDragLeave={() => setIsDragging(false)}
          onClick={() => fileInputRef.current?.click()}
          data-testid="upload-dropzone"
        >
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
            >
              <i className="fas fa-file-pdf mr-2"></i>
              {uploadMutation.isPending ? "Uploading..." : "Upload PDF"}
            </Button>
            <Button 
              variant="secondary"
              className="bg-secondary-500 hover:bg-secondary-600 text-white"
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
            <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <div className="flex items-center space-x-3">
                <i className="fas fa-file-pdf text-red-500"></i>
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
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
