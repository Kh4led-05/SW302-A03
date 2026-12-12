import { v4 as uuid } from "uuid";
import { useTrip } from "./context/TripProvider.jsx";
import { ACTIONS } from "./context/tripReducer.js";
import Header from "./components/Header.jsx";
import ItineraryBoard from "./components/ItineraryBoard.jsx";

export default function App() {
  const { state, dispatch, hydrated } = useTrip();

  const addDay = () => {
    dispatch({
      type: ACTIONS.ADD_DAY,
      payload: {
        id: uuid(),
        title: `Day ${state.days.length + 1}`,
        now: new Date().toISOString(),
      },
    });
  };

  if (!hydrated) {
    return <p className="p-6">Loading trip...</p>;
  }

  const visibleDays = state.days.filter((day) => !day.archived);
  const activityCount = visibleDays.reduce(
    (total, day) => total + day.activities.length,
    0,
  );

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        title={state.title}
        dayCount={visibleDays.length}
        activityCount={activityCount}
        onAddDay={addDay}
      />
      <main className="flex-1">
        <ItineraryBoard />
      </main>
      <footer className="border-t border-line px-6 py-4 text-center text-sm text-ink/70">
        SW302 Assignment 3, Smart Trip and Itinerary Planner
      </footer>
    </div>
  );
}
