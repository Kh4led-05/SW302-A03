import InlineEditor from "./InlineEditor.jsx";
import ActivityCard from "./ActivityCard.jsx";

const smallButtonClass =
  "rounded border border-accent px-2 py-1 text-sm font-medium text-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent";

export default function DayColumn({
  day,
  onRename,
  onArchive,
  onAddActivity,
}) {
  return (
    <section
      aria-label={day.title}
      className="flex w-72 shrink-0 flex-col rounded-lg border border-accent bg-surface p-4"
    >
      <InlineEditor
        value={day.title}
        label="Day name"
        as="h2"
        textClassName="text-lg font-semibold text-accent"
        onSave={(title) => onRename(day.id, title)}
      />
      <div className="mt-2 flex gap-2">
        <button
          type="button"
          onClick={() => onAddActivity(day)}
          aria-label={`Add activity to ${day.title}`}
          className={smallButtonClass}
        >
          Add activity
        </button>
        <button
          type="button"
          onClick={() => onArchive(day)}
          aria-label={`Archive ${day.title}`}
          className={smallButtonClass}
        >
          Archive
        </button>
      </div>
      <p className="mt-2 text-sm">{day.activities.length} activities</p>
      {day.activities.length === 0 ? (
        <p className="mt-4 rounded border border-dashed border-accent p-4 text-center text-sm">
          No activities yet
        </p>
      ) : (
        <ul className="mt-3 flex flex-col gap-2">
          {day.activities.map((activity) => (
            <ActivityCard key={activity.id} activity={activity} />
          ))}
        </ul>
      )}
    </section>
  );
}