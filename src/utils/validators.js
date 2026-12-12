export function validateTitle(value) {
  const trimmed = value.trim();
  if (!trimmed) return "Title is required";
  if (trimmed.length > 60) return "Title must be 60 characters or fewer";
  return "";
}

export function validateActivity({ title, notes, duration, cost }) {
  const errors = {};

  const titleMessage = validateTitle(title);
  if (titleMessage) errors.title = titleMessage;

  if (notes.length > 500)
    errors.notes = "Notes must be 500 characters or fewer";

  const minutes = Number(duration);
  if (
    duration === "" ||
    !Number.isInteger(minutes) ||
    minutes < 1 ||
    minutes > 1440
  ) {
    errors.duration = "Duration must be a whole number from 1 to 1440 minutes";
  }

  const amount = Number(cost);
  if (cost === "" || Number.isNaN(amount) || amount < 0) {
    errors.cost = "Cost must be a number, 0 or more";
  }

  return errors;
}
