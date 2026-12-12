import { useState } from "react";
import { v4 as uuid } from "uuid";
import { useTrip } from "../context/TripProvider.jsx";
import { ACTIONS } from "../context/tripReducer.js";
import DayColumn from "./DayColumn.jsx";
import ConfirmDialog from "./ConfirmDialog.jsx";
import ActivityDetailModal from "./ActivityDetailModal.jsx";

export default function ItineraryBoard() {
  const { state, dispatch } = useTrip();
  const [dayToArchive, setDayToArchive] = useState(null);
  const [dayForNewActivity, setDayForNewActivity] = useState(null);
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

  const saveNewActivity = (values) => {
    dispatch({
      type: ACTIONS.ADD_ACTIVITY,
      payload: {
        dayId: dayForNewActivity.id,
        activity: { id: uuid(), dayId: dayForNewActivity.id, ...values },
        now: new Date().toISOString(),
      },
    });
    setDayForNewActivity(null);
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
      <div className="mx-auto flex max-w-7xl snap-x items-start gap-5 overflow-x-auto px-6 pb-10 pt-2">
        {visibleDays.map((day) => (
          <DayColumn
            key={day.id}
            day={day}
            onRename={renameDay}
            onArchive={setDayToArchive}
            onAddActivity={setDayForNewActivity}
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
      {dayForNewActivity && (
        <ActivityDetailModal
          dayTitle={dayForNewActivity.title}
          onSave={saveNewActivity}
          onClose={() => setDayForNewActivity(null)}
        />
      )}
    </>
  );
}
