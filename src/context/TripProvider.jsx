import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
} from "react";
import { ACTIONS, initialState, tripReducer } from "./tripReducer.js";
import { loadTrip, saveTrip } from "../services/storage.js";

const TripContext = createContext(null);

export function TripProvider({ children }) {
  const [state, dispatch] = useReducer(tripReducer, initialState);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let cancelled = false;
    loadTrip().then((saved) => {
      if (cancelled) return;
      if (saved) {
        dispatch({
          type: ACTIONS.HYDRATE,
          payload: { ...initialState, ...saved },
        });
      }
      setHydrated(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (hydrated) saveTrip(state);
  }, [state, hydrated]);

  const value = useMemo(
    () => ({ state, dispatch, hydrated }),
    [state, hydrated],
  );

  return <TripContext.Provider value={value}>{children}</TripContext.Provider>;
}

export function useTrip() {
  const context = useContext(TripContext);
  if (!context) {
    throw new Error("useTrip must be used inside a TripProvider");
  }
  return context;
}
