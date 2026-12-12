import InlineEditor from "./InlineEditor.jsx";
import ActivityCard from "./ActivityCard.jsx";

export default function DayColumn({
  day,
  onRename,
  onArchive,
  onAddActivity,
  onOpenActivity,
  onDeleteActivity,
}) {
  const count = day.activities.length;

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
        <p>
          {count} {count === 1 ? "activity" : "activities"}
        </p>
        <button
          type="button"
          onClick={() => onArchive(day)}
          aria-label={`Archive ${day.title}`}
          className="rounded px-1 underline underline-offset-2 hover:text-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          Archive
        </button>
      </div>

      {count === 0 ? (
        <p className="mt-4 rounded-xl border border-dashed border-line p-4 text-center text-sm text-ink/75">
          Nothing planned yet. Add the first activity.
        </p>
      ) : (
        <ol className="mt-5 space-y-3 border-l-2 border-line pl-5">
          {day.activities.map((activity) => (
            <ActivityCard
              key={activity.id}
              activity={activity}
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
