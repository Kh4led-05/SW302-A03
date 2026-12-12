import { formatCost, formatDuration } from "../utils/helpers.js";

export default function ActivityCard({ activity }) {
  return (
    <li className="rounded border border-accent p-3">
      <h3 className="font-medium text-accent">{activity.title}</h3>
      <p className="mt-1 text-sm">
        {formatDuration(activity.duration)} · {formatCost(activity.cost)}
      </p>
      {activity.tags.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-1">
          {activity.tags.map((tag) => (
            <li
              key={tag}
              className="rounded-full border border-accent px-2 text-xs"
            >
              {tag}
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}