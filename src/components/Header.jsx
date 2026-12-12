import { formatCost } from "../utils/helpers.js";

export default function Header({
  title,
  dayCount,
  activityCount,
  spent,
  currency,
  onAddDay,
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
          </dl>
        </div>
        <button
          type="button"
          onClick={onAddDay}
          className="rounded-full bg-surface px-5 py-2.5 font-semibold text-accent hover:bg-card focus:outline-none focus-visible:ring-2 focus-visible:ring-surface focus-visible:ring-offset-2 focus-visible:ring-offset-accent"
        >
          Add day
        </button>
      </div>
    </header>
  );
}
