import { QueryClient, QueryFunction } from "@tanstack/react-query";
import { createApiError, NetworkError, TimeoutError } from "./error-handler";

async function throwIfResNotOk(res: Response) {
  if (!res.ok) {
    let errorMessage = res.statusText;
    try {
      const text = await res.text();
      if (text) {
        errorMessage = text;
      }
    } catch {
      // If response body can't be read, use statusText
    }
    throw createApiError(res, `${res.status}: ${errorMessage}`);
  }
}

export async function apiRequest(
  method: string,
  url: string,
  data?: unknown | FormData,
): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout

  try {
    const headers: Record<string, string> = {};
    let body: string | FormData | undefined;

    if (data instanceof FormData) {
      body = data;
      // Don't set Content-Type for FormData, let browser set it with boundary
    } else if (data) {
      headers["Content-Type"] = "application/json";
      body = JSON.stringify(data);
    }

    const res = await fetch(url, {
      method,
      headers,
      body,
      credentials: "include",
      signal: controller.signal,
    });

    clearTimeout(timeoutId);
    await throwIfResNotOk(res);
    return res;
  } catch (error) {
    clearTimeout(timeoutId);
    
    if (error instanceof Error) {
      if (error.name === "AbortError") {
        throw new TimeoutError();
      }
      if (error.message.includes("fetch")) {
        throw new NetworkError();
      }
    }
    throw error;
  }
}

type UnauthorizedBehavior = "returnNull" | "throw";
export const getQueryFn: <T>(options: {
  on401: UnauthorizedBehavior;
}) => QueryFunction<T> =
  ({ on401: unauthorizedBehavior }) =>
  async ({ queryKey }) => {
    const res = await fetch(queryKey.join("/") as string, {
      credentials: "include",
    });

    if (unauthorizedBehavior === "returnNull" && res.status === 401) {
      return null;
    }

    await throwIfResNotOk(res);
    return await res.json();
  };

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: getQueryFn({ on401: "throw" }),
      refetchInterval: false,
      refetchOnWindowFocus: false,
      staleTime: Infinity,
      retry: (failureCount, error) => {
        // Custom retry logic based on error type
        if (error instanceof Error) {
          const apiError = error as any;
          // Don't retry on client errors (4xx) except timeouts
          if (apiError.status >= 400 && apiError.status < 500 && apiError.status !== 408) {
            return false;
          }
        }
        return failureCount < 2;
      },
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 10000),
    },
    mutations: {
      retry: (failureCount, error) => {
        // Only retry mutations on network errors
        if (error instanceof NetworkError || error instanceof TimeoutError) {
          return failureCount < 1;
        }
        return false;
      },
    },
  },
});
