import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getRepository } from "../api/github";
import { StateMessage } from "../components/StateMessage";
import { isAppError } from "../types/errors";
import { formatRelative } from "../lib/formatRelative";

interface DetailParams extends Record<string, string | undefined> {
  owner?: string;
  name?: string;
}

export function RepoDetailPage() {
  const { owner, name } = useParams<DetailParams>();
  const navigate = useNavigate();

  const query = useQuery({
    queryKey: ["repo", owner, name],
    queryFn: ({ signal }) => getRepository(owner!, name!, signal),
    enabled: Boolean(owner) && Boolean(name),
  });

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate("/");
    }
  };

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-4 px-4 py-8">
      <button
        type="button"
        onClick={handleBack}
        className="self-start text-sm text-slate-700 hover:underline"
      >
        ← Back to search
      </button>

      {query.isLoading && <StateMessage kind="loading" />}

      {query.isError &&
        (() => {
          const err = query.error;
          if (isAppError(err)) {
            return <StateMessage kind={err.kind} error={err} />;
          }
          return <StateMessage kind="network" />;
        })()}

      {query.data && (
        <article className="rounded-lg border border-slate-200 bg-white p-6">
          <header className="flex flex-col gap-2">
            <div className="flex items-center gap-3">
              {query.data.owner ? (
                <img
                  src={query.data.owner.avatar_url}
                  alt=""
                  className="h-10 w-10 rounded-full"
                />
              ) : (
                <div
                  className="h-10 w-10 rounded-full bg-slate-200"
                  aria-hidden
                />
              )}
              <div>
                <p className="text-sm text-slate-600">
                  {query.data.owner
                    ? query.data.owner.login
                    : "(unknown owner)"}
                </p>
                <h1 className="text-xl font-bold text-slate-900">
                  {query.data.full_name}
                </h1>
              </div>
            </div>
          </header>

          <p className="mt-4 text-sm text-slate-700">
            {query.data.description ?? (
              <span className="italic text-slate-500">No description</span>
            )}
          </p>

          {query.data.topics && query.data.topics.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-2">
              {query.data.topics.map((topic) => (
                <li
                  key={topic}
                  className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs text-slate-700"
                >
                  {topic}
                </li>
              ))}
            </ul>
          )}

          <dl className="mt-6 grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
            <div>
              <dt className="text-xs text-slate-500">Stars</dt>
              <dd className="font-semibold text-slate-900">
                {query.data.stargazers_count.toLocaleString()}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Forks</dt>
              <dd className="font-semibold text-slate-900">
                {query.data.forks_count.toLocaleString()}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Open issues</dt>
              <dd className="font-semibold text-slate-900">
                {query.data.open_issues_count.toLocaleString()}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Language</dt>
              <dd className="font-semibold text-slate-900">
                {query.data.language ?? "—"}
              </dd>
            </div>
          </dl>

          <p className="mt-6 text-xs text-slate-500">
            Updated {formatRelative(query.data.updated_at)}
          </p>

          <a
            href={query.data.html_url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-block rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
          >
            View on GitHub →
          </a>
        </article>
      )}
    </main>
  );
}

export function NotFoundPage() {
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-4 px-4 py-8 text-center">
      <h1 className="text-2xl font-bold text-slate-900">Page not found</h1>
      <p className="text-sm text-slate-600">That route doesn’t exist.</p>
      <Link to="/" className="text-sm text-slate-700 underline">
        Back to search
      </Link>
    </main>
  );
}
