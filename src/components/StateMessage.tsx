import type { AppError } from "../types/errors";

type Kind = "idle" | "loading" | "empty" | AppError["kind"];

interface StateMessageProps {
  kind: Kind;
  query?: string;
  error?: AppError;
}

const TITLES: Record<Kind, string> = {
  idle: "Search for a repository",
  loading: "Searching…",
  empty: "No repositories found",
  "rate-limit": "Rate limit reached",
  "invalid-query": "Invalid search query",
  "not-found": "Repository not found",
  server: "GitHub is temporarily unavailable",
  network: "Network error",
};

export function StateMessage({ kind, query, error }: StateMessageProps) {
  let body: string;
  switch (kind) {
    case "idle":
      body = "Type a keyword above and submit to see GitHub repositories.";
      break;
    case "loading":
      body = "Fetching results from GitHub…";
      break;
    case "empty":
      body = query
        ? `No repositories match "${query}". Try a different keyword.`
        : "No repositories match.";
      break;
    case "rate-limit": {
      const rl = error && error.kind === "rate-limit" ? error : null;
      const seconds = rl ? rl.resetSeconds : 60;
      const scope = rl?.resource === "search" ? "search " : "";
      body = `GitHub's ${scope}rate limit was hit. Try again in ${seconds} second${
        seconds === 1 ? "" : "s"
      }. Tip: set VITE_GITHUB_TOKEN to raise the limit.`;
      break;
    }
    case "invalid-query":
      body =
        error && error.kind === "invalid-query"
          ? error.message
          : "GitHub rejected the search query.";
      break;
    case "not-found":
      body = "That repository doesn't exist or has been moved.";
      break;
    case "server":
      body = "GitHub returned a 503. Please try again shortly.";
      break;
    case "network":
      body = "Could not reach GitHub. Check your connection and try again.";
      break;
  }

  const isLoading = kind === "loading";

  return (
    <div
      role={isLoading ? "status" : undefined}
      aria-live={isLoading ? "polite" : undefined}
      className="rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center"
    >
      <h2 className="text-base font-semibold text-slate-900">
        {TITLES[kind]}
      </h2>
      <p className="mt-1 text-sm text-slate-600">{body}</p>
    </div>
  );
}
