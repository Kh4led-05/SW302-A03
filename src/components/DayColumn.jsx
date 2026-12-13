import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import InlineEditor from "./InlineEditor.jsx";
import ActivityCard from "./ActivityCard.jsx";
import {
  OVERPACKED_MINUTES,
  OVERSCAN,
  ROW_HEIGHT,
  VIEWPORT_HEIGHT,
  VIRTUAL_THRESHOLD,
  filterActivities,
  formatCost,
  formatDuration,
  getTotals,
} from "../utils/helpers.js";

export default function DayColumn({
  day,
  currency,
  filters,
  isFirst,
  isLast,
  draggedId,
  dropTarget,
  onRename,
  onArchive,
  onAddActivity,
  onOpenActivity,
  onDeleteActivity,
  onMoveActivity,
  onDragStart,
  onDragEnd,
  onDropTargetChange,
  onDrop,
}) {
  const [scrollTop, setScrollTop] = useState(0);
  const dragRef = useRef({});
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
  const isDropActive = dropTarget?.dayId === day.id;
  const isVirtual = shownCount > VIRTUAL_THRESHOLD;
  const start = isVirtual
    ? Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - OVERSCAN)
    : 0;
  const end = isVirtual
    ? Math.min(
        shownCount,
        Math.ceil((scrollTop + VIEWPORT_HEIGHT) / ROW_HEIGHT) + OVERSCAN,
      )
    : shownCount;
  const windowed = shownActivities.slice(start, end);

  useEffect(() => {
    dragRef.current = { dayId: day.id, draggedId, shownActivities };
  });

  useEffect(() => {
    if (!isVirtual) setScrollTop(0);
  }, [isVirtual]);

  const handleScroll = (event) => {
    setScrollTop(event.currentTarget.scrollTop);
  };

  const handleColumnDragOver = (event) => {
    if (!draggedId) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    onDropTargetChange({ dayId: day.id, beforeId: null });
  };

  const handleCardDragOver = useCallback(
    (event, activity) => {
      const {
        dayId,
        draggedId: dragging,
        shownActivities: shown,
      } = dragRef.current;
      if (!dragging) return;
      event.preventDefault();
      event.stopPropagation();
      event.dataTransfer.dropEffect = "move";
      if (activity.id === dragging) {
        onDropTargetChange(null);
        return;
      }
      const rect = event.currentTarget.getBoundingClientRect();
      const isLowerHalf = event.clientY > rect.top + rect.height / 2;
      let beforeId = activity.id;
      if (isLowerHalf) {
        const index = shown.findIndex((item) => item.id === activity.id);
        const next = shown
          .slice(index + 1)
          .find((item) => item.id !== dragging);
        beforeId = next ? next.id : null;
      }
      onDropTargetChange({ dayId, beforeId });
    },
    [onDropTargetChange],
  );

  const handleDragLeave = (event) => {
    if (event.currentTarget.contains(event.relatedTarget)) return;
    onDropTargetChange(null);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    onDrop();
  };

  return (
    <section
      aria-label={day.title}
      onDragOver={handleColumnDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`flex w-80 shrink-0 snap-start flex-col rounded-2xl border bg-card p-5 shadow-sm ${
        isDropActive ? "border-accent ring-2 ring-accent" : "border-line"
      }`}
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
        <div
          onScroll={isVirtual ? handleScroll : undefined}
          style={isVirtual ? { maxHeight: VIEWPORT_HEIGHT } : undefined}
          className={
            isVirtual ? "-ml-3 mt-2 overflow-y-auto pl-3 pt-3" : "mt-5"
          }
        >
          <ol
            className={`border-l-2 border-line pl-5 ${
              isVirtual ? "" : "space-y-3"
            }`}
          >
            {isVirtual && (
              <li aria-hidden="true" style={{ height: start * ROW_HEIGHT }} />
            )}
            {windowed.map((activity, offset) => {
              const index = start + offset;
              return (
                <ActivityCard
                  key={activity.id}
                  activity={activity}
                  currency={currency}
                  rowHeight={isVirtual ? ROW_HEIGHT : undefined}
                  isDragging={draggedId === activity.id}
                  showDropLine={
                    isDropActive && dropTarget.beforeId === activity.id
                  }
                  canMoveUp={index > 0}
                  canMoveDown={index < shownCount - 1}
                  canMovePrev={!isFirst}
                  canMoveNext={!isLast}
                  onOpen={onOpenActivity}
                  onDelete={onDeleteActivity}
                  onMove={onMoveActivity}
                  onDragStart={onDragStart}
                  onDragEnd={onDragEnd}
                  onDragOverCard={handleCardDragOver}
                />
              );
            })}
            {isVirtual && (
              <li
                aria-hidden="true"
                style={{ height: (shownCount - end) * ROW_HEIGHT }}
              />
            )}
            {isDropActive && dropTarget.beforeId === null && (
              <li aria-hidden="true" className="h-0.5 rounded bg-accent" />
            )}
          </ol>
        </div>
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
