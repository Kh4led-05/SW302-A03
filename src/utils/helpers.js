export const CATEGORIES = [
  "Diving",
  "Safari",
  "Hiking",
  "Fishing",
  "Food",
  "Transit",
  "Hotel",
];

export function formatDuration(minutes) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return `${rest} min`;
  return rest === 0 ? `${hours} h` : `${hours} h ${rest} min`;
}

export function formatCost(amount) {
  const text = amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${text} L.E.`;
}
