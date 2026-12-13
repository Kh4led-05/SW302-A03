import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { v4 as uuid } from "uuid";
import { useTrip } from "../context/TripProvider.jsx";
import { ACTIONS } from "../context/tripReducer.js";
import { filterActivities } from "../utils/helpers.js";
import DayColumn from "./DayColumn.jsx";
import ConfirmDialog from "./ConfirmDialog.jsx";

const ActivityDetailModal = lazy(() => import("./ActivityDetailModal.jsx"));

function isTypingTarget(target) {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  return ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
}

function ModalFallback({ message }) {
  return (
    <div
      role="status"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <p className="rounded-xl bg-card px-4 py-3 text-sm font-medium text-ink shadow-lg">
        {message}
      </p>
    </div>
  );
}

export default function ItineraryBoard({
  currency,
  filters,
  filtersActive,
  matchCount,
  onClearFilters,
}) {
  const { state, dispatch, undo, redo } = useTrip();
  const [dayToArchive, setDayToArchive] = useState(null);
  const [activityDialog, setActivityDialog] = useState(null);
  const [activityToDelete, setActivityToDelete] = useState(null);
  const [dragged, setDragged] = useState(null);
  const [dropTarget, setDropTarget] = useState(null);
  const [announcement, setAnnouncement] = useState("");
  const pendingFocus = useRef(null);
  const latest = useRef({});
  const visibleDays = useMemo(
    () => state.days.filter((day) => !day.archived),
    [state.days],
  );

  useEffect(() => {
    latest.current = {
      days: state.days,
      visibleDays,
      filters,
      dragged,
      dropTarget,
    };
  });

  useEffect(() => {
    if (!pendingFocus.current) return;
    const { id, direction } = pendingFocus.current;
    pendingFocus.current = null;
    const sameButton = document.querySelector(
      `[data-move="${id}-${direction}"]`,
    );
    const title = document.querySelector(`[data-activity="${id}"]`);
    const target = sameButton && !sameButton.disabled ? sameButton : title;
    target?.focus();
  });

  const renameDay = useCallback(
    (id, title) => {
      dispatch({
        type: ACTIONS.RENAME_DAY,
        payload: { id, title, now: new Date().toISOString() },
      });
    },
    [dispatch],
  );

  const openNewActivity = useCallback((day) => {
    setActivityDialog({ day, activity: null });
  }, []);

  const openActivity = useCallback((activity) => {
    const day = latest.current.days.find((item) => item.id === activity.dayId);
    setActivityDialog({ day, activity });
  }, []);

  const moveActivityTo = useCallback(
    (activity, toDayId, beforeId) => {
      const toDay = latest.current.days.find((day) => day.id === toDayId);
      if (!toDay) return false;
      const rest = toDay.activities.filter((item) => item.id !== activity.id);
      const found = beforeId
        ? rest.findIndex((item) => item.id === beforeId)
        : -1;
      const toIndex = found === -1 ? rest.length : found;
      const currentIndex = toDay.activities.findIndex(
        (item) => item.id === activity.id,
      );
      if (currentIndex === toIndex) return false;
      dispatch({
        type: ACTIONS.MOVE_ACTIVITY,
        payload: {
          id: activity.id,
          fromDayId: activity.dayId,
          toDayId,
          toIndex,
          now: new Date().toISOString(),
        },
      });
      setAnnouncement(
        `Moved ${activity.title} to ${toDay.title}, position ${toIndex + 1} of ${rest.length + 1}`,
      );
      return true;
    },
    [dispatch],
  );

  const moveByKeyboard = useCallback(
    (activity, direction) => {
      const {
        days,
        visibleDays: columns,
        filters: activeFilters,
      } = latest.current;
      const day = days.find((item) => item.id === activity.dayId);
      if (!day) return;
      let destination = null;
      if (direction === "up" || direction === "down") {
        const shown = filterActivities(day.activities, activeFilters);
        const index = shown.findIndex((item) => item.id === activity.id);
        if (direction === "up" && shown[index - 1]) {
          destination = { dayId: day.id, beforeId: shown[index - 1].id };
        }
        if (direction === "down" && shown[index + 1]) {
          const after = shown[index + 2];
          destination = { dayId: day.id, beforeId: after ? after.id : null };
        }
      } else {
        const dayIndex = columns.findIndex((item) => item.id === day.id);
        const target = columns[dayIndex + (direction === "next" ? 1 : -1)];
        if (target) destination = { dayId: target.id, beforeId: null };
      }
      if (!destination) return;
      const moved = moveActivityTo(
        activity,
        destination.dayId,
        destination.beforeId,
      );
      if (moved) pendingFocus.current = { id: activity.id, direction };
    },
    [moveActivityTo],
  );

  const startDrag = useCallback((event, activity) => {
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", activity.id);
    setDragged({ id: activity.id, fromDayId: activity.dayId });
  }, []);

  const clearDrag = useCallback(() => {
    setDragged(null);
    setDropTarget(null);
  }, []);

  const changeDropTarget = useCallback((next) => {
    setDropTarget((current) => {
      if (current === next) return current;
      if (
        current &&
        next &&
        current.dayId === next.dayId &&
        current.beforeId === next.beforeId
      ) {
        return current;
      }
      return next;
    });
  }, []);

  const dropDragged = useCallback(() => {
    const { days, dragged: source, dropTarget: target } = latest.current;
    if (source && target) {
      const fromDay = days.find((day) => day.id === source.fromDayId);
      const activity = fromDay?.activities.find(
        (item) => item.id === source.id,
      );
      if (activity) moveActivityTo(activity, target.dayId, target.beforeId);
    }
    clearDrag();
  }, [clearDrag, moveActivityTo]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.defaultPrevented) return;
      if (!(event.ctrlKey || event.metaKey) || event.altKey) return;
      if (isTypingTarget(event.target)) return;
      if (document.querySelector('[aria-modal="true"]')) return;

      const key = event.key.toLowerCase();
      let name = null;
      if (key === "z") name = event.shiftKey ? "redo" : "undo";
      else if (key === "y" && !event.shiftKey) name = "redo";
      else if (key === "n" && !event.shiftKey) name = "newActivity";
      if (!name) return;

      event.preventDefault();
      if (name === "undo") undo();
      if (name === "redo") redo();
      if (name === "newActivity") {
        const first = latest.current.visibleDays[0];
        if (first) openNewActivity(first);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [undo, redo, openNewActivity]);

  const confirmArchive = () => {
    dispatch({
      type: ACTIONS.ARCHIVE_DAY,
      payload: { id: dayToArchive.id, now: new Date().toISOString() },
    });
    setDayToArchive(null);
  };

  const saveActivity = (values) => {
    const { day, activity } = activityDialog;
    const now = new Date().toISOString();
    if (activity) {
      dispatch({
        type: ACTIONS.UPDATE_ACTIVITY,
        payload: { dayId: day.id, id: activity.id, changes: values, now },
      });
    } else {
      dispatch({
        type: ACTIONS.ADD_ACTIVITY,
        payload: {
          dayId: day.id,
          activity: { id: uuid(), dayId: day.id, ...values },
          now,
        },
      });
    }
    setActivityDialog(null);
  };

  const confirmDelete = () => {
    dispatch({
      type: ACTIONS.DELETE_ACTIVITY,
      payload: { dayId: activityToDelete.dayId, id: activityToDelete.id },
    });
    setActivityToDelete(null);
  };

  if (visibleDays.length === 0) {
    return (
      <div className="mx-auto my-12 max-w-md rounded-2xl border border-dashed border-line bg-card p-10 text-center">
        <h2 className="font-display text-2xl font-semibold text-accent">
          Your Dahab plan starts here
        </h2>
        <p className="mt-2 text-ink/75">
          Add a day to begin planning dives, hikes and meals.
        </p>
      </div>
    );
  }

  return (
    <>
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
      {filtersActive && matchCount === 0 && (
        <div className="mx-auto max-w-7xl px-6 pt-6">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-line bg-card p-4">
            <p>No activities match your search or categories.</p>
            <button
              type="button"
              onClick={onClearFilters}
              className="rounded-lg border border-accent px-3 py-1 text-sm font-medium text-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              Clear filters
            </button>
          </div>
        </div>
      )}
      <div className="mx-auto flex max-w-7xl snap-x items-start gap-5 overflow-x-auto px-6 pb-10 pt-6">
        {visibleDays.map((day, index) => (
          <DayColumn
            key={day.id}
            day={day}
            currency={currency}
            filters={filters}
            isFirst={index === 0}
            isLast={index === visibleDays.length - 1}
            draggedId={dragged ? dragged.id : null}
            dropTarget={dropTarget}
            onRename={renameDay}
            onArchive={setDayToArchive}
            onAddActivity={openNewActivity}
            onOpenActivity={openActivity}
            onDeleteActivity={setActivityToDelete}
            onMoveActivity={moveByKeyboard}
            onDragStart={startDrag}
            onDragEnd={clearDrag}
            onDropTargetChange={changeDropTarget}
            onDrop={dropDragged}
          />
        ))}
      </div>
      {dayToArchive && (
        <ConfirmDialog
          title="Archive this day?"
          message={`"${dayToArchive.title}" will be hidden from the board. Its activities are kept.`}
          confirmLabel="Archive"
          onConfirm={confirmArchive}
          onCancel={() => setDayToArchive(null)}
        />
      )}
      {activityToDelete && (
        <ConfirmDialog
          title="Delete this activity?"
          message={`"${activityToDelete.title}" will be removed from your plan. You can bring it back with Undo (Ctrl/Cmd + Z).`}
          confirmLabel="Delete"
          onConfirm={confirmDelete}
          onCancel={() => setActivityToDelete(null)}
        />
      )}
      {activityDialog && (
        <Suspense
          fallback={<ModalFallback message="Loading activity details..." />}
        >
          <ActivityDetailModal
            dayTitle={activityDialog.day.title}
            activity={activityDialog.activity}
            onSave={saveActivity}
            onClose={() => setActivityDialog(null)}
          />
        </Suspense>
      )}
    </>
  );
}
