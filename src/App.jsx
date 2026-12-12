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

  return (
    <>
      <Header title={state.title} onAddDay={addDay} />
      <main>
        <ItineraryBoard />
      </main>
    </>
  );
}