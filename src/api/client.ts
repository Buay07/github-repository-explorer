import axios, { AxiosError, AxiosHeaders } from "axios";
import type { AppError } from "../types/errors";

const token = import.meta.env.VITE_GITHUB_TOKEN;

export const client = axios.create({
  baseURL: "https://api.github.com",
  headers: {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2026-03-10",
  },
});

if (token) {
  client.interceptors.request.use((config) => {
    config.headers = AxiosHeaders.from(config.headers);
    config.headers.set("Authorization", `Bearer ${token}`);
    return config;
  });
}

const readHeader = (headers: unknown, key: string): string | undefined => {
  if (!headers || typeof headers !== "object") return undefined;
  const raw = (headers as Record<string, unknown>)[key];
  return typeof raw === "string" ? raw : undefined;
};

const computeResetSeconds = (headers: unknown): number => {
  const retryAfterRaw = readHeader(headers, "retry-after");
  if (retryAfterRaw) {
    const seconds = Number(retryAfterRaw);
    if (Number.isFinite(seconds) && seconds > 0) {
      return Math.ceil(seconds);
    }
    // retry-after may also be an HTTP-date per RFC 7231.
    const dateMs = Date.parse(retryAfterRaw);
    if (Number.isFinite(dateMs)) {
      return Math.max(1, Math.ceil((dateMs - Date.now()) / 1000));
    }
  }

  const resetEpoch = Number(readHeader(headers, "x-ratelimit-reset"));
  if (Number.isFinite(resetEpoch) && resetEpoch > 0) {
    const seconds = resetEpoch - Math.floor(Date.now() / 1000);
    return Math.max(1, Math.ceil(seconds));
  }

  // Secondary rate-limit fallback: GitHub recommends waiting at least 1 minute.
  return 60;
};

const mapAxiosError = (error: AxiosError): AppError => {
  if (error.code === "ERR_CANCELED") {
    throw error;
  }

  if (!error.response) {
    return { kind: "network" };
  }

  const { status, headers, data } = error.response;

  const remaining = readHeader(headers, "x-ratelimit-remaining");
  const resource = readHeader(headers, "x-ratelimit-resource");

  const messageText =
    data && typeof data === "object" && "message" in data
      ? String((data as { message: unknown }).message)
      : "";

  // GitHub surfaces rate limits as 403 (primary or secondary) or 429
  // (secondary). The header x-ratelimit-remaining: 0 is the reliable signal
  // for primary limits; the message regex catches secondary limits where the
  // remaining header may not be exhausted.
  const isRateLimited =
    remaining === "0" ||
    status === 429 ||
    (status === 403 && /\b(rate limit|abuse|secondary)\b/i.test(messageText));

  if (isRateLimited) {
    return {
      kind: "rate-limit",
      resetSeconds: computeResetSeconds(headers),
      ...(resource ? { resource } : {}),
    };
  }

  if (status === 422) {
    return {
      kind: "invalid-query",
      message: messageText || "Invalid search query.",
    };
  }

  if (status === 404) {
    return { kind: "not-found" };
  }

  return { kind: "server" };
};

client.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error)) {
      const mapped = mapAxiosError(error);
      return Promise.reject(mapped);
    }
    return Promise.reject({ kind: "network" } satisfies AppError);
  },
);
