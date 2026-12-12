import { useState } from "react";
import { v4 as uuid } from "uuid";
import { useTrip } from "../context/TripProvider.jsx";
import { ACTIONS } from "../context/tripReducer.js";
import DayColumn from "./DayColumn.jsx";
import ConfirmDialog from "./ConfirmDialog.jsx";
import ActivityDetailModal from "./ActivityDetailModal.jsx";

export default function ItineraryBoard({
  currency,
  filters,
  filtersActive,
  matchCount,
  onClearFilters,
}) {
  const { state, dispatch } = useTrip();
  const [dayToArchive, setDayToArchive] = useState(null);
  const [activityDialog, setActivityDialog] = useState(null);
  const [activityToDelete, setActivityToDelete] = useState(null);
  const visibleDays = state.days.filter((day) => !day.archived);

  const renameDay = (id, title) => {
    dispatch({
      type: ACTIONS.RENAME_DAY,
      payload: { id, title, now: new Date().toISOString() },
    });
  };

  const confirmArchive = () => {
    dispatch({
      type: ACTIONS.ARCHIVE_DAY,
      payload: { id: dayToArchive.id, now: new Date().toISOString() },
    });
    setDayToArchive(null);
  };

  const openNewActivity = (day) => {
    setActivityDialog({ day, activity: null });
  };

  const openActivity = (activity) => {
    const day = state.days.find((item) => item.id === activity.dayId);
    setActivityDialog({ day, activity });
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
        {visibleDays.map((day) => (
          <DayColumn
            key={day.id}
            day={day}
            currency={currency}
            filters={filters}
            onRename={renameDay}
            onArchive={setDayToArchive}
            onAddActivity={openNewActivity}
            onOpenActivity={openActivity}
            onDeleteActivity={setActivityToDelete}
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
          message={`"${activityToDelete.title}" will be removed from your plan.`}
          confirmLabel="Delete"
          onConfirm={confirmDelete}
          onCancel={() => setActivityToDelete(null)}
        />
      )}
      {activityDialog && (
        <ActivityDetailModal
          dayTitle={activityDialog.day.title}
          activity={activityDialog.activity}
          onSave={saveActivity}
          onClose={() => setActivityDialog(null)}
        />
      )}
    </>
  );
}
