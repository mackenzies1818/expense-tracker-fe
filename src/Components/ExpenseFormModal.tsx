import { useState } from "react";
import { useApi } from "../util/api";
import { ExpenseCategory, CATEGORY_LABELS } from "./ExpenseCategory";

interface Expense {
  expenseToken: string;
  description: string;
  category: ExpenseCategory;
  amount: number;
  createdTime: string;
  updatedTime: string;
}

interface ExpenseFormModalProps {
  expense?: Expense | null; // undefined/null = create mode, object = edit mode
  onClose: () => void;
  onSaved: (expense: Expense) => void;
}

export default function ExpenseFormModal({
  expense,
  onClose,
  onSaved,
}: ExpenseFormModalProps) {
  const { apiFetch } = useApi();
  const isEditMode = !!expense;

  const [description, setDescription] = useState(expense?.description ?? "");
  const [category, setCategory] = useState<ExpenseCategory>(
    expense?.category ?? ExpenseCategory[0],
  );
  const [amount, setAmount] = useState(expense?.amount?.toString() ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const payload = { description, category, amount: Number(amount) };

    try {
      const res = await apiFetch(
        isEditMode ? `/api/expenses/${expense.expenseToken}` : `/api/expenses`,
        {
          method: isEditMode ? "PUT" : "POST",
          body: JSON.stringify(payload),
        },
      );
      if (!res.ok)
        throw new Error(`Failed to ${isEditMode ? "save" : "create"} expense`);
      const saved = await res.json();
      onSaved(saved);
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="middle-form-with-bg"
      >
        <h2>{isEditMode ? "Edit Expense" : "Add Expense"}</h2>

        {error && <p className="">{error}</p>}
        <div className="form-field">
          <label className="form-label">Description</label>
          <input
            className=""
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />
        </div>

        <div className="form-field">
          <label className="form-label">Category</label>
          <select
            className=""
            value={category}
            onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
          >
            {Object.values(ExpenseCategory).map((cat) => (
              <option key={cat} value={cat}>
                {CATEGORY_LABELS[cat]}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label className="form-label">Amount</label>
          <input
            type="number"
            step="0.01"
            className=""
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />
        </div>

        <div className="form-actions">
          <button type="button" onClick={onClose} className="btn-secondary">
            Cancel
          </button>
          <button type="submit" disabled={saving} className="btn-small">
            {saving ? "Saving..." : isEditMode ? "Save" : "Add"}
          </button>
        </div>
      </form>
    </div>
  );
}
