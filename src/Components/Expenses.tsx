import { useState, useEffect, useCallback } from "react";
import { useApi } from "../util/api";
import { formatDate } from "../util/util";
import ExpenseFormModal from "./ExpenseFormModal";
import { ExpenseCategory, CATEGORY_LABELS } from "./ExpenseCategory";

const PAGE_SIZE = 10;

export default function Expenses() {
  const [expenses, setExpenses] = useState([]); //use [] when collection of items
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { apiFetch } = useApi();

  const fetchExpenses = useCallback(async () => {
    setLoading(true);
    setError(null);
    console.log("fetchExpenses");
    try {
      const res = await apiFetch(`/api/expenses`);
      console.log(res);
      if (!res.ok) throw new Error("Failed to load expenses");
      const data = await res.json();

      setExpenses(data);
      //setTotalPages(data.totalPages); // e.g. Spring Data Page<> gives totalPages directly
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses]);

  const handleDelete = async (expenseToken) => {
    if (!confirm("Delete this expense?")) return;

    try {
      const res = await apiFetch(`/api/expenses/${expenseToken}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Delete failed");

      // refetch, or optimistically remove from state
      fetchExpenses();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleEdit = (expense: Expense) => {
    setEditingExpense(expense);
    setShowForm(true);
  };

  const handleCreate = () => {
    setEditingExpense(null); // null = create mode
    setShowForm(true);
  };

  const closeModal = () => {
    setShowForm(false);
    setEditingExpense(null);
  };

  if (loading) return <p>Loading expenses...</p>;
  if (error) return <p className="p-4 text-red-600">{error}</p>;

  return (
    <div className="page">
      {!showForm && (
        <>
          <div className="page-header">
            <h1 className="page-title align-left">Expenses</h1>
            <button onClick={handleCreate} className="btn-sm items-end">
              Create New Expense
            </button>
          </div>

          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Description</th>
                  <th>Category</th>
                  <th className="cell-numeric">Amount</th>
                  <th className="text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {expenses.map((expense) => (
                  <tr key={expense.expenseToken}>
                    <td>{formatDate(expense.expenseTime)}</td>
                    <td>{expense.description}</td>
                    <td>{CATEGORY_LABELS[expense.category]}</td>
                    <td className="cell-numeric">
                      ${expense.amount.toFixed(2)}
                    </td>
                    <td>
                      <div className="table-actions">
                        <button
                          className="btn-sm"
                          onClick={() => handleEdit(expense)}
                        >
                          Edit
                        </button>
                        <button
                          className="btn-sm btn-danger"
                          onClick={() => handleDelete(expense.expenseToken)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="pagination">
            <button
              className="btn-sm btn-secondary"
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </button>
            <span>
              Page {page} of {totalPages}
            </span>
            <button
              className="btn-sm btn-secondary"
              disabled={page === totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </button>
          </div>
        </>
      )}
      {showForm && (
        <ExpenseFormModal
          expense={editingExpense}
          onClose={closeModal}
          onSaved={(saved) => {
            setExpenses((prev) =>
              editingExpense
                ? prev.map((e) =>
                    e.expenseToken === prev.expenseToken ? saved : e,
                  )
                : [...prev, saved],
            );
          }}
        />
      )}
    </div>
  );
}
