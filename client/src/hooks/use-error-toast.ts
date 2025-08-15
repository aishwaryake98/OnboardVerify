import { useToast } from "@/hooks/use-toast";
import React from "react";

interface ErrorToastOptions {
  title?: string;
  description?: string;
  duration?: number;
}

export function useErrorToast() {
  const { toast } = useToast();

  const showError = (error: unknown, options: ErrorToastOptions = {}) => {
    let errorMessage = "An unexpected error occurred";
    let errorTitle = options.title || "Error";

    // Parse different error types
    if (error instanceof Error) {
      errorMessage = error.message;
    } else if (typeof error === "string") {
      errorMessage = error;
    } else if (error && typeof error === "object" && "message" in error) {
      errorMessage = String(error.message);
    }

    // Handle specific API error formats
    if (errorMessage.includes(":")) {
      const [status, message] = errorMessage.split(":", 2);
      const statusCode = parseInt(status.trim());
      
      if (!isNaN(statusCode)) {
        errorTitle = getErrorTitleByStatus(statusCode);
        errorMessage = message.trim();
      }
    }

    toast({
      variant: "destructive",
      title: errorTitle,
      description: options.description || errorMessage,
      duration: options.duration || 5000,
    });
  };

  const showNetworkError = () => {
    toast({
      variant: "destructive",
      title: "Connection Problem",
      description: "Unable to connect to the server. Please check your internet connection and try again.",
      duration: 6000,
    });
  };

  const showValidationError = (field: string, message: string) => {
    toast({
      variant: "destructive",
      title: "Validation Error",
      description: `${field}: ${message}`,
      duration: 4000,
    });
  };

  const showFileUploadError = (fileName: string, reason: string) => {
    toast({
      variant: "destructive",
      title: "Upload Failed",
      description: `Failed to upload "${fileName}": ${reason}`,
      duration: 5000,
    });
  };

  const showPermissionError = (action: string) => {
    toast({
      variant: "destructive",
      title: "Permission Denied",
      description: `You don't have permission to ${action}. Please contact support if this is unexpected.`,
      duration: 6000,
    });
  };

  const showTimeoutError = () => {
    toast({
      variant: "destructive",
      title: "Request Timeout",
      description: "The request is taking longer than expected. Please try again.",
      duration: 5000,
    });
  };

  return {
    showError,
    showNetworkError,
    showValidationError,
    showFileUploadError,
    showPermissionError,
    showTimeoutError,
  };
}

function getErrorTitleByStatus(statusCode: number): string {
  switch (statusCode) {
    case 400:
      return "Invalid Request";
    case 401:
      return "Authentication Required";
    case 403:
      return "Access Forbidden";
    case 404:
      return "Not Found";
    case 408:
      return "Request Timeout";
    case 409:
      return "Conflict";
    case 422:
      return "Validation Error";
    case 429:
      return "Too Many Requests";
    case 500:
      return "Server Error";
    case 502:
      return "Service Unavailable";
    case 503:
      return "Service Temporarily Unavailable";
    case 504:
      return "Gateway Timeout";
    default:
      return "Error";
  }
}