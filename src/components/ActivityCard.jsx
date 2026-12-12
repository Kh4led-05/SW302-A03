import { formatCost, formatDuration } from "../utils/helpers.js";

export default function ActivityCard({ activity, currency, onOpen, onDelete }) {
  return (
    <li className="relative">
      <span
        aria-hidden="true"
        className="absolute -left-[27px] top-5 h-3 w-3 rounded-full bg-accent ring-4 ring-card"
      />
      <article className="rounded-xl border border-line bg-surface p-3">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold">
            <button
              type="button"
              onClick={() => onOpen(activity)}
              aria-label={`View details for ${activity.title}`}
              className="rounded text-left underline-offset-2 hover:text-accent hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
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
      </article>
    </li>
  );
}
