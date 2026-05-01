import { Link } from "react-router-dom";
import type { Repository } from "../types/github";
import { formatRelative } from "../lib/formatRelative";

interface RepoCardProps {
  repo: Repository;
}

export function RepoCard({ repo }: RepoCardProps) {
  const meta = (
    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
      <span aria-label={`${repo.stargazers_count} stars`}>
        ★ {repo.stargazers_count.toLocaleString()}
      </span>
      {repo.language && (
        <span className="rounded-full bg-slate-100 px-2 py-0.5">
          {repo.language}
        </span>
      )}
      <span>updated {formatRelative(repo.updated_at)}</span>
    </div>
  );

  const body = (
    <>
      <div className="flex items-center gap-2">
        {repo.owner ? (
          <img
            src={repo.owner.avatar_url}
            alt=""
            className="h-6 w-6 rounded-full"
            loading="lazy"
          />
        ) : (
          <div className="h-6 w-6 rounded-full bg-slate-200" aria-hidden />
        )}
        <span className="text-sm text-slate-600">
          {repo.owner ? repo.owner.login : "(unknown owner)"}
        </span>
      </div>
      <h3 className="mt-1 text-base font-semibold text-slate-900">
        {repo.full_name}
      </h3>
      {repo.description && (
        <p className="mt-1 line-clamp-2 text-sm text-slate-700">
          {repo.description}
        </p>
      )}
      <div className="mt-2">{meta}</div>
    </>
  );

  if (!repo.owner) {
    return (
      <li
        className="block rounded-lg border border-slate-200 bg-white p-4 opacity-75"
        title="Owner unavailable — detail page cannot be opened"
      >
        {body}
        <p className="mt-2 text-xs italic text-slate-500">
          Detail unavailable
        </p>
      </li>
    );
  }

  return (
    <li>
      <Link
        to={`/repo/${repo.owner.login}/${repo.name}`}
        className="block rounded-lg border border-slate-200 bg-white p-4 transition hover:border-slate-400 hover:shadow-sm focus:outline-none focus:ring-2 focus:ring-slate-500"
      >
        {body}
      </Link>
    </li>
  );
}
