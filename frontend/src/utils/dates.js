export function formatLocalDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function formatDisplayDate(date) {
  if (!date) return "—";

  const [year, month, day] = date.slice(0, 10).split("-");

  return `${day}/${month}/${year}`;
}

export function formatDisplayDateTime(date) {
  if (!date) return "—";

  const formattedDate = formatDisplayDate(date);
  const time = date.slice(11, 16);

  return time ? `${formattedDate} · ${time}` : formattedDate;
}
