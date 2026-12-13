import { v4 as uuid } from "uuid";

export const CATEGORIES = [
  "Diving",
  "Safari",
  "Hiking",
  "Fishing",
  "Food",
  "Transit",
  "Hotel",
];

export const CURRENCIES = ["L.E.", "USD", "EUR"];

export const OVERPACKED_MINUTES = 720;

export const VIRTUAL_THRESHOLD = 30;
export const ROW_HEIGHT = 180;
export const ROW_GAP = 12;
export const VIEWPORT_HEIGHT = 640;
export const OVERSCAN = 4;

const LE_PER_UNIT = { "L.E.": 1, USD: 48, EUR: 55 };

const SEED_TITLES = {
  Diving: [
    "Blue Hole dive",
    "Canyon dive",
    "Eel Garden dive",
    "Lighthouse reef dive",
    "Bells to Blue Hole dive",
    "Three Pools snorkel",
  ],
  Safari: [
    "Sunset quad safari",
    "Bedouin jeep safari",
    "Colored Canyon trip",
    "Wadi Gnai camel ride",
    "Stargazing desert night",
    "Nuweiba desert drive",
  ],
  Hiking: [
    "Mount Sinai sunrise hike",
    "Ras Abu Gallum trek",
    "Gabr El Bint climb",
    "Wadi Gnai walk",
    "Jebel Mousa descent",
    "Coastal cliff walk",
  ],
  Fishing: [
    "Dawn line fishing",
    "Red Sea boat fishing",
    "Night squid fishing",
    "Shore fishing at Assala",
    "Spearfishing lesson",
    "Fishing with Bedouin guides",
  ],
  Food: [
    "Seafood dinner at the Lighthouse",
    "Falafel breakfast",
    "Bedouin tea stop",
    "Grilled fish lunch",
    "Koshary dinner",
    "Dessert and shisha break",
  ],
  Transit: [
    "Taxi to Blue Hole",
    "Pickup from Sharm airport",
    "Bus to Saint Catherine",
    "Return transfer to hotel",
    "Boat transfer to Ras Abu Gallum",
    "Walk along the promenade",
  ],
  Hotel: [
    "Hotel check-in",
    "Hotel check-out",
    "Rooftop rest",
    "Pool and spa break",
    "Laundry and packing",
    "Hotel breakfast",
  ],
};

const SEED_DURATIONS = [30, 45, 60, 90, 120, 180];
const SEED_COSTS = [0, 60, 150, 300, 450, 800, 1200];

export function createSeedDays(total = 520, dayCount = 6) {
  const now = new Date().toISOString();
  const days = Array.from({ length: dayCount }, (_, index) => ({
    id: uuid(),
    title: `Day ${index + 1}`,
    archived: false,
    version: 1,
    lastModifiedAt: now,
    activities: [],
  }));

  for (let i = 0; i < total; i += 1) {
    const category = CATEGORIES[i % CATEGORIES.length];
    const options = SEED_TITLES[category];
    const step = Math.floor(i / CATEGORIES.length);
    const base = options[step % options.length];
    const round = Math.floor(step / options.length) + 1;
    const day = days[i % dayCount];
    const second = CATEGORIES[(i + 3) % CATEGORIES.length];
    const tags =
      i % 5 === 0 && second !== category ? [category, second] : [category];
    day.activities.push({
      id: uuid(),
      dayId: day.id,
      title: round > 1 ? `${base} ${round}` : base,
      notes: i % 3 === 0 ? "Bring water, a hat and sunscreen" : "",
      duration: SEED_DURATIONS[(i * 7) % SEED_DURATIONS.length],
      cost: SEED_COSTS[(i * 5) % SEED_COSTS.length],
      tags,
      version: 1,
      lastModifiedAt: now,
    });
  }

  return days;
}

export function formatDuration(minutes) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return `${rest} min`;
  return rest === 0 ? `${hours} h` : `${hours} h ${rest} min`;
}

export function formatCost(amountInLE, currency = "L.E.") {
  const converted = amountInLE / LE_PER_UNIT[currency];
  const text = converted.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${text} ${currency}`;
}

export function getTotals(activities) {
  return activities.reduce(
    (totals, activity) => ({
      minutes: totals.minutes + activity.duration,
      cost: totals.cost + activity.cost,
    }),
    { minutes: 0, cost: 0 },
  );
}

export function getBudgetStatus(spent, budget) {
  const percent = budget > 0 ? Math.round((spent / budget) * 100) : 0;
  if (spent > budget) return { level: "over", percent };
  if (percent >= 80) return { level: "warning", percent };
  return { level: "ok", percent };
}

export function filterActivities(activities, { query, tags }) {
  const needle = query.trim().toLowerCase();
  return activities.filter((activity) => {
    const matchesQuery =
      !needle ||
      activity.title.toLowerCase().includes(needle) ||
      activity.notes.toLowerCase().includes(needle);
    const matchesTags =
      tags.length === 0 || activity.tags.some((tag) => tags.includes(tag));
    return matchesQuery && matchesTags;
  });
}

export function readFilters(search) {
  const params = new URLSearchParams(search);
  const knownTags = params
    .getAll("tag")
    .filter((tag) => CATEGORIES.includes(tag));
  return { query: params.get("q") ?? "", tags: [...new Set(knownTags)] };
}

export function buildQueryString({ query, tags }) {
  const params = new URLSearchParams();
  if (query.trim()) params.set("q", query.trim());
  tags.forEach((tag) => params.append("tag", tag));
  return params.toString();
}
