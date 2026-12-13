import { Suspense, lazy, useEffect, useMemo, useRef, useState } from "react";
import { v4 as uuid } from "uuid";
import { useTrip } from "./context/TripProvider.jsx";
import { ACTIONS } from "./context/tripReducer.js";
import { loadPreferences, savePreferences } from "./services/storage.js";
import {
  buildQueryString,
  createSeedDays,
  filterActivities,
  getTotals,
  readFilters,
} from "./utils/helpers.js";
import Header from "./components/Header.jsx";
import Toolbar from "./components/Toolbar.jsx";
import ItineraryBoard from "./components/ItineraryBoard.jsx";
import ConfirmDialog from "./components/ConfirmDialog.jsx";

const ConflictModal = lazy(() => import("./components/ConflictModal.jsx"));

const KEPT_PARAMS = ["mock", "latency"];

function LoadingSkeleton() {
  return (
    <div role="status" aria-busy="true" className="min-h-screen">
      <span className="sr-only">Loading trip...</span>
      <div className="h-40 bg-accent/90" />
      <div className="mx-auto flex max-w-7xl gap-5 overflow-hidden p-6">
        {[0, 1, 2].map((item) => (
          <div
            key={item}
            className="h-96 w-80 shrink-0 rounded-2xl border border-line bg-card motion-safe:animate-pulse"
          />
        ))}
      </div>
    </div>
  );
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

export default function App() {
  const {
    state,
    dispatch,
    hydrated,
    canUndo,
    canRedo,
    undo,
    redo,
    sync,
    conflict,
    conflictOpen,
    resolveConflict,
    closeConflict,
    reopenConflict,
  } = useTrip();
  const [preferences, setPreferences] = useState(loadPreferences);
  const [filters, setFilters] = useState(() =>
    readFilters(window.location.search),
  );
  const [seedOpen, setSeedOpen] = useState(false);
  const lastTags = useRef(filters.tags.join(","));
  const { theme, currency } = preferences;
  const filtersActive = filters.query.trim() !== "" || filters.tags.length > 0;

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    return () => document.documentElement.classList.remove("dark");
  }, [theme]);

  useEffect(() => {
    savePreferences(preferences);
  }, [preferences]);

  useEffect(() => {
    const params = new URLSearchParams(buildQueryString(filters));
    const current = new URLSearchParams(window.location.search);
    KEPT_PARAMS.forEach((key) => {
      if (current.has(key)) params.set(key, current.get(key));
    });
    const query = params.toString();
    const url = `${window.location.pathname}${query ? `?${query}` : ""}`;
    const tagsKey = filters.tags.join(",");
    const method = tagsKey === lastTags.current ? "replaceState" : "pushState";
    lastTags.current = tagsKey;
    window.history[method](null, "", url);
  }, [filters]);

  useEffect(() => {
    const handlePopState = () => {
      const next = readFilters(window.location.search);
      lastTags.current = next.tags.join(",");
      setFilters(next);
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const trip = useMemo(() => {
    const visibleDays = state.days.filter((day) => !day.archived);
    const activities = visibleDays.flatMap((day) => day.activities);
    return {
      dayCount: visibleDays.length,
      activityCount: activities.length,
      matchCount: filterActivities(activities, filters).length,
      spent: getTotals(activities).cost,
    };
  }, [state.days, filters]);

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

  const changeQuery = (query) => {
    setFilters((current) => ({ ...current, query }));
  };

  const toggleTag = (tag) => {
    setFilters((current) => ({
      ...current,
      tags: current.tags.includes(tag)
        ? current.tags.filter((item) => item !== tag)
        : [...current.tags, tag],
    }));
  };

  const clearFilters = () => {
    setFilters({ query: "", tags: [] });
  };

  const confirmSeed = () => {
    dispatch({
      type: ACTIONS.SEED,
      payload: { budget: 250000, days: createSeedDays() },
    });
    setSeedOpen(false);
  };

  if (!hydrated) {
    return <LoadingSkeleton />;
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        title={state.title}
        dayCount={trip.dayCount}
        activityCount={trip.activityCount}
        spent={trip.spent}
        currency={currency}
        canUndo={canUndo}
        canRedo={canRedo}
        sync={sync}
        onUndo={undo}
        onRedo={redo}
        onAddDay={addDay}
        onReviewConflict={reopenConflict}
      />
      <Toolbar
        spent={trip.spent}
        budget={state.budget}
        currency={currency}
        theme={theme}
        filters={filters}
        filtersActive={filtersActive}
        matchCount={trip.matchCount}
        activityCount={trip.activityCount}
        onBudgetChange={changeBudget}
        onCurrencyChange={changeCurrency}
        onThemeToggle={toggleTheme}
        onQueryChange={changeQuery}
        onTagToggle={toggleTag}
        onClearFilters={clearFilters}
      />
      <main className="flex-1">
        <ItineraryBoard
          currency={currency}
          filters={filters}
          filtersActive={filtersActive}
          matchCount={trip.matchCount}
          onClearFilters={clearFilters}
        />
      </main>
      <footer className="flex flex-wrap items-center justify-center gap-4 border-t border-line px-6 py-4 text-sm text-ink/70">
        <span>SW302 Assignment 3, Smart Trip and Itinerary Planner</span>
        <button
          type="button"
          onClick={() => setSeedOpen(true)}
          className="rounded px-1 underline underline-offset-2 hover:text-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          Load 520 sample activities
        </button>
      </footer>
      {seedOpen && (
        <ConfirmDialog
          title="Load sample data?"
          message="This replaces your current days and activities with 520 sample activities across 6 days, and clears undo history."
          confirmLabel="Load sample data"
          onConfirm={confirmSeed}
          onCancel={() => setSeedOpen(false)}
        />
      )}
      {conflict && conflictOpen && (
        <Suspense
          fallback={<ModalFallback message="Loading conflict details..." />}
        >
          <ConflictModal
            conflict={conflict}
            currency={currency}
            onResolve={resolveConflict}
            onClose={closeConflict}
          />
        </Suspense>
      )}
    </div>
  );
}
