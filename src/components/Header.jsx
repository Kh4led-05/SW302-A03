import { formatCost } from "../utils/helpers.js";

const historyButtonClass =
  "rounded-full border border-surface/60 px-4 py-2.5 text-sm font-semibold text-surface hover:bg-surface/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-surface focus-visible:ring-offset-2 focus-visible:ring-offset-accent disabled:opacity-40 disabled:hover:bg-transparent";

function syncLabel(sync) {
  if (!sync.online) {
    return sync.pending > 0 ? `Offline, ${sync.pending} pending` : "Offline";
  }
  if (sync.syncing) return "Syncing";
  if (sync.pending > 0) return `Pending ${sync.pending}`;
  return "Online, synced";
}

export default function Header({
  title,
  dayCount,
  activityCount,
  spent,
  currency,
  canUndo,
  canRedo,
  sync,
  onUndo,
  onRedo,
  onAddDay,
  onReviewConflict,
}) {
  return (
    <header className="bg-accent text-surface">
      <div className="mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-6 px-6 py-10">
        <div>
          <h1 className="font-display text-4xl font-semibold sm:text-5xl">
            {title}
          </h1>
          <p className="mt-2 text-surface/80">Dive, hike and unwind in Dahab</p>
          <dl className="mt-4 flex flex-wrap gap-2 text-sm">
            <div className="rounded-full bg-surface/15 px-3 py-1">
              <dt className="inline">Days </dt>
              <dd className="inline font-semibold">{dayCount}</dd>
            </div>
            <div className="rounded-full bg-surface/15 px-3 py-1">
              <dt className="inline">Activities </dt>
              <dd className="inline font-semibold">{activityCount}</dd>
            </div>
            <div className="rounded-full bg-surface/15 px-3 py-1">
              <dt className="inline">Spent </dt>
              <dd className="inline font-semibold">
                {formatCost(spent, currency)}
              </dd>
            </div>
            <div className="rounded-full bg-surface/15 px-3 py-1">
              <dt className="inline">Sync </dt>
              <dd aria-live="polite" className="inline font-semibold">
                {sync.hasConflict ? (
                  <button
                    type="button"
                    onClick={onReviewConflict}
                    className="rounded underline underline-offset-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-surface"
                  >
                    Conflict: review
                  </button>
                ) : (
                  syncLabel(sync)
                )}
              </dd>
            </div>
          </dl>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            title="Undo (Ctrl/Cmd + Z)"
            aria-keyshortcuts="Control+Z Meta+Z"
            className={historyButtonClass}
          >
            Undo
          </button>
          <button
            type="button"
            onClick={onRedo}
            disabled={!canRedo}
            title="Redo (Ctrl/Cmd + Y)"
            aria-keyshortcuts="Control+Y Meta+Y"
            className={historyButtonClass}
          >
            Redo
          </button>
          <button
            type="button"
            onClick={onAddDay}
            className="rounded-full bg-surface px-5 py-2.5 font-semibold text-accent hover:bg-card focus:outline-none focus-visible:ring-2 focus-visible:ring-surface focus-visible:ring-offset-2 focus-visible:ring-offset-accent"
          >
            Add day
          </button>
        </div>
      </div>
    </header>
  );
}
