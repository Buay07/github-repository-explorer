export type AppError =
  | { kind: "rate-limit"; resetSeconds: number; resource?: string }
  | { kind: "invalid-query"; message: string }
  | { kind: "not-found" }
  | { kind: "server" }
  | { kind: "network" };

export const isAppError = (value: unknown): value is AppError => {
  if (typeof value !== "object" || value === null) return false;
  const kind = (value as { kind?: unknown }).kind;
  return (
    kind === "rate-limit" ||
    kind === "invalid-query" ||
    kind === "not-found" ||
    kind === "server" ||
    kind === "network"
  );
};
