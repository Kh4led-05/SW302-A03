import { useEffect, useId, useState } from "react";
import {
  CATEGORIES,
  CURRENCIES,
  formatCost,
  getBudgetStatus,
} from "../utils/helpers.js";

const fieldClass =
  "rounded-lg border border-accent bg-surface px-2 py-1 text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-accent";

export default function Toolbar({
  spent,
  budget,
  currency,
  theme,
  filters,
  filtersActive,
  matchCount,
  activityCount,
  onBudgetChange,
  onCurrencyChange,
  onThemeToggle,
  onQueryChange,
  onTagToggle,
  onClearFilters,
}) {
  const [draft, setDraft] = useState(String(budget));
  const [error, setError] = useState("");
  const baseId = useId();
  const status = getBudgetStatus(spent, budget);
  const barWidth = status.level === "over" ? 100 : status.percent;

  useEffect(() => {
    setDraft(String(budget));
  }, [budget]);

  let alertMessage = "";
  if (status.level === "warning") {
    alertMessage = `Close to budget: ${status.percent}% used`;
  }
  if (status.level === "over") {
    alertMessage = `Over budget by ${formatCost(spent - budget, currency)}`;
  }

  const handleSubmit = (event) => {
    event.preventDefault();
    const amount = Number(draft);
    if (draft === "" || Number.isNaN(amount) || amount < 0) {
      setError("Budget must be a number, 0 or more");
      return;
    }
    setError("");
    if (amount !== budget) onBudgetChange(amount);
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-6 pt-6">
      <section
        aria-label="Trip controls"
        className="rounded-2xl border border-line bg-card p-4 shadow-sm"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <form
              onSubmit={handleSubmit}
              noValidate
              className="flex flex-wrap items-end gap-2"
            >
              <div>
                <label
                  htmlFor={`${baseId}-budget`}
                  className="block text-sm font-medium"
                >
                  Trip budget (L.E.)
                </label>
                <input
                  id={`${baseId}-budget`}
                  type="number"
                  min="0"
                  step="0.01"
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  aria-invalid={error ? "true" : "false"}
                  aria-describedby={
                    error ? `${baseId}-budget-error` : undefined
                  }
                  className={`${fieldClass} w-36`}
                />
              </div>
              <button
                type="submit"
                className="rounded-lg border border-accent px-3 py-1 text-sm font-medium text-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                Update budget
              </button>
            </form>
            {error && (
              <p
                id={`${baseId}-budget-error`}
                role="alert"
                className="mt-1 text-sm font-medium text-accent"
              >
                {error}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-end gap-3">
            <div>
              <label
                htmlFor={`${baseId}-currency`}
                className="block text-sm font-medium"
              >
                Display currency
              </label>
              <select
                id={`${baseId}-currency`}
                value={currency}
                onChange={(event) => onCurrencyChange(event.target.value)}
                className={fieldClass}
              >
                {CURRENCIES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={onThemeToggle}
              aria-pressed={theme === "dark"}
              className={`rounded-lg px-3 py-1 text-sm font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-card ${
                theme === "dark"
                  ? "bg-accent text-surface"
                  : "border border-accent text-accent"
              }`}
            >
              Dark mode
            </button>
          </div>
        </div>

        <div className="mt-4">
          <p className="text-sm">
            {formatCost(spent, currency)} of {formatCost(budget, currency)}{" "}
            spent
          </p>
          <div
            role="progressbar"
            aria-label="Budget used"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.min(status.percent, 100)}
            className="mt-2 h-3 overflow-hidden rounded-full bg-line"
          >
            <div
              className="h-full rounded-full bg-accent"
              style={{ width: `${barWidth}%` }}
            />
          </div>
          <p
            aria-live="polite"
            className="mt-2 min-h-5 text-sm font-semibold text-accent"
          >
            {alertMessage}
          </p>
        </div>

        <div className="mt-4 border-t border-line pt-4">
          <div className="flex flex-wrap items-end gap-4">
            <div>
              <label
                htmlFor={`${baseId}-search`}
                className="block text-sm font-medium"
              >
                Search activities
              </label>
              <input
                id={`${baseId}-search`}
                type="search"
                value={filters.query}
                onChange={(event) => onQueryChange(event.target.value)}
                className={`${fieldClass} w-64`}
              />
            </div>
            <div role="group" aria-labelledby={`${baseId}-tags`}>
              <p id={`${baseId}-tags`} className="text-sm font-medium">
                Categories
              </p>
              <div className="mt-1 flex flex-wrap gap-2">
                {CATEGORIES.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => onTagToggle(tag)}
                    aria-pressed={filters.tags.includes(tag)}
                    className={`rounded-full px-3 py-1 text-sm font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-card ${
                      filters.tags.includes(tag)
                        ? "bg-accent text-surface"
                        : "border border-accent text-accent"
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
            {filtersActive && (
              <button
                type="button"
                onClick={onClearFilters}
                className="rounded px-1 text-sm underline underline-offset-2 hover:text-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                Clear filters
              </button>
            )}
          </div>
          <p aria-live="polite" className="mt-2 min-h-5 text-sm">
            {filtersActive
              ? `Showing ${matchCount} of ${activityCount} activities`
              : ""}
          </p>
        </div>
      </section>
    </div>
  );
}
