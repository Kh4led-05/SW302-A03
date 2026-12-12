import { useEffect, useId, useRef, useState } from "react";
import { validateTitle } from "../utils/validators.js";

const buttonClass =
  "rounded px-2 py-1 text-sm font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-accent";

export default function InlineEditor({
  value,
  onSave,
  label,
  as: Tag = "span",
  textClassName = "",
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const [error, setError] = useState("");
  const inputRef = useRef(null);
  const errorId = useId();

  useEffect(() => {
    if (editing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [editing]);

  const startEditing = () => {
    setDraft(value);
    setError("");
    setEditing(true);
  };

  const cancel = () => {
    setEditing(false);
    setError("");
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const message = validateTitle(draft);
    if (message) {
      setError(message);
      return;
    }
    const trimmed = draft.trim();
    if (trimmed !== value) onSave(trimmed);
    setEditing(false);
  };

  const handleKeyDown = (event) => {
    if (event.key === "Escape") {
      event.stopPropagation();
      cancel();
    }
  };

  if (!editing) {
    return (
      <div className="flex items-start justify-between gap-2">
        <Tag className={textClassName}>{value}</Tag>
        <button
          type="button"
          onClick={startEditing}
          aria-label={`Rename ${value}`}
          className={`${buttonClass} mt-1 text-ink/75 underline underline-offset-2 hover:text-accent`}
        >
          Rename
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-2">
      <input
        ref={inputRef}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={handleKeyDown}
        aria-label={label}
        aria-invalid={error ? "true" : "false"}
        aria-describedby={error ? errorId : undefined}
        className="w-full rounded border border-accent bg-card px-2 py-1 text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      />
      {error && (
        <p
          id={errorId}
          role="alert"
          className="text-sm font-medium text-accent"
        >
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <button
          type="submit"
          className={`${buttonClass} bg-accent text-surface`}
        >
          Save
        </button>
        <button
          type="button"
          onClick={cancel}
          className={`${buttonClass} border border-accent text-accent`}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
