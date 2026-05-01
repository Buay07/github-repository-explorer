import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { SearchBar } from "../components/SearchBar";
import { SortControls } from "../components/SortControls";
import { RepoList } from "../components/RepoList";
import { StateMessage } from "../components/StateMessage";
import { searchRepositories } from "../api/github";
import { isAppError } from "../types/errors";
import type { SortField, SortOrder } from "../types/github";

const parseSort = (value: string | null): SortField =>
  value === "updated" ? "updated" : "stars";

const parseOrder = (value: string | null): SortOrder =>
  value === "asc" ? "asc" : "desc";

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const q = searchParams.get("q")?.trim() ?? "";
  const sort = parseSort(searchParams.get("sort"));
  const order = parseOrder(searchParams.get("order"));

  const query = useQuery({
    queryKey: ["repos", q, sort, order],
    queryFn: ({ signal }) =>
      searchRepositories({ q, sort, order }, signal),
    enabled: q.length > 0,
  });

  const isSearching = q.length > 0 && (query.isLoading || query.isFetching);

  const handleSearch = (next: string) => {
    setSearchParams({ q: next, sort, order });
  };

  const handleSortChange = (next: { sort: SortField; order: SortOrder }) => {
    if (!q) return;
    setSearchParams({ q, sort: next.sort, order: next.order });
  };

  const renderResults = () => {
    if (!q) {
      return <StateMessage kind="idle" />;
    }
    if (query.isLoading || query.isFetching) {
      return <StateMessage kind="loading" />;
    }
    if (query.isError) {
      const err = query.error;
      if (isAppError(err)) {
        return <StateMessage kind={err.kind} query={q} error={err} />;
      }
      return <StateMessage kind="network" query={q} />;
    }
    if (query.data) {
      if (query.data.items.length === 0) {
        return <StateMessage kind="empty" query={q} />;
      }
      return (
        <RepoList repos={query.data.items} total={query.data.total_count} />
      );
    }
    return null;
  };

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-8">
      <header>
        <h1 className="text-2xl font-bold text-slate-900">
          GitHub Repository Explorer
        </h1>
        <p className="text-sm text-slate-600">
          Search public repositories by keyword.
        </p>
      </header>

      <SearchBar
        initialValue={q}
        key={q}
        disabled={isSearching}
        onSubmit={handleSearch}
      />

      <SortControls
        sort={sort}
        order={order}
        disabled={!q || isSearching}
        onChange={handleSortChange}
      />

      <section aria-live="polite">{renderResults()}</section>

      <footer className="pt-4 text-center text-xs text-slate-500">
        Powered by the GitHub REST API
        {!import.meta.env.VITE_GITHUB_TOKEN && (
          <> · Unauthenticated (10 req/min limit)</>
        )}
      </footer>
    </main>
  );
}
