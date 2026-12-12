import { useEffect, useId, useRef, useState } from "react";
import { validateActivity } from "../utils/validators.js";
import { CATEGORIES } from "../utils/helpers.js";

const emptyForm = { title: "", notes: "", duration: "60", cost: "0", tags: [] };

const fieldClass =
  "w-full rounded border border-accent bg-surface px-2 py-1 text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-accent";

const errorClass = "mt-1 text-sm font-medium text-accent";

export default function ActivityDetailModal({ dayTitle, onSave, onClose }) {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const dialogRef = useRef(null);
  const firstFieldRef = useRef(null);
  const onCloseRef = useRef(onClose);
  const baseId = useId();

  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    const previouslyFocused = document.activeElement;
    firstFieldRef.current?.focus();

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

  const handleSubmit = (event) => {
    event.preventDefault();
    const found = validateActivity(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    onSave({
      title: form.title.trim(),
      notes: form.notes.trim(),
      duration: Number(form.duration),
      cost: Number(form.cost),
      tags: form.tags,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${baseId}-heading`}
        className="w-full max-w-md rounded-lg border border-accent bg-surface p-6"
      >
        <h2
          id={`${baseId}-heading`}
          className="text-lg font-semibold text-accent"
        >
          Add activity to {dayTitle}
        </h2>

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
              onClick={onClose}
              className="rounded border border-accent px-4 py-2 text-sm font-medium text-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded bg-accent px-4 py-2 text-sm font-medium text-surface focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
            >
              Add activity
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
