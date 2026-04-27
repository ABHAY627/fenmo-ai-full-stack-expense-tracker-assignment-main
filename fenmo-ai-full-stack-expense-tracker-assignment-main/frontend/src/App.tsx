import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, LayoutList } from "lucide-react";
import { ExpenseForm } from "./components/ExpenseForm";
import { Filters, type FiltersState } from "./components/Filters";
import { ExpenseList } from "./components/ExpenseList";
import { TotalBar } from "./components/TotalBar";
import { StatsDashboard } from "./components/StatsDashboard";
import { Background } from "./components/Background";
import { useExpenses } from "./hooks";
import { CATEGORIES, type Category } from "./schemas";

function readFiltersFromUrl(): FiltersState {
  const q = new URLSearchParams(window.location.search);
  const c = q.get("category") ?? "";
  const s = q.get("sort") ?? "date_desc";
  const category = (CATEGORIES as readonly string[]).includes(c)
    ? (c as Category)
    : undefined;
  const sort = s === "date_asc" ? "date_asc" : "date_desc";
  return { category, sort };
}

function writeFiltersToUrl(f: FiltersState) {
  const q = new URLSearchParams();
  if (f.category) q.set("category", f.category);
  if (f.sort !== "date_desc") q.set("sort", f.sort);
  const qs = q.toString();
  const url = window.location.pathname + (qs ? `?${qs}` : "");
  window.history.replaceState(null, "", url);
}

export default function App() {
  const [filters, setFilters] = useState<FiltersState>(() =>
    readFiltersFromUrl()
  );

  useEffect(() => {
    writeFiltersToUrl(filters);
  }, [filters]);

  const query = useExpenses({
    category: filters.category,
    sort: filters.sort,
  });

  const items = query.data?.items ?? [];
  const totalPaise = query.data?.total_paise ?? 0;
  const count = query.data?.count ?? items.length;

  return (
    <>
      <Background />

      <div className="app-container">
        {/* Header */}
        <motion.header
          className="header"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="header__badge">
            <Sparkles size={14} />
            Personal Finance
          </div>
          <h1 className="header__title">Expense Tracker</h1>
          <p className="header__subtitle">
            Track, categorize, and visualize your spending with a beautiful,
            intuitive interface. All amounts in INR.
          </p>
        </motion.header>

        {/* Stats Dashboard */}
        <StatsDashboard
          items={items}
          totalPaise={totalPaise}
          count={count}
        />

        {/* Add Expense Form */}
        <ExpenseForm />

        {/* Expense List Section */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          style={{ marginTop: 36 }}
        >
          <div className="section-label">
            <LayoutList size={20} />
            Transactions
          </div>

          <Filters value={filters} onChange={setFilters} />
          <TotalBar count={count} totalPaise={totalPaise} />
          <ExpenseList
            items={items}
            isLoading={query.isLoading || query.isFetching}
            error={query.error as Error | null}
            onRetry={() => query.refetch()}
          />
        </motion.div>
      </div>
    </>
  );
}
