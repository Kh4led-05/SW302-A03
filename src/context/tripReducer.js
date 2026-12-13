export const ACTIONS = {
  HYDRATE: "HYDRATE",
  SEED: "SEED",
  UNDO: "UNDO",
  REDO: "REDO",
  ROLLBACK: "ROLLBACK",
  APPLY_SERVER: "APPLY_SERVER",
  SET_BUDGET: "SET_BUDGET",
  ADD_DAY: "ADD_DAY",
  RENAME_DAY: "RENAME_DAY",
  ARCHIVE_DAY: "ARCHIVE_DAY",
  REMOVE_DAY: "REMOVE_DAY",
  RESTORE_DAY_FIELDS: "RESTORE_DAY_FIELDS",
  ADD_ACTIVITY: "ADD_ACTIVITY",
  UPDATE_ACTIVITY: "UPDATE_ACTIVITY",
  DELETE_ACTIVITY: "DELETE_ACTIVITY",
  MOVE_ACTIVITY: "MOVE_ACTIVITY",
  RESTORE_ACTIVITY: "RESTORE_ACTIVITY",
};

export const initialState = {
  title: "Dahab Trip",
  budget: 20000,
  days: [],
};

export const initialHistory = {
  past: [],
  present: initialState,
  future: [],
  lastId: null,
};

const HISTORY_LIMIT = 100;

const SYNC_FIELDS = {
  day: ["title", "archived", "version", "lastModifiedAt"],
  activity: [
    "title",
    "notes",
    "duration",
    "cost",
    "tags",
    "dayId",
    "version",
    "lastModifiedAt",
  ],
};

const touch = (item, now, changes) => ({
  ...item,
  ...changes,
  version: item.version + 1,
  lastModifiedAt: now,
});

const mapDay = (state, dayId, update) =>
  state.days.map((day) => (day.id === dayId ? update(day) : day));

const findDay = (state, id) => state.days.find((day) => day.id === id);

const dayFields = (day) => ({
  title: day.title,
  archived: day.archived,
  version: day.version,
  lastModifiedAt: day.lastModifiedAt,
});

const activityFields = (activity) => ({
  title: activity.title,
  notes: activity.notes,
  duration: activity.duration,
  cost: activity.cost,
  tags: activity.tags,
  dayId: activity.dayId,
});

function findActivity(state, dayId, id) {
  const day = findDay(state, dayId);
  if (!day) return null;
  const index = day.activities.findIndex((activity) => activity.id === id);
  if (index === -1) return null;
  return { activity: day.activities[index], index };
}

export function findEntity(state, entity, id) {
  if (entity === "day") return findDay(state, id) ?? null;
  if (entity === "activity") {
    for (const day of state.days) {
      const activity = day.activities.find((item) => item.id === id);
      if (activity) return activity;
    }
  }
  return null;
}

export function pickSyncFields(entity, source) {
  const keys = SYNC_FIELDS[entity] ?? [];
  return Object.fromEntries(
    keys
      .filter((key) => source[key] !== undefined)
      .map((key) => [key, source[key]]),
  );
}

