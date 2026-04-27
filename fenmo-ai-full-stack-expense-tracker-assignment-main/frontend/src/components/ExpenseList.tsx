import { motion, AnimatePresence } from "framer-motion";
import { Inbox, AlertTriangle, RefreshCw, Loader2 } from "lucide-react";
import type { Expense } from "../api";
import { formatRupees } from "../money";
import { CategoryPill } from "./CategoryPill";

const row = {
  hidden: { opacity: 0, x: -10 },
  visible: (i: number) => ({
    opacity: 1,
    x: 0,
    transition: { delay: i * 0.04, duration: 0.35, ease: [0.16, 1, 0.3, 1] },
  }),
  exit: { opacity: 0, x: 10, transition: { duration: 0.2 } },
};

function formatDate(iso: string): string {
  const d = new Date(iso + "T00:00:00Z");
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function ExpenseList({
  items,
  isLoading,
  error,
  onRetry,
}: {
  items: Expense[];
  isLoading: boolean;
  error: Error | null;
  onRetry: () => void;
}) {
  if (isLoading && items.length === 0) {
    return (
      <div className="state-card">
        <div className="state-card__icon state-card__icon--loading">
          <Loader2 size={24} className="btn__spinner" style={{ border: 'none', width: 24, height: 24 }} />
        </div>
        <div className="state-card__title">Loading expenses…</div>
        <div className="state-card__subtitle">Fetching your latest transactions</div>
        {/* Skeleton rows */}
        <div style={{ marginTop: 16 }}>
          {[...Array(3)].map((_, i) => (
            <div key={i} className="skeleton skeleton--row" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <motion.div
        className="state-card"
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
      >
        <div className="state-card__icon state-card__icon--error">
          <AlertTriangle size={24} />
        </div>
        <div className="state-card__title">Couldn't load expenses</div>
        <div className="state-card__subtitle">
          Something went wrong. Please try again.
        </div>
        <button className="btn btn--ghost" onClick={onRetry}>
          <RefreshCw size={14} />
          Retry
        </button>
      </motion.div>
    );
  }

  if (items.length === 0) {
    return (
      <motion.div
        className="state-card"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="state-card__icon state-card__icon--empty">
          <Inbox size={24} />
        </div>
        <div className="state-card__title">No expenses yet</div>
        <div className="state-card__subtitle">
          Add your first expense above to get started
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      className="expense-table-wrap"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
    >
      <table className="expense-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Category</th>
            <th>Description</th>
            <th>Amount</th>
          </tr>
        </thead>
        <tbody>
          <AnimatePresence mode="popLayout">
            {items.map((e, i) => (
              <motion.tr
                key={e.id}
                custom={i}
                variants={row}
                initial="hidden"
                animate="visible"
                exit="exit"
                layout
              >
                <td>
                  <span className="expense-table__date">{formatDate(e.date)}</span>
                </td>
                <td>
                  <CategoryPill category={e.category} />
                </td>
                <td className="expense-table__desc">{e.description || "—"}</td>
                <td>
                  <span className="expense-table__amount">
                    {formatRupees(e.amount_paise)}
                  </span>
                </td>
              </motion.tr>
            ))}
          </AnimatePresence>
        </tbody>
      </table>
    </motion.div>
  );
}
