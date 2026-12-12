export const ACTIONS = {
  HYDRATE: "HYDRATE",
  SET_BUDGET: "SET_BUDGET",
  ADD_DAY: "ADD_DAY",
  RENAME_DAY: "RENAME_DAY",
  ARCHIVE_DAY: "ARCHIVE_DAY",
  ADD_ACTIVITY: "ADD_ACTIVITY",
  UPDATE_ACTIVITY: "UPDATE_ACTIVITY",
  DELETE_ACTIVITY: "DELETE_ACTIVITY",
  MOVE_ACTIVITY: "MOVE_ACTIVITY",
};

export const initialState = {
  title: "Dahab Trip",
  budget: 20000,
  days: [],
};

const touch = (item, now, changes) => ({
  ...item,
  ...changes,
  version: item.version + 1,
  lastModifiedAt: now,
});

const mapDay = (state, dayId, update) =>
  state.days.map((day) => (day.id === dayId ? update(day) : day));

export function tripReducer(state, action) {
  switch (action.type) {
    case ACTIONS.HYDRATE:
      return action.payload;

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

    default:
      return state;
  }
}
