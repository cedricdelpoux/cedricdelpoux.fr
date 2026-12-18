const units = [
  ["year", 365 * 24 * 3600],
  ["month", 30 * 24 * 3600],
  ["day", 24 * 3600],
  ["hour", 3600],
]

export const getRelativeDate = (date, locale) => {
  const seconds = (new Date(date) - Date.now()) / 1000
  const [unit, size] =
    units.find(([, size]) => Math.abs(seconds) >= size) || units.at(-1)

  return new Intl.RelativeTimeFormat(locale, {numeric: "auto"}).format(
    Math.round(seconds / size),
    unit
  )
}
