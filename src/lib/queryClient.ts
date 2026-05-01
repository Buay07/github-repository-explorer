import { QueryClient } from "@tanstack/react-query";
import { isAppError } from "../types/errors";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => {
        if (failureCount >= 1) return false;
        if (isAppError(error) && error.kind === "rate-limit") return false;
        return true;
      },
      staleTime: 60_000,
      refetchOnWindowFocus: false,
    },
  },
});
