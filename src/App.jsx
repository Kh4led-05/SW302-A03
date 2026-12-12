import { useEffect, useMemo, useState } from "react";
import { v4 as uuid } from "uuid";
import { useTrip } from "./context/TripProvider.jsx";
import { ACTIONS } from "./context/tripReducer.js";
import { loadPreferences, savePreferences } from "./services/storage.js";
import { getTotals } from "./utils/helpers.js";
import Header from "./components/Header.jsx";
import Toolbar from "./components/Toolbar.jsx";
import ItineraryBoard from "./components/ItineraryBoard.jsx";

export default function App() {
  const { state, dispatch, hydrated } = useTrip();
  const [preferences, setPreferences] = useState(loadPreferences);
  const { theme, currency } = preferences;

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    return () => document.documentElement.classList.remove("dark");
  }, [theme]);

  useEffect(() => {
    savePreferences(preferences);
  }, [preferences]);

  const trip = useMemo(() => {
    const visibleDays = state.days.filter((day) => !day.archived);
    const activities = visibleDays.flatMap((day) => day.activities);
    return {
      dayCount: visibleDays.length,
      activityCount: activities.length,
      spent: getTotals(activities).cost,
    };
  }, [state.days]);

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

  const changeBudget = (budget) => {
    dispatch({ type: ACTIONS.SET_BUDGET, payload: { budget } });
  };

  const changeCurrency = (next) => {
    setPreferences((current) => ({ ...current, currency: next }));
  };

  const toggleTheme = () => {
    setPreferences((current) => ({
      ...current,
      theme: current.theme === "dark" ? "light" : "dark",
    }));
  };

  if (!hydrated) {
    return <p className="p-6">Loading trip...</p>;
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        title={state.title}
        dayCount={trip.dayCount}
        activityCount={trip.activityCount}
        spent={trip.spent}
        currency={currency}
        onAddDay={addDay}
      />
      <Toolbar
        spent={trip.spent}
        budget={state.budget}
        currency={currency}
        theme={theme}
        onBudgetChange={changeBudget}
        onCurrencyChange={changeCurrency}
        onThemeToggle={toggleTheme}
      />
      <main className="flex-1">
        <ItineraryBoard currency={currency} />
      </main>
      <footer className="border-t border-line px-6 py-4 text-center text-sm text-ink/70">
        SW302 Assignment 3, Smart Trip and Itinerary Planner
      </footer>
    </div>
  );
}
