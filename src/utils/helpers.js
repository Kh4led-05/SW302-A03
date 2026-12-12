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

const LE_PER_UNIT = { "L.E.": 1, USD: 48, EUR: 55 };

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
