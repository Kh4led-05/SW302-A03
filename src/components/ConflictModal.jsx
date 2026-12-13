import { useEffect, useId, useRef } from "react";
import { useTrip } from "../context/TripProvider.jsx";
import { formatCost, formatDuration } from "../utils/helpers.js";

const ACTIVITY_ROWS = [
  { key: "title", label: "Title" },
  { key: "notes", label: "Notes" },
  { key: "duration", label: "Duration" },
  { key: "cost", label: "Cost" },
  { key: "tags", label: "Categories" },
  { key: "dayId", label: "Day assignment" },
];

const DAY_ROWS = [
  { key: "title", label: "Title" },
  { key: "archived", label: "Status" },
];

const secondaryButtonClass =
  "rounded-lg border border-accent px-4 py-2 text-sm font-medium text-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent";

const primaryButtonClass =
  "rounded-lg bg-accent px-4 py-2 text-sm font-medium text-surface focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-card";

export default function ConflictModal({
  conflict,
  currency,
  onResolve,
  onClose,
}) {
  const { state } = useTrip();
  const dialogRef = useRef(null);
  const laterRef = useRef(null);
  const onCloseRef = useRef(onClose);
  const baseId = useId();
  const { local, server } = conflict;
  const rows = conflict.entity === "day" ? DAY_ROWS : ACTIVITY_ROWS;

  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    const previouslyFocused = document.activeElement;
    laterRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab") return;
      const buttons = dialogRef.current.querySelectorAll("button");
      const first = buttons[0];
      const last = buttons[buttons.length - 1];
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

  const show = (key, value) => {
    if (key === "duration") return formatDuration(value);
    if (key === "cost") return formatCost(value, currency);
    if (key === "tags") return value.length > 0 ? value.join(", ") : "None";
    if (key === "dayId") {
      return state.days.find((day) => day.id === value)?.title ?? "Unknown day";
    }
    if (key === "archived") return value ? "Archived" : "Active";
    if (key === "notes") return value || "No notes";
    return String(value);
  };

  const differs = (key) =>
    key === "tags"
      ? JSON.stringify(local.tags) !== JSON.stringify(server.tags)
      : local[key] !== server[key];

  const anyDifference = rows.some((row) => differs(row.key));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
      <div
        ref={dialogRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={`${baseId}-heading`}
        aria-describedby={`${baseId}-description`}
        className="w-full max-w-2xl rounded-2xl border border-line bg-card p-6 shadow-xl"
      >
        <h2
          id={`${baseId}-heading`}
          className="font-display text-2xl font-semibold text-accent"
        >
          Sync conflict
        </h2>
        <p id={`${baseId}-description`} className="mt-2 text-sm">
          {conflict.label} was changed on the server too. Choose which version
          to keep.
        </p>

        <table className="mt-4 w-full table-fixed text-left text-sm">
          <caption className="sr-only">
            Your version compared with the server version
          </caption>
          <thead>
            <tr className="border-b border-line">
              <th scope="col" className="w-[22%] py-1 pr-2 font-medium">
                Field
              </th>
              <th scope="col" className="w-[30%] py-1 pr-2 font-medium">
                Your version
              </th>
              <th scope="col" className="w-[30%] py-1 pr-2 font-medium">
                Server version
              </th>
              <th scope="col" className="w-[18%] py-1 font-medium">
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const changed = differs(row.key);
              return (
                <tr
                  key={row.key}
                  className={`border-b border-line align-top ${
                    changed ? "bg-accent/10 font-semibold" : ""
                  }`}
                >
                  <th scope="row" className="break-words py-2 pr-2 font-medium">
                    {row.label}
                  </th>
                  <td className="break-words py-2 pr-2">
                    {show(row.key, local[row.key])}
                  </td>
                  <td className="break-words py-2 pr-2">
                    {show(row.key, server[row.key])}
                  </td>
                  <td className="py-2">{changed ? "Differs" : "Same"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {!anyDifference && (
          <p className="mt-3 text-sm">
            Only the version number differs. Both versions have the same values.
          </p>
        )}

        <div className="mt-6 flex flex-wrap justify-end gap-2">
          <button
            ref={laterRef}
            type="button"
            onClick={onClose}
            className={secondaryButtonClass}
          >
            Decide later
          </button>
          <button
            type="button"
            onClick={() => onResolve("server")}
            className={secondaryButtonClass}
          >
            Use Server Version
          </button>
          <button
            type="button"
            onClick={() => onResolve("mine")}
            className={primaryButtonClass}
          >
            Keep My Version
          </button>
        </div>
      </div>
    </div>
  );
}
