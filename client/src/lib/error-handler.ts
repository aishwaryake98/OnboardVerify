import { QueryClient } from "@tanstack/react-query";

export interface ApiError extends Error {
  status?: number;
  statusText?: string;
  response?: Response;
}

export class NetworkError extends Error {
  constructor(message = "Network connection failed") {
    super(message);
    this.name = "NetworkError";
  }
}

export class ValidationError extends Error {
  constructor(message: string, public field?: string) {
    super(message);
    this.name = "ValidationError";
  }
}

export class TimeoutError extends Error {
  constructor(message = "Request timed out") {
    super(message);
    this.name = "TimeoutError";
  }
}

export class PermissionError extends Error {
  constructor(message = "Permission denied") {
    super(message);
    this.name = "PermissionError";
  }
}

export function createApiError(response: Response, message?: string): ApiError {
  const error = new Error(message || `${response.status}: ${response.statusText}`) as ApiError;
  error.status = response.status;
  error.statusText = response.statusText;
  error.response = response;
  error.name = "ApiError";
  return error;
}

export function isNetworkError(error: unknown): boolean {
  return error instanceof NetworkError || 
         (error instanceof Error && error.message.includes("fetch"));
}

export function isValidationError(error: unknown): boolean {
  return error instanceof ValidationError ||
         (error instanceof Error && error.message.includes("validation"));
}

export function isPermissionError(error: unknown): boolean {
  return error instanceof PermissionError ||
         (error instanceof Error && (error as ApiError).status === 403);
}

export function isTimeoutError(error: unknown): boolean {
  return error instanceof TimeoutError ||
         (error instanceof Error && (error as ApiError).status === 408);
}

// Global error handler for React Query
export function setupGlobalErrorHandler(queryClient: QueryClient) {
  queryClient.setDefaultOptions({
    queries: {
      retry: (failureCount, error) => {
        // Don't retry on certain error types
        if (isPermissionError(error) || isValidationError(error)) {
          return false;
        }
        // Retry network errors and timeouts up to 2 times
        if (isNetworkError(error) || isTimeoutError(error)) {
          return failureCount < 2;
        }
        // Default retry behavior for other errors
        return failureCount < 1;
      },
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    },
    mutations: {
      retry: (failureCount, error) => {
        // Don't retry mutations on validation or permission errors
        if (isPermissionError(error) || isValidationError(error)) {
          return false;
        }
        // Only retry on network errors once
        if (isNetworkError(error)) {
          return failureCount < 1;
        }
        return false;
      },
    },
  });
}