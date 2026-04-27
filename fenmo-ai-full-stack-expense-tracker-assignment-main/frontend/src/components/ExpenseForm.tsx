import { useRef, useState, type FormEvent } from "react";
import { v4 as uuid } from "uuid";
import { motion } from "framer-motion";
import { Plus, Sparkles, AlertCircle } from "lucide-react";
import {
  CATEGORIES,
  CreateExpenseFormSchema,
  type Category,
} from "../schemas";
import { useCreateExpense } from "../hooks";
import { ApiError } from "../api";
import { useToast } from "./Toast";

function todayIso(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function ExpenseForm() {
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<Category | "">("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState(todayIso());
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState<string | null>(null);

  // one key per submission attempt; retries reuse it, success rotates it.
  const keyRef = useRef<string>(uuid());

  const create = useCreateExpense();
  const { toast } = useToast();

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setApiError(null);

    const parsed = CreateExpenseFormSchema.safeParse({
      amount,
      category,
      description,
      date,
    });

    if (!parsed.success) {
      const errs: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = (issue.path[0] as string) || "_";
        if (!errs[key]) errs[key] = issue.message;
      }
      setFieldErrors(errs);
      return;
    }
    setFieldErrors({});

    create.mutate(
      {
        payload: {
          amount: parsed.data.amount,
          category: parsed.data.category,
          description: parsed.data.description,
          date: parsed.data.date,
        },
        idempotencyKey: keyRef.current,
      },
      {
        onSuccess: () => {
          setAmount("");
          setCategory("");
          setDescription("");
          setDate(todayIso());
          keyRef.current = uuid();
          toast("Expense added successfully!", "success");
        },
        onError: (err) => {
          if (err instanceof ApiError) {
            if (err.payload.fields) {
              setFieldErrors(err.payload.fields);
            } else {
              setApiError(err.payload.message);
            }
          } else {
            setApiError("couldn't save — check your connection and try again");
          }
          toast("Failed to add expense", "error");
        },
      }
    );
  }

  const pending = create.isPending;

  return (
    <motion.form
      className="glass-card"
      onSubmit={handleSubmit}
      noValidate
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="glass-card__header">
        <div className="glass-card__icon">
          <Plus size={18} />
        </div>
        <span className="glass-card__title">Add Expense</span>
      </div>

      <div className="form-grid">
        <div className="field-group">
          <span className="field-group__label">Amount (₹)</span>
          <input
            className="field-group__input"
            type="text"
            inputMode="decimal"
            placeholder="0.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            disabled={pending}
            aria-invalid={!!fieldErrors.amount}
          />
          {fieldErrors.amount && (
            <span className="field-group__error">
              <AlertCircle size={12} />
              {fieldErrors.amount}
            </span>
          )}
        </div>

        <div className="field-group">
          <span className="field-group__label">Category</span>
          <select
            className="field-group__select"
            value={category}
            onChange={(e) => setCategory(e.target.value as Category | "")}
            disabled={pending}
            aria-invalid={!!fieldErrors.category}
          >
            <option value="">— pick one —</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          {fieldErrors.category && (
            <span className="field-group__error">
              <AlertCircle size={12} />
              {fieldErrors.category}
            </span>
          )}
        </div>

        <div className="field-group">
          <span className="field-group__label">Date</span>
          <input
            className="field-group__input"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            disabled={pending}
            aria-invalid={!!fieldErrors.date}
          />
          {fieldErrors.date && (
            <span className="field-group__error">
              <AlertCircle size={12} />
              {fieldErrors.date}
            </span>
          )}
        </div>
      </div>

      <div className="field-group field-full">
        <span className="field-group__label">Description</span>
        <input
          className="field-group__input"
          type="text"
          placeholder="what was it for?"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          disabled={pending}
          maxLength={500}
        />
        {fieldErrors.description && (
          <span className="field-group__error">
            <AlertCircle size={12} />
            {fieldErrors.description}
          </span>
        )}
      </div>

      {apiError && (
        <motion.div
          className="error-banner"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
        >
          <AlertCircle size={18} />
          {apiError}
        </motion.div>
      )}

      <div className="form-actions">
        <button type="submit" className="btn btn--primary" disabled={pending}>
          {pending ? (
            <>
              <span className="btn__spinner" />
              Saving…
            </>
          ) : (
            <>
              <Sparkles size={16} />
              Add Expense
            </>
          )}
        </button>
      </div>
    </motion.form>
  );
}
