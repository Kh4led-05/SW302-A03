import { useMemo } from "react";
import InlineEditor from "./InlineEditor.jsx";
import ActivityCard from "./ActivityCard.jsx";
import {
  OVERPACKED_MINUTES,
  filterActivities,
  formatCost,
  formatDuration,
  getTotals,
} from "../utils/helpers.js";

export default function DayColumn({
  day,
  currency,
  filters,
  onRename,
  onArchive,
  onAddActivity,
  onOpenActivity,
  onDeleteActivity,
}) {
  const count = day.activities.length;
  const totals = useMemo(() => getTotals(day.activities), [day.activities]);
  const shownActivities = useMemo(
    () => filterActivities(day.activities, filters),
    [day.activities, filters],
  );
  const shownCount = shownActivities.length;
  const overpacked = totals.minutes > OVERPACKED_MINUTES;
  const noun = count === 1 ? "activity" : "activities";
  const countText =
    shownCount === count
      ? `${count} ${noun}`
      : `${shownCount} of ${count} ${noun}`;

  return (
    <section
      aria-label={day.title}
      className="flex w-80 shrink-0 snap-start flex-col rounded-2xl border border-line bg-card p-5 shadow-sm"
    >
      <InlineEditor
        value={day.title}
        label="Day name"
        as="h2"
        textClassName="font-display text-2xl font-semibold text-accent"
        onSave={(title) => onRename(day.id, title)}
      />
      <div className="mt-1 flex items-center justify-between text-sm text-ink/75">
        <p>{countText}</p>
        <button
          type="button"
          onClick={() => onArchive(day)}
          aria-label={`Archive ${day.title}`}
          className="rounded px-1 underline underline-offset-2 hover:text-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          Archive
        </button>
      </div>

      <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
        <div className="rounded-lg bg-surface px-3 py-2">
          <dt className="text-ink/75">Time</dt>
          <dd className="font-semibold">{formatDuration(totals.minutes)}</dd>
        </div>
        <div className="rounded-lg bg-surface px-3 py-2">
          <dt className="text-ink/75">Cost</dt>
          <dd className="font-semibold">{formatCost(totals.cost, currency)}</dd>
        </div>
      </dl>

      <div aria-live="polite">
        {overpacked && (
          <p className="mt-3 flex items-center gap-2 rounded-lg bg-accent px-3 py-2 text-sm font-medium text-surface">
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              className="h-4 w-4 shrink-0 fill-current"
            >
              <path
                fillRule="evenodd"
                d="M10 2 1 18h18L10 2Zm-1 6h2v4H9V8Zm0 5h2v2H9v-2Z"
              />
            </svg>
            Overpacked Day:{" "}
            {formatDuration(totals.minutes - OVERPACKED_MINUTES)} over the 12 h
            limit
          </p>
        )}
      </div>

      {count === 0 && (
        <p className="mt-4 rounded-xl border border-dashed border-line p-4 text-center text-sm text-ink/75">
          Nothing planned yet. Add the first activity.
        </p>
      )}
      {count > 0 && shownCount === 0 && (
        <p className="mt-4 rounded-xl border border-dashed border-line p-4 text-center text-sm text-ink/75">
          No activities in this day match your filters.
        </p>
      )}
      {shownCount > 0 && (
        <ol className="mt-5 space-y-3 border-l-2 border-line pl-5">
          {shownActivities.map((activity) => (
            <ActivityCard
              key={activity.id}
              activity={activity}
              currency={currency}
              onOpen={onOpenActivity}
              onDelete={onDeleteActivity}
            />
          ))}
        </ol>
      )}

      <button
        type="button"
        onClick={() => onAddActivity(day)}
        aria-label={`Add activity to ${day.title}`}
        className="mt-5 w-full rounded-xl border border-dashed border-accent py-2 text-sm font-semibold text-accent hover:bg-accent/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-card"
      >
        Add activity
      </button>
    </section>
  );
}