export function tripReducer(state, action) {
  switch (action.type) {
    case ACTIONS.SET_BUDGET:
      return { ...state, budget: action.payload.budget };

    case ACTIONS.ADD_DAY: {
      const { id, title, now } = action.payload;
      const day = {
        id,
        title,
        archived: false,
        version: 1,
        lastModifiedAt: now,
        activities: [],
      };
      return { ...state, days: [...state.days, day] };
    }

    case ACTIONS.RENAME_DAY: {
      const { id, title, now } = action.payload;
      return {
        ...state,
        days: mapDay(state, id, (day) => touch(day, now, { title })),
      };
    }

    case ACTIONS.ARCHIVE_DAY: {
      const { id, now } = action.payload;
      return {
        ...state,
        days: mapDay(state, id, (day) => touch(day, now, { archived: true })),
      };
    }

    case ACTIONS.REMOVE_DAY:
      return {
        ...state,
        days: state.days.filter((day) => day.id !== action.payload.id),
      };

    case ACTIONS.RESTORE_DAY_FIELDS: {
      const { id, fields } = action.payload;
      return {
        ...state,
        days: mapDay(state, id, (day) => ({ ...day, ...fields })),
      };
    }

    case ACTIONS.ADD_ACTIVITY: {
      const { dayId, activity, now } = action.payload;
      const card = { ...activity, version: 1, lastModifiedAt: now };
      return {
        ...state,
        days: mapDay(state, dayId, (day) => ({
          ...day,
          activities: [...day.activities, card],
        })),
      };
    }

    case ACTIONS.UPDATE_ACTIVITY: {
      const { dayId, id, changes, now } = action.payload;
      return {
        ...state,
        days: mapDay(state, dayId, (day) => ({
          ...day,
          activities: day.activities.map((activity) =>
            activity.id === id ? touch(activity, now, changes) : activity,
          ),
        })),
      };
    }

    case ACTIONS.DELETE_ACTIVITY: {
      const { dayId, id } = action.payload;
      return {
        ...state,
        days: mapDay(state, dayId, (day) => ({
          ...day,
          activities: day.activities.filter((activity) => activity.id !== id),
        })),
      };
    }

    case ACTIONS.MOVE_ACTIVITY: {
      const { id, fromDayId, toDayId, toIndex, now } = action.payload;
      const fromDay = state.days.find((day) => day.id === fromDayId);
      const moving = fromDay?.activities.find((activity) => activity.id === id);
      if (!moving) return state;
      const moved = touch(moving, now, { dayId: toDayId });
      const days = state.days.map((day) => {
        let activities = day.activities;
        if (day.id === fromDayId) {
          activities = activities.filter((activity) => activity.id !== id);
        }
        if (day.id === toDayId) {
          activities = [
            ...activities.slice(0, toIndex),
            moved,
            ...activities.slice(toIndex),
          ];
        }
        return activities === day.activities ? day : { ...day, activities };
      });
      return { ...state, days };
    }

    case ACTIONS.RESTORE_ACTIVITY: {
      const { dayId, activity, index } = action.payload;
      if (!state.days.some((day) => day.id === dayId)) return state;
      const days = state.days.map((day) => {
        const without = day.activities.filter(
          (item) => item.id !== activity.id,
        );
        if (day.id === dayId) {
          return {
            ...day,
            activities: [
              ...without.slice(0, index),
              activity,
              ...without.slice(index),
            ],
          };
        }
        return without.length === day.activities.length
          ? day
          : { ...day, activities: without };
      });
      return { ...state, days };
    }

    case ACTIONS.APPLY_SERVER: {
      const { entity, id, fields } = action.payload;
      const picked = pickSyncFields(entity, fields);
      if (entity === "day") {
        return {
          ...state,
          days: mapDay(state, id, (day) => ({ ...day, ...picked })),
        };
      }
      if (entity !== "activity") return state;
      const source = state.days.find((day) =>
        day.activities.some((activity) => activity.id === id),
      );
      if (!source) return state;
      const { dayId: wanted, ...rest } = picked;
      const target =
        wanted && state.days.some((day) => day.id === wanted)
          ? wanted
          : source.id;
      const current = source.activities.find((activity) => activity.id === id);
      const updated = { ...current, ...rest, dayId: target };
      const days = state.days.map((day) => {
        if (day.id === source.id && day.id === target) {
          return {
            ...day,
            activities: day.activities.map((activity) =>
              activity.id === id ? updated : activity,
            ),
          };
        }
        if (day.id === source.id) {
          return {
            ...day,
            activities: day.activities.filter((activity) => activity.id !== id),
          };
        }
        if (day.id === target) {
          return { ...day, activities: [...day.activities, updated] };
        }
        return day;
      });
      return { ...state, days };
    }

    default:
      return state;
  }
}

export function historyReducer(history, action) {
  const { past, present, future, lastId } = history;

  switch (action.type) {
    case ACTIONS.HYDRATE:
      return { past: [], present: action.payload, future: [], lastId: null };

    case ACTIONS.SEED:
      return {
        past: [],
        present: {
          ...present,
          budget: action.payload.budget,
          days: action.payload.days,
        },
        future: [],
        lastId: null,
      };

    case ACTIONS.UNDO: {
      if (past.length === 0) return history;
      return {
        past: past.slice(0, -1),
        present: past[past.length - 1],
        future: [present, ...future],
        lastId: null,
      };
    }

    case ACTIONS.REDO: {
      if (future.length === 0) return history;
      return {
        past: [...past, present],
        present: future[0],
        future: future.slice(1),
        lastId: null,
      };
    }

    case ACTIONS.ROLLBACK: {
      const { mutationId, inverse } = action.payload;
      if (lastId === mutationId && past.length > 0) {
        return {
          past: past.slice(0, -1),
          present: past[past.length - 1],
          future,
          lastId: null,
        };
      }
      const next = tripReducer(present, inverse);
      if (next === present) return history;
      return { ...history, present: next };
    }

    case ACTIONS.APPLY_SERVER: {
      const next = tripReducer(present, action);
      if (next === present) return history;
      return { ...history, present: next };
    }

    default: {
      const next = tripReducer(present, action);
      if (next === present) return history;
      return {
        past: [...past, present].slice(-HISTORY_LIMIT),
        present: next,
        future: [],
        lastId: action.meta?.mutationId ?? null,
      };
    }
  }
}

