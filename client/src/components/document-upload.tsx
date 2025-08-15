import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

interface DocumentUploadProps {
  customerId: string;
  onDocumentsUploaded: (documents: any[]) => void;
  onStartVerification: () => void;
  onBackToForm: () => void;
  uploadedDocuments: any[];
}

export function DocumentUpload({
  customerId,
  onDocumentsUploaded,
  onStartVerification,
  onBackToForm,
  uploadedDocuments,
}: DocumentUploadProps) {
  const { toast } = useToast();
  const [files, setFiles] = useState<File[]>([]);

  const uploadMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const response = await fetch(`/api/customers/${customerId}/documents`, {
        method: 'POST',
        body: formData,
      });
      
      if (!response.ok) {
        throw new Error('Upload failed');
      }
      
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Documents uploaded successfully",
        description: `${data.documents.length} document(s) uploaded`,
      });
      onDocumentsUploaded(data.documents);
      setFiles([]);
    },
    onError: (error: any) => {
      toast({
        title: "Upload failed",
        description: error.message || "Failed to upload documents",
        variant: "destructive",
      });
    },
  });

  const onDrop = useCallback((acceptedFiles: File[]) => {
    // Validate file size and type
    const validFiles = acceptedFiles.filter((file) => {
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "File too large",
          description: `${file.name} exceeds 5MB limit`,
          variant: "destructive",
        });
        return false;
      }
      
      const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
      if (!allowedTypes.includes(file.type)) {
        toast({
          title: "Invalid file type",
          description: `${file.name} is not a supported format`,
          variant: "destructive",
        });
        return false;
      }
      
      return true;
    });

    setFiles(prev => [...prev, ...validFiles]);

    // Auto-upload when files are dropped
    if (validFiles.length > 0) {
      const formData = new FormData();
      validFiles.forEach((file) => {
        formData.append('documents', file);
      });
      uploadMutation.mutate(formData);
    }
  }, [toast, uploadMutation]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png'],
    },
    multiple: true,
  });

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const removeUploadedDocument = (documentId: string) => {
    // In a real app, you'd call an API to delete the document
    // For now, just filter it out from the UI
    const updatedDocs = uploadedDocuments.filter(doc => doc.id !== documentId);
    onDocumentsUploaded(updatedDocs);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <Card className="bg-white rounded-xl shadow-sm border border-slate-200">
      <CardHeader className="p-6 border-b border-slate-200">
        <CardTitle className="text-lg font-semibold text-slate-900 flex items-center">
          <i className="fas fa-cloud-upload-alt text-primary-600 mr-3"></i>
          Document Upload
        </CardTitle>
        <CardDescription className="text-sm text-slate-600">
          Upload identification documents for verification (PDF, JPG, PNG only, max 5MB)
        </CardDescription>
      </CardHeader>

      <CardContent className="p-6">
        {/* File Upload Area */}
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
            isDragActive
              ? "border-primary-400 bg-primary-50"
              : "border-slate-300 hover:border-primary-400"
          }`}
          data-testid="file-upload-area"
        >
          <input {...getInputProps()} />
          <div className="max-w-sm mx-auto">
            <i className="fas fa-cloud-upload-alt text-4xl text-slate-400 mb-4"></i>
            <h3 className="text-lg font-medium text-slate-900 mb-2">
              {isDragActive ? "Drop files here..." : "Drop files here or click to upload"}
            </h3>
            <p className="text-sm text-slate-600 mb-4">
              Supports PDF, JPG, PNG up to 5MB each
            </p>
            <Button
              type="button"
              className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors"
              data-testid="button-select-files"
            >
              Select Files
            </Button>
          </div>
        </div>

        {/* Pending Files */}
        {files.length > 0 && (
          <div className="mt-6">
            <h4 className="font-medium text-slate-900 mb-3">Pending Upload</h4>
            <div className="space-y-3">
              {files.map((file, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-4 bg-yellow-50 rounded-lg border border-yellow-200"
                  data-testid={`pending-file-${index}`}
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
                      <i className="fas fa-file text-yellow-600"></i>
                    </div>
                    <div>
                      <p className="font-medium text-slate-900">{file.name}</p>
                      <p className="text-sm text-slate-500">{formatFileSize(file.size)}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full">
                      Pending
                    </span>
                    <button
                      onClick={() => removeFile(index)}
                      className="text-slate-400 hover:text-red-600 transition-colors"
                      data-testid={`button-remove-pending-${index}`}
                    >
                      <i className="fas fa-times"></i>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Uploaded Documents */}
        {uploadedDocuments.length > 0 && (
          <div className="mt-6">
            <h4 className="font-medium text-slate-900 mb-3">Uploaded Documents</h4>
            <div className="space-y-3">
              {uploadedDocuments.map((document, index) => (
                <div
                  key={document.id}
                  className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-200"
                  data-testid={`uploaded-document-${index}`}
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                      <i className={`fas ${
                        document.fileType === 'application/pdf' ? 'fa-file-pdf' : 'fa-file-image'
                      } text-primary-600`}></i>
                    </div>
                    <div>
                      <p className="font-medium text-slate-900">{document.fileName}</p>
                      <p className="text-sm text-slate-500">{formatFileSize(document.fileSize)}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="px-2 py-1 bg-success-100 text-success-800 text-xs rounded-full">
                      Uploaded
                    </span>
                    <button
                      onClick={() => removeUploadedDocument(document.id)}
                      className="text-slate-400 hover:text-red-600 transition-colors"
                      data-testid={`button-remove-uploaded-${index}`}
                    >
                      <i className="fas fa-times"></i>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Upload Status */}
        {uploadMutation.isPending && (
          <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <div className="flex items-center space-x-3">
              <div className="w-6 h-6 border-2 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
              <span className="text-blue-800 font-medium">Uploading documents...</span>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-between mt-6 pt-4 border-t border-slate-200">
          <Button
            type="button"
            variant="ghost"
            onClick={onBackToForm}
            className="px-4 py-2 text-slate-600 hover:text-slate-800 transition-colors"
            data-testid="button-back-to-form"
          >
            <i className="fas fa-arrow-left mr-2"></i>
            Back to Form
          </Button>
          <Button
            type="button"
            onClick={onStartVerification}
            disabled={uploadedDocuments.length === 0 || uploadMutation.isPending}
            className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 transition-colors flex items-center disabled:opacity-50"
            data-testid="button-start-verification"
          >
            Start Verification
            <i className="fas fa-cogs ml-2"></i>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
