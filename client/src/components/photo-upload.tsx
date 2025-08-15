import React, { useState } from "react";
import { useDropzone } from "react-dropzone";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useErrorToast } from "@/hooks/use-error-toast";
import { Upload, Camera, CheckCircle } from "lucide-react";

interface PhotoUploadProps {
  customerId: string;
  onPhotoUploaded: () => void;
}

export function PhotoUpload({ customerId, onPhotoUploaded }: PhotoUploadProps) {
  const { toast } = useToast();
  const { showError, showFileUploadError } = useErrorToast();
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);

  const uploadPhotoMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("documents", file);
      formData.append("documentType", "PHOTO");

      const response = await apiRequest("POST", `/api/customers/${customerId}/documents`, formData);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Photo uploaded successfully",
        description: "Your photo has been uploaded for verification.",
      });
      onPhotoUploaded();
    },
    onError: (error: any) => {
      if (uploadedFile) {
        showFileUploadError(uploadedFile.name, error.message || "Unknown error");
      } else {
        showError(error, {
          title: "Upload Failed",
          description: "Failed to upload photo. Please try again."
        });
      }
    },
  });

  const verifyPhotoMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", `/api/customers/${customerId}/verify-photo`);
      return response.json();
    },
    onSuccess: (data) => {
      const result = data.photoVerification;
      toast({
        title: `Photo verification: ${result.decision}`,
        description: result.analysis,
        variant: result.decision === "PASS" ? "default" : "destructive",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Verification failed",
        description: error.message || "Failed to verify photo",
        variant: "destructive",
      });
    },
  });

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png']
    },
    maxFiles: 1,
    onDrop: (acceptedFiles) => {
      if (acceptedFiles.length > 0) {
        const file = acceptedFiles[0];
        setUploadedFile(file);
        uploadPhotoMutation.mutate(file);
      }
    },
  });

  const handleVerifyPhoto = () => {
    verifyPhotoMutation.mutate();
  };

  return (
    <Card className="bg-white rounded-xl shadow-sm border border-slate-200">
      <CardHeader className="p-6 border-b border-slate-200">
        <CardTitle className="text-lg font-semibold text-slate-900 flex items-center">
          <Camera className="text-primary-600 mr-3" size={24} />
          Upload Your Photo
        </CardTitle>
        <CardDescription className="text-sm text-slate-600">
          Take a clear photo of yourself for identity verification
        </CardDescription>
      </CardHeader>
      
      <CardContent className="p-6">
        <div className="space-y-4">
          {!uploadedFile ? (
            <div
              {...getRootProps()}
              className={`
                border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors
                ${isDragActive ? 'border-primary-400 bg-primary-50' : 'border-slate-300 hover:border-primary-400'}
              `}
              data-testid="photo-dropzone"
            >
              <input {...getInputProps()} />
              <Upload className="mx-auto h-12 w-12 text-slate-400 mb-4" />
              <p className="text-sm text-slate-600 mb-2">
                {isDragActive
                  ? "Drop your photo here..."
                  : "Drag and drop your photo here, or click to select"}
              </p>
              <p className="text-xs text-slate-500">
                Supports: JPG, JPEG, PNG (max 10MB)
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-center p-4 bg-green-50 border border-green-200 rounded-lg">
                <CheckCircle className="text-green-600 mr-2" size={20} />
                <span className="text-sm text-green-700" data-testid="uploaded-file-name">
                  {uploadedFile.name}
                </span>
              </div>
              
              <Button
                onClick={handleVerifyPhoto}
                disabled={verifyPhotoMutation.isPending}
                className="w-full"
                data-testid="button-verify-photo"
              >
                {verifyPhotoMutation.isPending ? "Verifying..." : "Verify Photo Against Documents"}
              </Button>

              <Button
                variant="outline"
                onClick={() => setUploadedFile(null)}
                className="w-full"
                data-testid="button-upload-different"
              >
                Upload Different Photo
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}