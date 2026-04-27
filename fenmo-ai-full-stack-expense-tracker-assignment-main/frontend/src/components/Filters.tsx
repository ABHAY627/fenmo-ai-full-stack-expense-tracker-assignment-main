import { Filter, ArrowDownUp } from "lucide-react";
import { CATEGORIES, type Category } from "../schemas";

export type FiltersState = {
  category?: Category;
  sort: "date_desc" | "date_asc";
};

export function Filters({
  value,
  onChange,
}: {
  value: FiltersState;
  onChange: (next: FiltersState) => void;
}) {
  return (
    <div className="controls-bar">
      <div className="controls-bar__left">
        <Filter size={14} style={{ color: "var(--text-tertiary)" }} />
        <select
          className="filter-select"
          value={value.category ?? ""}
          onChange={(e) =>
            onChange({
              ...value,
              category: (e.target.value || undefined) as Category | undefined,
            })
          }
        >
          <option value="">All Categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div className="controls-bar__left">
        <ArrowDownUp size={14} style={{ color: "var(--text-tertiary)" }} />
        <select
          className="filter-select"
          value={value.sort}
          onChange={(e) =>
            onChange({
              ...value,
              sort: e.target.value as FiltersState["sort"],
            })
          }
        >
          <option value="date_desc">Newest first</option>
          <option value="date_asc">Oldest first</option>
        </select>
      </div>
    </div>
  );
}