export function describeMutation(state, action) {
  const payload = action.payload;

  switch (action.type) {
    case ACTIONS.SET_BUDGET:
      return {
        label: "Budget change",
        entity: "trip",
        action: "update",
        entityId: "trip",
        baseVersion: 0,
        data: { budget: payload.budget },
        inverse: {
          type: ACTIONS.SET_BUDGET,
          payload: { budget: state.budget },
        },
      };

    case ACTIONS.ADD_DAY:
      return {
        label: "Add day",
        entity: "day",
        action: "create",
        entityId: payload.id,
        baseVersion: 0,
        data: { title: payload.title },
        inverse: { type: ACTIONS.REMOVE_DAY, payload: { id: payload.id } },
      };

    case ACTIONS.RENAME_DAY:
    case ACTIONS.ARCHIVE_DAY: {
      const day = findDay(state, payload.id);
      if (!day) return null;
      const isRename = action.type === ACTIONS.RENAME_DAY;
      return {
        label: isRename ? "Rename day" : "Archive day",
        entity: "day",
        action: "update",
        entityId: day.id,
        baseVersion: day.version,
        data: isRename ? { title: payload.title } : { archived: true },
        inverse: {
          type: ACTIONS.RESTORE_DAY_FIELDS,
          payload: { id: day.id, fields: dayFields(day) },
        },
      };
    }

    case ACTIONS.ADD_ACTIVITY: {
      const { dayId, activity } = payload;
      return {
        label: "Add activity",
        entity: "activity",
        action: "create",
        entityId: activity.id,
        baseVersion: 0,
        data: {
          title: activity.title,
          notes: activity.notes,
          duration: activity.duration,
          cost: activity.cost,
          tags: activity.tags,
          dayId,
        },
        inverse: {
          type: ACTIONS.DELETE_ACTIVITY,
          payload: { dayId, id: activity.id },
        },
      };
    }

    case ACTIONS.UPDATE_ACTIVITY:
    case ACTIONS.DELETE_ACTIVITY: {
      const found = findActivity(state, payload.dayId, payload.id);
      if (!found) return null;
      const isUpdate = action.type === ACTIONS.UPDATE_ACTIVITY;
      return {
        label: isUpdate ? "Edit activity" : "Delete activity",
        entity: "activity",
        action: isUpdate ? "update" : "delete",
        entityId: payload.id,
        baseVersion: found.activity.version,
        data: isUpdate ? payload.changes : {},
        inverse: {
          type: ACTIONS.RESTORE_ACTIVITY,
          payload: {
            dayId: payload.dayId,
            activity: found.activity,
            index: found.index,
          },
        },
      };
    }

    case ACTIONS.MOVE_ACTIVITY: {
      const found = findActivity(state, payload.fromDayId, payload.id);
      if (!found) return null;
      return {
        label: "Move activity",
        entity: "activity",
        action: "update",
        entityId: payload.id,
        baseVersion: found.activity.version,
        data: {
          dayId: payload.toDayId,
          position: payload.toIndex,
          fromDayId: payload.fromDayId,
        },
        inverse: {
          type: ACTIONS.RESTORE_ACTIVITY,
          payload: {
            dayId: payload.fromDayId,
            activity: found.activity,
            index: found.index,
          },
        },
      };
    }

    default:
      return null;
  }
}

export function diffMutations(before, after, label) {
  const mutations = [];
  const make = (entity, action, entityId, baseVersion, data) => ({
    label,
    entity,
    action,
    entityId,
    baseVersion,
    data,
    inverse: null,
  });

  if (before.budget !== after.budget) {
    mutations.push(make("trip", "update", "trip", 0, { budget: after.budget }));
  }

  const beforeDays = new Map(before.days.map((day) => [day.id, day]));
  const afterDays = new Map(after.days.map((day) => [day.id, day]));

  after.days.forEach((day) => {
    const old = beforeDays.get(day.id);
    if (!old) {
      mutations.push(make("day", "create", day.id, 0, { title: day.title }));
    } else if (old.title !== day.title || old.archived !== day.archived) {
      mutations.push(
        make("day", "update", day.id, old.version, {
          title: day.title,
          archived: day.archived,
        }),
      );
    }
  });

  before.days.forEach((day) => {
    if (!afterDays.has(day.id)) {
      mutations.push(make("day", "delete", day.id, day.version, {}));
    }
  });

  const collect = (state) =>
    new Map(
      state.days.flatMap((day) =>
        day.activities.map((activity) => [activity.id, activity]),
      ),
    );
  const beforeActivities = collect(before);
  const afterActivities = collect(after);

  afterActivities.forEach((activity, id) => {
    const old = beforeActivities.get(id);
    if (!old) {
      mutations.push(
        make("activity", "create", id, 0, activityFields(activity)),
      );
    } else if (
      JSON.stringify(activityFields(old)) !==
      JSON.stringify(activityFields(activity))
    ) {
      mutations.push(
        make("activity", "update", id, old.version, activityFields(activity)),
      );
    }
  });

  beforeActivities.forEach((activity, id) => {
    if (!afterActivities.has(id)) {
      mutations.push(make("activity", "delete", id, activity.version, {}));
    }
  });

  return mutations;
}
