import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from "react";
import { v4 as uuid } from "uuid";
import {
  ACTIONS,
  describeMutation,
  diffMutations,
  findEntity,
  historyReducer,
  initialHistory,
  initialState,
  pickSyncFields,
} from "./tripReducer.js";
import {
  loadQueue,
  loadTrip,
  saveQueue,
  saveTrip,
} from "../services/storage.js";
import { ApiError, sendMutation } from "../services/api.js";

const SYNC_INTERVAL = 30000;

const TripContext = createContext(null);

const toRequest = (item) => ({
  id: item.id,
  entity: item.entity,
  action: item.action,
  entityId: item.entityId,
  baseVersion: item.baseVersion,
  data: item.data,
});

export function TripProvider({ children }) {
  const [history, rawDispatch] = useReducer(historyReducer, initialHistory);
  const [hydrated, setHydrated] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [pending, setPending] = useState(0);
  const [syncing, setSyncing] = useState(false);
  const [online, setOnline] = useState(() => navigator.onLine);
  const [conflict, setConflict] = useState(null);
  const [conflictOpen, setConflictOpen] = useState(false);
  const historyRef = useRef(history);
  const queueRef = useRef([]);
  const flushingRef = useRef(false);
  const conflictRef = useRef(null);
  const state = history.present;
  const canUndo = history.past.length > 0;
  const canRedo = history.future.length > 0;

  useEffect(() => {
    historyRef.current = history;
  });

  useEffect(() => {
    let cancelled = false;
    loadTrip().then((saved) => {
      if (cancelled) return;
      if (saved) {
        rawDispatch({
          type: ACTIONS.HYDRATE,
          payload: { ...initialState, ...saved },
        });
      }
      queueRef.current = loadQueue();
      setPending(queueRef.current.length);
      setHydrated(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (hydrated) saveTrip(state);
  }, [state, hydrated]);

  const setQueue = useCallback((next) => {
    queueRef.current = next;
    saveQueue(next);
    setPending(next.length);
  }, []);

  const notify = useCallback((message, kind = "info") => {
    setToasts((current) => [...current, { id: uuid(), message, kind }]);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const openConflict = useCallback(
    (item, server) => {
      const local = findEntity(
        historyRef.current.present,
        item.entity,
        item.entityId,
      );
      if (!local) {
        setQueue(queueRef.current.slice(1));
        return false;
      }
      conflictRef.current = { item, server };
      setConflict({
        label: item.label,
        entity: item.entity,
        local,
        server: { ...local, ...pickSyncFields(item.entity, server) },
      });
      setConflictOpen(true);
      return true;
    },
    [setQueue],
  );

  const flush = useCallback(async () => {
    if (flushingRef.current || conflictRef.current || !navigator.onLine) return;
    flushingRef.current = true;
    setSyncing(true);
    try {
      while (queueRef.current.length > 0) {
        const item = queueRef.current[0];
        const request = toRequest(item);
        try {
          await sendMutation(request);
          setQueue(queueRef.current.slice(1));
        } catch (error) {
          if (!(error instanceof ApiError)) break;
          if (error.status === 409) {
            const server = error.body?.server ?? {};
            if (item.action === "delete" || item.entity === "trip") {
              try {
                await sendMutation({
                  ...request,
                  baseVersion: server.version ?? request.baseVersion,
                  force: true,
                });
              } catch {
                break;
              }
              setQueue(queueRef.current.slice(1));
              notify(
                `${item.label}: the server had a newer version, so your change was applied (last write wins).`,
                "info",
              );
              continue;
            }
            if (openConflict(item, server)) break;
            continue;
          }
          if (item.inverse) {
            rawDispatch({
              type: ACTIONS.ROLLBACK,
              payload: { mutationId: item.id, inverse: item.inverse },
            });
          }
          setQueue(queueRef.current.slice(1));
          notify(
            item.inverse
              ? `${item.label} failed (HTTP ${error.status}) and was reverted.`
              : `${item.label} could not be synced (HTTP ${error.status}). It stays on this device.`,
            "error",
          );
        }
      }
    } finally {
      flushingRef.current = false;
      setSyncing(false);
    }
  }, [notify, openConflict, setQueue]);

  useEffect(() => {
    if (!hydrated) return;
    const handleOnline = () => {
      setOnline(true);
      flush();
    };
    const handleOffline = () => setOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    const timer = setInterval(flush, SYNC_INTERVAL);
    flush();
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      clearInterval(timer);
    };
  }, [hydrated, flush]);

  const dispatch = useCallback(
    (action) => {
      const mutation = describeMutation(historyRef.current.present, action);
      if (!mutation) {
        rawDispatch(action);
        return;
      }
      const mutationId = uuid();
      rawDispatch({ ...action, meta: { mutationId } });
      setQueue([...queueRef.current, { id: mutationId, ...mutation }]);
      flush();
    },
    [flush, setQueue],
  );

  const stepHistory = useCallback(
    (type, label) => {
      const current = historyRef.current;
      const next = historyReducer(current, { type });
      if (next === current) return;
      rawDispatch({ type });
      const items = diffMutations(current.present, next.present, label).map(
        (mutation) => ({ id: uuid(), ...mutation }),
      );
      if (items.length > 0) {
        setQueue([...queueRef.current, ...items]);
        flush();
      }
    },
    [flush, setQueue],
  );

  const undo = useCallback(
    () => stepHistory(ACTIONS.UNDO, "Undo"),
    [stepHistory],
  );
  const redo = useCallback(
    () => stepHistory(ACTIONS.REDO, "Redo"),
    [stepHistory],
  );

  const resolveConflict = useCallback(
    async (choice) => {
      const current = conflictRef.current;
      if (!current) return;
      const { item, server } = current;
      if (choice === "server") {
        rawDispatch({
          type: ACTIONS.APPLY_SERVER,
          payload: { entity: item.entity, id: item.entityId, fields: server },
        });
      } else {
        try {
          const response = await sendMutation({
            ...toRequest(item),
            baseVersion: server.version ?? item.baseVersion,
            force: true,
          });
          rawDispatch({
            type: ACTIONS.APPLY_SERVER,
            payload: {
              entity: item.entity,
              id: item.entityId,
              fields: { version: response.version },
            },
          });
        } catch {
          notify(`${item.label} could not be re-sent. Try again.`, "error");
          return;
        }
      }
      setQueue(queueRef.current.slice(1));
      conflictRef.current = null;
      setConflict(null);
      setConflictOpen(false);
      flush();
    },
    [flush, notify, setQueue],
  );

  const closeConflict = useCallback(() => setConflictOpen(false), []);

  const reopenConflict = useCallback(() => {
    if (conflictRef.current) setConflictOpen(true);
  }, []);

  const sync = useMemo(
    () => ({ online, pending, syncing, hasConflict: Boolean(conflict) }),
    [online, pending, syncing, conflict],
  );

  const value = useMemo(
    () => ({
      state,
      dispatch,
      hydrated,
      canUndo,
      canRedo,
      undo,
      redo,
      toasts,
      dismissToast,
      sync,
      conflict,
      conflictOpen,
      resolveConflict,
      closeConflict,
      reopenConflict,
    }),
    [
      state,
      dispatch,
      hydrated,
      canUndo,
      canRedo,
      undo,
      redo,
      toasts,
      dismissToast,
      sync,
      conflict,
      conflictOpen,
      resolveConflict,
      closeConflict,
      reopenConflict,
    ],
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
