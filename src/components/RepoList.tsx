import type { Repository } from "../types/github";
import { RepoCard } from "./RepoCard";

interface RepoListProps {
  repos: Repository[];
  total: number;
}

export function RepoList({ repos, total }: RepoListProps) {
  return (
    <div>
      <p className="mb-3 text-xs text-slate-500">
        Showing {repos.length.toLocaleString()} of{" "}
        {total.toLocaleString()} results
      </p>
      <ul className="grid gap-3">
        {repos.map((repo) => (
          <RepoCard key={repo.id} repo={repo} />
        ))}
      </ul>
    </div>
  );
}
