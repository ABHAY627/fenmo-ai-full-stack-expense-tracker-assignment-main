import { motion } from "framer-motion";
import { Wallet, Hash, TrendingUp } from "lucide-react";
import type { Expense } from "../api";
import { formatRupees } from "../money";
import type { Category } from "../schemas";

type Props = {
  items: Expense[];
  totalPaise: number;
  count: number;
};

const CATEGORY_ORDER: Category[] = [
  "Food",
  "Transport",
  "Shopping",
  "Bills",
  "Health",
  "Entertainment",
  "Other",
];

const card = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.5, ease: [0.16, 1, 0.3, 1] },
  }),
};

export function StatsDashboard({ items, totalPaise, count }: Props) {
  const avgPaise = count > 0 ? Math.round(totalPaise / count) : 0;

  // category breakdown
  const catTotals = new Map<Category, number>();
  for (const item of items) {
    catTotals.set(item.category, (catTotals.get(item.category) ?? 0) + item.amount_paise);
  }

  const breakdown = CATEGORY_ORDER.filter((c) => catTotals.has(c)).map((c) => ({
    category: c,
    paise: catTotals.get(c)!,
    pct: totalPaise > 0 ? (catTotals.get(c)! / totalPaise) * 100 : 0,
  }));

  return (
    <>
      <div className="stats-grid">
        <motion.div
          className="stat-card"
          custom={0}
          initial="hidden"
          animate="visible"
          variants={card}
        >
          <div className="stat-card__icon stat-card__icon--total">
            <Wallet size={20} />
          </div>
          <div className="stat-card__label">Total Spent</div>
          <div className="stat-card__value">{formatRupees(totalPaise)}</div>
        </motion.div>

        <motion.div
          className="stat-card"
          custom={1}
          initial="hidden"
          animate="visible"
          variants={card}
        >
          <div className="stat-card__icon stat-card__icon--count">
            <Hash size={20} />
          </div>
          <div className="stat-card__label">Transactions</div>
          <div className="stat-card__value">{count}</div>
        </motion.div>

        <motion.div
          className="stat-card"
          custom={2}
          initial="hidden"
          animate="visible"
          variants={card}
        >
          <div className="stat-card__icon stat-card__icon--avg">
            <TrendingUp size={20} />
          </div>
          <div className="stat-card__label">Average</div>
          <div className="stat-card__value">{formatRupees(avgPaise)}</div>
        </motion.div>
      </div>

      {breakdown.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          style={{ marginBottom: 32 }}
        >
          <div className="cat-breakdown">
            {breakdown.map((b) => (
              <div
                key={b.category}
                className={`cat-breakdown__seg cat-breakdown__seg--${b.category.toLowerCase()}`}
                style={{ width: `${b.pct}%` }}
                title={`${b.category}: ${formatRupees(b.paise)} (${b.pct.toFixed(1)}%)`}
              />
            ))}
          </div>
          <div className="cat-legend">
            {breakdown.map((b) => (
              <span key={b.category} className="cat-legend__item">
                <span
                  className={`cat-legend__dot cat-legend__dot--${b.category.toLowerCase()}`}
                />
                {b.category}{" "}
                <span style={{ color: "var(--text-tertiary)" }}>
                  {b.pct.toFixed(0)}%
                </span>
              </span>
            ))}
          </div>
        </motion.div>
      )}
    </>
  );
}
