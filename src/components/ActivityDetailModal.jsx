import { useEffect, useId, useRef, useState } from "react";
import { validateActivity } from "../utils/validators.js";
import { CATEGORIES, formatCost, formatDuration } from "../utils/helpers.js";

const emptyForm = { title: "", notes: "", duration: "60", cost: "0", tags: [] };

const toForm = (activity) =>
  activity
    ? {
        title: activity.title,
        notes: activity.notes,
        duration: String(activity.duration),
        cost: String(activity.cost),
        tags: activity.tags,
      }
    : emptyForm;

const fieldClass =
  "w-full rounded-lg border border-accent bg-surface px-2 py-1 text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-accent";

const errorClass = "mt-1 text-sm font-medium text-accent";

const secondaryButtonClass =
  "rounded-lg border border-accent px-4 py-2 text-sm font-medium text-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent";

const primaryButtonClass =
  "rounded-lg bg-accent px-4 py-2 text-sm font-medium text-surface focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-card";

export default function ActivityDetailModal({
  dayTitle,
  activity,
  onSave,
  onClose,
}) {
  const [form, setForm] = useState(() => toForm(activity));
  const [errors, setErrors] = useState({});
  const [editing, setEditing] = useState(!activity);
  const dialogRef = useRef(null);
  const firstFieldRef = useRef(null);
  const editButtonRef = useRef(null);
  const onCloseRef = useRef(onClose);
  const baseId = useId();

  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    const previouslyFocused = document.activeElement;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab") return;
      const focusable = dialogRef.current.querySelectorAll(
        "button, input, textarea",
      );
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      previouslyFocused?.focus?.();
    };
  }, []);

  useEffect(() => {
    if (editing) firstFieldRef.current?.focus();
    else editButtonRef.current?.focus();
  }, [editing]);

  const setField = (name) => (event) => {
    const { value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const toggleTag = (tag) => {
    setForm((current) => ({
      ...current,
      tags: current.tags.includes(tag)
        ? current.tags.filter((item) => item !== tag)
        : [...current.tags, tag],
    }));
  };

  const handleCancel = () => {
    if (!activity) {
      onClose();
      return;
    }
    setForm(toForm(activity));
    setErrors({});
    setEditing(false);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const found = validateActivity(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    const values = {
      title: form.title.trim(),
      notes: form.notes.trim(),
      duration: Number(form.duration),
      cost: Number(form.cost),
      tags: form.tags,
    };
    const unchanged =
      activity &&
      values.title === activity.title &&
      values.notes === activity.notes &&
      values.duration === activity.duration &&
      values.cost === activity.cost &&
      values.tags.join() === activity.tags.join();
    if (unchanged) {
      setEditing(false);
      return;
    }
    onSave(values);
  };

  let heading = `Add activity to ${dayTitle}`;
  if (activity) heading = editing ? "Edit activity" : activity.title;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${baseId}-heading`}
        className="w-full max-w-md rounded-2xl border border-line bg-card p-6 shadow-xl"
      >
        <h2
          id={`${baseId}-heading`}
          className="font-display text-2xl font-semibold text-accent"
        >
          {heading}
        </h2>

        {!editing && (
          <>
            <dl className="mt-4 space-y-3 text-sm">
              <div>
                <dt className="font-medium text-ink/75">Day</dt>
                <dd>{dayTitle}</dd>
              </div>
              <div>
                <dt className="font-medium text-ink/75">Duration</dt>
                <dd>{formatDuration(activity.duration)}</dd>
              </div>
              <div>
                <dt className="font-medium text-ink/75">Estimated cost</dt>
                <dd>{formatCost(activity.cost)}</dd>
              </div>
              <div>
                <dt className="font-medium text-ink/75">Categories</dt>
                <dd>
                  {activity.tags.length > 0
                    ? activity.tags.join(", ")
                    : "None selected"}
                </dd>
              </div>
              <div>
                <dt className="font-medium text-ink/75">Notes</dt>
                <dd className="whitespace-pre-wrap">
                  {activity.notes || "No notes"}
                </dd>
              </div>
            </dl>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className={secondaryButtonClass}
              >
                Close
              </button>
              <button
                ref={editButtonRef}
                type="button"
                onClick={() => setEditing(true)}
                className={primaryButtonClass}
              >
                Edit
              </button>
            </div>
          </>
        )}

        {editing && (
          <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
            <div>
              <label
                htmlFor={`${baseId}-title`}
                className="block text-sm font-medium"
              >
                Title
              </label>
              <input
                id={`${baseId}-title`}
                ref={firstFieldRef}
                value={form.title}
                onChange={setField("title")}
                aria-invalid={errors.title ? "true" : "false"}
                aria-describedby={
                  errors.title ? `${baseId}-title-error` : undefined
                }
                className={fieldClass}
              />
              {errors.title && (
                <p
                  id={`${baseId}-title-error`}
                  role="alert"
                  className={errorClass}
                >
                  {errors.title}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor={`${baseId}-notes`}
                className="block text-sm font-medium"
              >
                Notes
              </label>
              <textarea
                id={`${baseId}-notes`}
                rows={3}
                value={form.notes}
                onChange={setField("notes")}
                aria-invalid={errors.notes ? "true" : "false"}
                aria-describedby={
                  errors.notes ? `${baseId}-notes-error` : undefined
                }
                className={fieldClass}
              />
              {errors.notes && (
                <p
                  id={`${baseId}-notes-error`}
                  role="alert"
                  className={errorClass}
                >
                  {errors.notes}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor={`${baseId}-duration`}
                  className="block text-sm font-medium"
                >
                  Duration (min)
                </label>
                <input
                  id={`${baseId}-duration`}
                  type="number"
                  min="1"
                  value={form.duration}
                  onChange={setField("duration")}
                  aria-invalid={errors.duration ? "true" : "false"}
                  aria-describedby={
                    errors.duration ? `${baseId}-duration-error` : undefined
                  }
                  className={fieldClass}
                />
                {errors.duration && (
                  <p
                    id={`${baseId}-duration-error`}
                    role="alert"
                    className={errorClass}
                  >
                    {errors.duration}
                  </p>
                )}
              </div>
              <div>
                <label
                  htmlFor={`${baseId}-cost`}
                  className="block text-sm font-medium"
                >
                  Cost (L.E.)
                </label>
                <input
                  id={`${baseId}-cost`}
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.cost}
                  onChange={setField("cost")}
                  aria-invalid={errors.cost ? "true" : "false"}
                  aria-describedby={
                    errors.cost ? `${baseId}-cost-error` : undefined
                  }
                  className={fieldClass}
                />
                {errors.cost && (
                  <p
                    id={`${baseId}-cost-error`}
                    role="alert"
                    className={errorClass}
                  >
                    {errors.cost}
                  </p>
                )}
              </div>
            </div>

            <fieldset>
              <legend className="text-sm font-medium">Categories</legend>
              <div className="mt-2 flex flex-wrap gap-3">
                {CATEGORIES.map((tag) => (
                  <label key={tag} className="flex items-center gap-1 text-sm">
                    <input
                      type="checkbox"
                      checked={form.tags.includes(tag)}
                      onChange={() => toggleTag(tag)}
                    />
                    {tag}
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={handleCancel}
                className={secondaryButtonClass}
              >
                Cancel
              </button>
              <button type="submit" className={primaryButtonClass}>
                {activity ? "Save changes" : "Add activity"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
