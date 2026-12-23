const DEFAULT_TIMEZONE = "Europe/Istanbul";

export const formatDate = (
  value,
  { timeZone = DEFAULT_TIMEZONE, includeTime = false } = {},
) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("tr-TR", {
    timeZone,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",

    ...(includeTime && {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    }),
  }).format(date);
};
