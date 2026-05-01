import { useState, type FormEvent } from "react";

interface SearchBarProps {
  initialValue: string;
  disabled?: boolean;
  onSubmit: (query: string) => void;
}

export function SearchBar({ initialValue, disabled = false, onSubmit }: SearchBarProps) {
  const [value, setValue] = useState(initialValue);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (disabled) return;
    const trimmed = value.trim();
    if (!trimmed) return;
    onSubmit(trimmed);
  };

  return (
    <form
      onSubmit={handleSubmit}
      role="search"
      className="flex w-full gap-2"
    >
      <label htmlFor="repo-search" className="sr-only">
        Search GitHub repositories
      </label>
      <input
        id="repo-search"
        type="search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Search GitHub repositories (e.g. react, language:ts)"
        maxLength={256}
        autoComplete="off"
        disabled={disabled}
        className="flex-1 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-300 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:opacity-60"
      />
      <button
        type="submit"
        className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-500 disabled:cursor-not-allowed disabled:opacity-50"
        disabled={disabled || !value.trim()}
      >
        {disabled ? "Searching…" : "Search"}
      </button>
    </form>
  );
}
