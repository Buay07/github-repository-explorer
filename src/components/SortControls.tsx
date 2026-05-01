import type { SortField, SortOrder } from "../types/github";

interface SortControlsProps {
  sort: SortField;
  order: SortOrder;
  disabled: boolean;
  onChange: (next: { sort: SortField; order: SortOrder }) => void;
}

export function SortControls({
  sort,
  order,
  disabled,
  onChange,
}: SortControlsProps) {
  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="flex flex-col">
        <label
          htmlFor="sort-field"
          className="text-xs font-medium text-slate-600"
        >
          Sort by
        </label>
        <select
          id="sort-field"
          value={sort}
          disabled={disabled}
          onChange={(event) =>
            onChange({ sort: event.target.value as SortField, order })
          }
          className="rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm disabled:opacity-50"
        >
          <option value="stars">Stars</option>
          <option value="updated">Last updated</option>
        </select>
      </div>

      <div className="flex flex-col">
        <label
          htmlFor="sort-order"
          className="text-xs font-medium text-slate-600"
        >
          Order
        </label>
        <select
          id="sort-order"
          value={order}
          disabled={disabled}
          onChange={(event) =>
            onChange({ sort, order: event.target.value as SortOrder })
          }
          className="rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm disabled:opacity-50"
        >
          <option value="desc">Descending</option>
          <option value="asc">Ascending</option>
        </select>
      </div>
    </div>
  );
}
