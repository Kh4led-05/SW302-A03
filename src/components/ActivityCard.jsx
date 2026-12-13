import { memo } from "react";
import { ROW_GAP, formatCost, formatDuration } from "../utils/helpers.js";

const moveButtonClass =
  "rounded border border-line px-2 py-0.5 text-sm text-ink/75 hover:border-accent hover:text-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:opacity-40 disabled:hover:border-line disabled:hover:text-ink/75";

function ActivityCard({
  activity,
  currency,
  rowHeight,
  isDragging,
  showDropLine,
  canMoveUp,
  canMoveDown,
  canMovePrev,
  canMoveNext,
  onOpen,
  onDelete,
  onMove,
  onDragStart,
  onDragEnd,
  onDragOverCard,
}) {
  const moves = [
    { direction: "up", glyph: "↑", label: "up", enabled: canMoveUp },
    { direction: "down", glyph: "↓", label: "down", enabled: canMoveDown },
    {
      direction: "prev",
      glyph: "←",
      label: "to previous day",
      enabled: canMovePrev,
    },
    {
      direction: "next",
      glyph: "→",
      label: "to next day",
      enabled: canMoveNext,
    },
  ];
  const compact = Boolean(rowHeight);

  return (
    <li
      draggable
      onDragStart={(event) => onDragStart(event, activity)}
      onDragEnd={onDragEnd}
      onDragOver={(event) => onDragOverCard(event, activity)}
      style={
        compact ? { height: rowHeight, paddingBottom: ROW_GAP } : undefined
      }
      className={`relative cursor-grab active:cursor-grabbing ${
        isDragging ? "opacity-40" : ""
      }`}
    >
      {showDropLine && (
        <span
          aria-hidden="true"
          className="absolute -top-2 left-0 right-0 h-0.5 rounded bg-accent"
        />
      )}
      <span
        aria-hidden="true"
        className="absolute -left-[27px] top-5 h-3 w-3 rounded-full bg-accent ring-4 ring-card"
      />
      <article
        className={`rounded-xl border border-line bg-surface p-3 ${
          compact ? "h-full overflow-hidden" : ""
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <h3 className="min-w-0 font-semibold">
            <button
              type="button"
              data-activity={activity.id}
              onClick={() => onOpen(activity)}
              aria-label={`View details for ${activity.title}`}
              className={`rounded text-left underline-offset-2 hover:text-accent hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                compact ? "block max-w-full truncate" : ""
              }`}
            >
              {activity.title}
            </button>
          </h3>
          <button
            type="button"
            onClick={() => onDelete(activity)}
            aria-label={`Delete ${activity.title}`}
            className="rounded px-1 text-sm text-ink/75 underline underline-offset-2 hover:text-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            Delete
          </button>
        </div>
        <p className="mt-1 flex flex-wrap gap-x-3 text-sm text-ink/75">
          <span>{formatDuration(activity.duration)}</span>
          <span>{formatCost(activity.cost, currency)}</span>
        </p>
        {activity.tags.length > 0 && (
          <ul className="mt-2 flex flex-wrap gap-1">
            {activity.tags.map((tag) => (
              <li
                key={tag}
                className="rounded-full bg-accent/10 px-2.5 py-0.5 text-xs font-medium text-accent"
              >
                {tag}
              </li>
            ))}
          </ul>
        )}
        <div
          role="group"
          aria-label={`Move ${activity.title}`}
          className="mt-3 flex gap-1"
        >
          {moves.map((move) => (
            <button
              key={move.direction}
              type="button"
              data-move={`${activity.id}-${move.direction}`}
              disabled={!move.enabled}
              onClick={() => onMove(activity, move.direction)}
              aria-label={`Move ${activity.title} ${move.label}`}
              title={`Move ${move.label}`}
              className={moveButtonClass}
            >
              {move.glyph}
            </button>
          ))}
        </div>
      </article>
    </li>
  );
}

export default memo(ActivityCard);
